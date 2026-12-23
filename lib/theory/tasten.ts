/**
 * The keyboards of the two Stylophones we support, read off the drawings in the
 * official leaflets: GEN X-2 has 25 keys C to C, the pocket original (S-1) has
 * 20 keys A to E. Which octave sounds depends on the octave switch, so a key is
 * only its distance in semitones from the low C of the GEN X-2.
 */
export type Geraet = "klassik" | "genx2"

export const TASTATUR: Record<Geraet, { name: string; erste: number; anzahl: number }> = {
  klassik: { name: "Klassik (S-1)", erste: 9, anzahl: 20 },
  genx2: { name: "GEN X-2", erste: 0, anzahl: 25 },
}

export const TASTENZAHL = TASTATUR.genx2.anzahl

const NAMEN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "H"] as const

export function tastenName(taste: number): string {
  return NAMEN[taste % 12]
}

export function istSchwarz(taste: number): boolean {
  return tastenName(taste).endsWith("#")
}

/** One click of the metronome: a key to tap, or a rest. */
export type Schritt = number | "pause"

/** The steps moved by whole octaves onto this keyboard, or `null` if they cannot fit. */
export function aufTastatur(schritte: Schritt[], geraet: Geraet): Schritt[] | null {
  const { erste, anzahl } = TASTATUR[geraet]
  const toene = schritte.filter((s): s is number => s !== "pause")
  const versatz = [0, 12, -12].find(
    (v) => Math.min(...toene) + v >= erste && Math.max(...toene) + v < erste + anzahl,
  )
  return versatz === undefined ? null : schritte.map((s) => (s === "pause" ? s : s + versatz))
}
