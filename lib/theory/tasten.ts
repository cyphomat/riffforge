/**
 * The keyboard of the Stylophone GEN X-2: 25 keys, C to C.
 *
 * Read off the drawing in the official leaflet (black keys grouped 2-3-2-3,
 * starting left of a pair). Which octave sounds depends on the octave switch,
 * so a key is only its distance in semitones from the lowest one.
 */
export const TASTENZAHL = 25

const NAMEN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "H"] as const

export function tastenName(taste: number): string {
  return NAMEN[taste % 12]
}

export function istSchwarz(taste: number): boolean {
  return tastenName(taste).endsWith("#")
}

/** One click of the metronome: a key to tap, or a rest. */
export type Schritt = number | "pause"
