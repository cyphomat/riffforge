import type { AmpKlang } from "./board"

/**
 * An amp model in three parts: a pickup, a preamp of three stages and a speaker
 * cabinet. All of it is computed — no recording of a real cabinet, so nothing
 * to license and nothing to load.
 *
 * Taken over from Roadie. Why three stages and not one: a single hard curve
 * squares off the signal and keeps every frequency it creates. Several softer
 * ones with filters between them cut the mud before it is distorted again and
 * the fizz after, which is most of what makes it read as an amp. The cabinet
 * does the rest: a guitar speaker is anything but flat, with a belly at the
 * bottom, a peak in the upper mids, narrow notches and a steep drop on top.
 */

/** Resonance of a pickup: a lowpass that lifts a little just before it cuts. */
const PICKUP_HZ = 3800
const PICKUP_RESONANZ = 2.2
/** Length of the cabinet impulse. */
const BOX_SEKUNDEN = 0.09
/** How far the cabinet reaches, as a factor on each amp's treble limit; chosen by ear. */
const BOX_WEITE = 1.45
/** Lift in the upper mids, so the pick attack does not drown. */
const PRAESENZ_DB = 2.5
/** Level after the cabinet: keeps the peaks near full scale at the highest gain. */
const PEGEL = 0.26

export type Stufenart = "gerade" | "schief" | "ende"

const weich = (x: number, k: number) => ((1 + k) * x) / (1 + k * Math.abs(x))

/** The transfer curve of one stage, over inputs from -1 to 1. */
export function kennlinie(art: Stufenart, k: number, stuetzen = 2049): Float32Array<ArrayBuffer> {
  // The second stage clips one half earlier than the other, like a tube that is
  // not biased in the middle. That adds even harmonics.
  const versatz = 0.08
  const kurve = new Float32Array(stuetzen)
  for (let i = 0; i < stuetzen; i += 1) {
    const x = (i / (stuetzen - 1)) * 2 - 1
    if (art === "schief") kurve[i] = (weich(x + versatz, k) - weich(versatz, k)) / (weich(1 + versatz, k) - weich(versatz, k))
    else if (art === "ende") kurve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6)
    else kurve[i] = weich(x, k)
  }
  return kurve
}

type Art = "tief" | "hoch" | "glocke"

/** One biquad over the samples, in place (the RBJ cookbook formulas). */
function filtern(x: Float32Array, rate: number, art: Art, hz: number, q: number, db = 0): void {
  const w = (2 * Math.PI * Math.min(hz, rate * 0.45)) / rate
  const c = Math.cos(w)
  const al = Math.sin(w) / (2 * q)
  const a = 10 ** (db / 40)
  let b0: number, b1: number, b2: number, a0: number, a2: number
  const a1 = -2 * c
  if (art === "tief") [b0, b1, b2, a0, a2] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, 1 - al]
  else if (art === "hoch") [b0, b1, b2, a0, a2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, 1 - al]
  else [b0, b1, b2, a0, a2] = [1 + al * a, -2 * c, 1 - al * a, 1 + al / a, 1 - al / a]
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0
  for (let i = 0; i < x.length; i += 1) {
    const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
    x2 = x1
    x1 = x[i]
    y2 = y1
    y1 = y
    x[i] = y
  }
}

/**
 * The impulse response of the cabinet. `hoehen` is the amp's own treble limit,
 * the same number the old lowpass used, so the four amps stay apart.
 */
export function boxImpuls(rate: number, hoehen: number): Float32Array<ArrayBuffer> {
  const n = Math.round(rate * BOX_SEKUNDEN)
  const x = new Float32Array(n)
  x[0] = 1
  const kette: Array<[Art, number, number, number?]> = [
    ["hoch", 75, 0.8],
    ["hoch", 60, 0.7],
    ["glocke", 115, 1.1, 6],
    ["glocke", 450, 1, -3.5],
    ["glocke", 2600, 1.5, 5],
    ["glocke", 3600, 3, 3],
    ["glocke", 1350, 8, -4],
    ["glocke", 2950, 10, -5],
    ["glocke", 4300, 9, -9],
    ["glocke", 6200, 6, -12],
    ["glocke", 3200, 0.8, PRAESENZ_DB],
    ["tief", hoehen * 1.2 * BOX_WEITE, 0.9],
    ["tief", hoehen * 1.2 * BOX_WEITE, 0.8],
    ["tief", hoehen * 1.65 * BOX_WEITE, 0.7],
  ]
  for (const [art, hz, q, db] of kette) filtern(x, rate, art, hz, q, db)

  // Two early reflections from the inside of the box, and a short fade so the
  // impulse does not end on a step.
  const y = new Float32Array(n)
  const erste = Math.round(rate * 0.00055)
  const zweite = Math.round(rate * 0.0017)
  const ausklang = Math.min(400, n)
  for (let i = 0; i < n; i += 1) {
    let s = x[i]
    if (i >= erste) s -= 0.3 * x[i - erste]
    if (i >= zweite) s += 0.18 * x[i - zweite]
    y[i] = i > n - ausklang ? (s * (n - i)) / ausklang : s
  }
  return y
}

/**
 * Builds the amp between `eingang` and `ausgang` and returns how to take it
 * apart again, like `baueBoard`.
 */
export function baueAmpModell(
  ctx: BaseAudioContext,
  eingang: AudioNode,
  ausgang: AudioNode,
  amp: AmpKlang,
): () => void {
  const filter = (type: BiquadFilterType, hz: number, q?: number, db?: number) => {
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    if (q !== undefined) f.Q.value = q
    if (db !== undefined) f.gain.value = db
    return f
  }
  const stufe = (art: Stufenart, k: number) => {
    const w = ctx.createWaveShaper()
    w.curve = kennlinie(art, k)
    w.oversample = "4x"
    return w
  }

  // The amp's gain is split over two stages: (1+k)² comes out as 1+gain.
  const k = Math.sqrt(1 + amp.gain) - 1
  const box = ctx.createConvolver()
  // Without this the browser rescales the impulse to its own loudness.
  box.normalize = false
  const puffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * BOX_SEKUNDEN), ctx.sampleRate)
  puffer.copyToChannel(boxImpuls(ctx.sampleRate, amp.hoehen), 0)
  box.buffer = puffer
  const pegel = ctx.createGain()
  pegel.gain.value = PEGEL

  const knoten: AudioNode[] = [
    // The Q of a lowpass biquad is given in dB.
    filter("lowpass", PICKUP_HZ, 20 * Math.log10(PICKUP_RESONANZ)),
    filter("highpass", 90),
    filter("peaking", 700, 1, amp.mitten),
    stufe("gerade", k),
    filter("highpass", 100, 0.7),
    filter("lowpass", 7500 * BOX_WEITE, 0.7),
    stufe("schief", k),
    filter("highpass", 35, 0.7),
    stufe("ende", 0),
    box,
    pegel,
  ]

  let spitze: AudioNode = eingang
  for (const knote of knoten) {
    spitze.connect(knote)
    spitze = knote
  }
  spitze.connect(ausgang)

  return () => {
    for (const knote of knoten) knote.disconnect()
    try {
      eingang.disconnect()
    } catch {
      /* nothing connected */
    }
  }
}
