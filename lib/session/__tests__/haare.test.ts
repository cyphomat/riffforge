import { describe, expect, it } from "vitest"
import { HAAR_AB, HAAR_SPRUECHE, aktiveWochen, haarStufe, wachstumsSpruch } from "../haare"
import type { DrillResult, PracticeLog } from "../types"

/** Alle Logs hier sind erfunden. */

const JETZT = new Date(2027, 11, 15, 12)

function ergebnis(at: Date): DrillResult {
  return { drillId: "riff-ironclad", technique: "palm-mute", bpm: 80, rating: 3, seconds: 150, at: at.toISOString() }
}
const log = (...tage: Date[]): PracticeLog => ({ version: 1, results: tage.map(ergebnis) })

/** `n` Wochen mit je einer Übung am Montag, ab dem 4. Januar 2027, mit `abstand` Wochen dazwischen. */
const wochen = (n: number, abstand = 1) =>
  log(...Array.from({ length: n }, (_, i) => new Date(2027, 0, 4 + 7 * abstand * i, 12)))

describe("Die Haare des Roadies", () => {
  it("beginnen ohne Log kurz", () => {
    expect(aktiveWochen(log(), JETZT)).toBe(0)
    expect(haarStufe(log(), JETZT)).toBe(0)
  })

  it("zählen eine Woche nur einmal", () => {
    const eine = log(new Date(2027, 0, 4, 12), new Date(2027, 0, 5, 12), new Date(2027, 0, 10, 12))
    expect(aktiveWochen(eine, JETZT)).toBe(1)
  })

  it.each([
    [3, 0],
    [4, 1],
    [9, 1],
    [10, 2],
    [17, 2],
    [18, 3],
    [29, 3],
    [30, 4],
    [45, 4],
  ])("stehen nach %i Wochen auf Stufe %i", (n, stufe) => {
    expect(haarStufe(wochen(n), JETZT)).toBe(stufe)
  })

  it("werden durch Pausen nicht kürzer", () => {
    expect(haarStufe(wochen(10, 4), JETZT)).toBe(2)
  })

  it("übergehen Einträge aus künftigen Wochen und kaputte Daten", () => {
    const stand = wochen(3)
    stand.results.push(ergebnis(new Date(2028, 0, 3, 12)), { ...ergebnis(JETZT), at: "kaputt" })
    expect(aktiveWochen(stand, JETZT)).toBe(3)
  })

  it("melden sich nur, wenn eine Stufe dazukommt", () => {
    expect(wachstumsSpruch(wochen(3), wochen(4), JETZT)).toBe(HAAR_SPRUECHE[1])
    expect(wachstumsSpruch(wochen(4), wochen(5), JETZT)).toBeNull()
    expect(wachstumsSpruch(wochen(4), wochen(4), JETZT)).toBeNull()
  })

  it("haben für jede Stufe nach der ersten einen Satz", () => {
    expect(HAAR_SPRUECHE).toHaveLength(HAAR_AB.length)
    expect(HAAR_SPRUECHE.slice(1).every(Boolean)).toBe(true)
  })
})
