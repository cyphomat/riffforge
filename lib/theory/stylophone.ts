/**
 * The Stylophone GEN X-2: what its controls do and four places to put them.
 *
 * Control names and functions follow the official leaflet. The presets are our
 * own starting points and have not been checked by ear on the device.
 */

/** Unlike an amp's knobs these can be fully off, so the words differ from `stile.ts`. */
export const STELLUNGEN = ["null", "wenig", "Mitte", "viel", "voll"] as const

/** Knobs on the front; a position is an index into `STELLUNGEN`. */
export const REGLER = {
  attack: { name: "Attack", text: "Wie schnell der Ton einblendet." },
  pitch: { name: "Pitch", text: "Lässt Attack und Decay auch die Tonhöhe verbiegen. Bei null wirken sie nur auf den Filter." },
  decay: { name: "Decay", text: "Wie schnell der Ton ausklingt. Attack und Decay auf null: der Ton hält." },
  rate: { name: "Rate", text: "Wie schnell der LFO wobbelt." },
  depth: { name: "Depth", text: "Wie stark er wobbelt, in Tonhöhe und Filter." },
  time: { name: "Time", text: "Abstand zwischen Ton und Echo." },
  repeats: { name: "Repeats", text: "Wie oft das Echo wiederkommt." },
  level: { name: "Level", text: "Wie laut das Echo ist." },
  cutoff: { name: "Cutoff", text: "Schneidet Höhen weg: wenig klingt dumpf, voll scharf." },
  res: { name: "Res", text: "Betont die Schnittkante, klingt quietschig-näselnd." },
} as const

export type ReglerId = keyof typeof REGLER

/** The knobs as they sit on the panel. */
export const FELDER: { name: string; regler: ReglerId[] }[] = [
  { name: "Envelope", regler: ["attack", "pitch", "decay"] },
  { name: "LFO", regler: ["rate", "depth"] },
  { name: "Delay", regler: ["time", "repeats", "level"] },
  { name: "Filter", regler: ["cutoff", "res"] },
]

export const SCHALTER = [
  { name: "Wave", ort: "vorne", text: "Form des Wobbelns: eckig springt, Dreieck gleitet." },
  { name: "Delay on", ort: "vorne", text: "Echo an oder aus. Aus spart Batterie." },
  { name: "X", ort: "links", text: "Macht den Ton breiter und schwebend." },
  { name: "-1", ort: "links", text: "Mischt eine Oktave tiefer dazu." },
  { name: "-2", ort: "links", text: "Mischt zwei Oktaven tiefer dazu." },
  { name: "Strip", ort: "hinten", text: "Was der Fingerstreifen tut: FILT ist Wah, OSC ist Pitch-Bend, LFO ist Vibrato." },
  { name: "Octave", ort: "hinten", text: "Verschiebt alles um eine Oktave nach unten oder oben." },
  { name: "Stimmrad", ort: "unten", text: "Stimmt das Gerät. Das ist nicht der Pitch-Regler vorne." },
] as const

export interface Einstellung {
  id: "ueben" | "bass" | "lead" | "weltraum"
  name: string
  text: string
  regler: Record<ReglerId, number>
  tasten: { x: boolean; minus1: boolean; minus2: boolean; delay: boolean }
  strip: "FILT" | "OSC" | "LFO"
}

const NEUTRAL: Einstellung["regler"] = {
  attack: 0, pitch: 0, decay: 0, rate: 0, depth: 0, time: 0, repeats: 0, level: 0, cutoff: 4, res: 0,
}
const ALLES_AUS = { x: false, minus1: false, minus2: false, delay: false }

export const EINSTELLUNGEN: Einstellung[] = [
  {
    id: "ueben",
    name: "Üben",
    text: "Schlichter Dauerton. Stimmgerät und Mikrofon erkennen ihn am zuverlässigsten.",
    regler: NEUTRAL,
    tasten: ALLES_AUS,
    strip: "FILT",
  },
  {
    id: "bass",
    name: "Bass",
    text: "Dunkel und dick.",
    regler: { ...NEUTRAL, cutoff: 2 },
    tasten: { ...ALLES_AUS, minus1: true },
    strip: "FILT",
  },
  {
    id: "lead",
    name: "Lead",
    text: "Schreit. Mit dem Finger auf dem Streifen gibt es Wah dazu.",
    regler: { ...NEUTRAL, cutoff: 3, res: 3 },
    tasten: { ...ALLES_AUS, x: true },
    strip: "FILT",
  },
  {
    id: "weltraum",
    name: "Weltraum",
    text: "Echo, das nachzieht. Kurz antippen und warten.",
    regler: { ...NEUTRAL, decay: 2, time: 2, repeats: 3, level: 3 },
    tasten: { ...ALLES_AUS, delay: true },
    strip: "LFO",
  },
]

export const UEBEN = EINSTELLUNGEN[0]

/** Dubreq's own tutorials for the GEN X-2. Linked, never embedded: nothing loads until tapped. */
export const VIDEOS = [
  { id: "Il4riYxHWFU", name: "So benutzt man das GEN X-2" },
  { id: "uur7ttDbQIs", name: "Hüllkurve" },
  { id: "T8KE0rcavV0", name: "Filter" },
  { id: "LNzz8d1Eyno", name: "Delay" },
  { id: "hhQMjnUBGsY", name: "LFO" },
  { id: "cEF52wa6Twg", name: "Fingerstreifen" },
  { id: "yA5xFtZCygY", name: "PWM und Suboktaven" },
  { id: "yBLar8thR1w", name: "Rückseite" },
  { id: "8aeDY6BVoYM", name: "Anschlüsse" },
].map(({ id, name }) => ({ name, url: `https://www.youtube.com/watch?v=${id}` }))
