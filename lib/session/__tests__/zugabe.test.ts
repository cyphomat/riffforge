import { describe, expect, it } from "vitest"
import { ALLE_DRILLS_BY_ID } from "../drills"
import { TUERCHEN } from "../advent-daten"
import { zugabeRiff } from "../zugabe"
import { pruefeSong } from "@/lib/theory/song"
import type { DrillResult } from "../types"

const mitNoten = Object.values(ALLE_DRILLS_BY_ID).find((d) => d.song)!
const ohneNoten = ALLE_DRILLS_BY_ID["riff-ironclad"]

const ergebnis = (id: string, at: string, bpm = 70): DrillResult => ({ drillId: id, technique: "pentatonic", bpm, rating: 3, seconds: 150, at })

const leer = { version: 1 as const, results: [] }
const dezember = (jahr: number, tage: number) => ({
  ...leer,
  results: Array.from({ length: tage }, (_, i) => ergebnis(ohneNoten.id, `${jahr}-12-${String(i + 1).padStart(2, "0")}T18:00:00`)),
})
// A year of days, so every entry of the pool comes up.
const jahresTage = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10))
const adventTitel = (log: ReturnType<typeof dezember>) =>
  new Set(jahresTage.map((t) => zugabeRiff([], t, log)).filter((z) => z.herkunft === "advent").map((z) => z.titel))
const riffeBis = (nr: number) => new Set(TUERCHEN.flatMap((t) => (t.art === "riff" && t.nr <= nr ? [t.riff.titel] : [])))

describe("Die Zugabe", () => {
  it("spielt den zuletzt geübten Song der Session, im geübten Tempo", () => {
    const z = zugabeRiff([ergebnis(mitNoten.id, "2026-11-20T18:00:00", 65), ergebnis(ohneNoten.id, "2026-11-20T18:05:00")], "2026-11-20", leer)
    expect(z).toMatchObject({ titel: mitNoten.title, bpm: 65, herkunft: "session" })
  })

  it("greift auf einen Song zurück, wenn kein Block Noten hatte", () => {
    const z = zugabeRiff([ergebnis(ohneNoten.id, "2026-11-20T18:00:00")], "2026-11-20", leer)
    expect(z.herkunft).toBe("song")
    expect(pruefeSong(z.song)).toEqual([])
    expect(z.bpm).toBeGreaterThan(40)
  })

  it("spielt kein Advents-Riff, solange kein Riff-Türchen offen ist", () => {
    expect(adventTitel(leer).size).toBe(0)
    expect(adventTitel(dezember(2026, 2)).size).toBe(0)
  })

  it("spielt nur Advents-Riffe aus offenen Türchen", () => {
    expect(adventTitel(dezember(2026, 3))).toEqual(riffeBis(3))
    expect(adventTitel(dezember(2026, 12))).toEqual(riffeBis(12))
  })

  it("behält geöffnete Riffe aus früheren Jahren", () => {
    const log = { ...leer, results: [...dezember(2026, 9).results, ...dezember(2027, 1).results] }
    expect(adventTitel(log)).toEqual(riffeBis(9))
  })

  it("wählt am selben Tag dasselbe Riff und über die Tage verschiedene", () => {
    const tag = (d: string) => zugabeRiff([], d, leer).titel
    expect(tag("2026-12-05")).toBe(tag("2026-12-05"))
    expect(new Set(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"].map(tag)).size).toBeGreaterThan(1)
  })

  it("kommt ohne Ergebnisse aus", () => {
    expect(zugabeRiff([], "2026-11-20", leer).song.noten.length).toBeGreaterThan(0)
  })
})
