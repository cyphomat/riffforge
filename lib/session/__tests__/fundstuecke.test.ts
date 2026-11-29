import { describe, expect, it } from "vitest"
import { ALLE_DRILLS_BY_ID, DRILLS } from "../drills"
import { SIEBEN_DRILLS } from "../drills-sieben"
import { FUNDSTUECKE, GEISTER_BIS, MASCHINE_AB, fundTage } from "../fundstuecke"
import { aufnaeher, katalog, kutte, neueAufnaeher } from "../merch"
import type { DrillResult, PracticeLog, Rating } from "../types"

/** Alle Logs hier sind erfunden. Der 13.11.2026 ist ein Freitag. */

const TECH = DRILLS.find((d) => d.kind === "technique")!
const RIFF = ALLE_DRILLS_BY_ID["riff-ironclad"]
const SIEBEN = SIEBEN_DRILLS.find((d) => d.kind === "riff")!

function r(
  at: string,
  { drillId = TECH.id, rating = 3, bpm = 60, score }: { drillId?: string; rating?: Rating; bpm?: number; score?: number } = {},
): DrillResult {
  return {
    drillId,
    technique: "gallop",
    bpm,
    rating,
    seconds: 180,
    at: at.includes("T") ? at : `${at}T20:00:00`,
    ...(score === undefined ? {} : { timing: { hits: 40, expected: 40, spreadMs: 10, offsetMs: 20, score, trend: "steady" as const } }),
  }
}
const log = (...results: DrillResult[]): PracticeLog => ({ version: 1, results })
const funde = (...results: DrillResult[]) => fundTage(log(...results))

describe("Geisterriff", () => {
  it("sauber vor vier Uhr, nach Gerätezeit", () => {
    expect(GEISTER_BIS).toBe(4)
    expect(funde(r("2026-11-17T00:00:00")).geisterriff).toBe("2026-11-17")
    expect(funde(r("2026-11-17T03:59:00")).geisterriff).toBe("2026-11-17")
    expect(funde(r("2026-11-17T04:00:00")).geisterriff).toBeUndefined()
    expect(funde(r("2026-11-17T23:59:00")).geisterriff).toBeUndefined()
  })
  it("wackelig zählt nicht", () => {
    expect(funde(r("2026-11-17T01:00:00", { rating: 2 })).geisterriff).toBeUndefined()
  })
})

describe("Paranoid", () => {
  it("jeder Block an einem Freitag, dem 13., auch ein misslungener oder aus dem Repertoire", () => {
    expect(funde(r("2026-11-13", { rating: 1 })).paranoid).toBe("2026-11-13")
    expect(funde(r("2026-11-13", { drillId: "repertoire", rating: 2 })).paranoid).toBe("2026-11-13")
  })
  it("weder ein anderer Freitag noch ein anderer 13.", () => {
    expect(funde(r("2026-11-20"), r("2026-10-13"), r("2026-11-12"), r("2026-11-14")).paranoid).toBeUndefined()
  })
})

describe("Phönix", () => {
  const daneben = (tag: string) => r(tag, { drillId: RIFF.id, rating: 1, bpm: RIFF.startBpm })
  const geschafft = (tag: string, bpm = RIFF.targetBpm, rating: Rating = 3) => r(tag, { drillId: RIFF.id, rating, bpm })

  it("erst Nochmal, später sauber im Zieltempo", () => {
    expect(funde(daneben("2026-11-02"), geschafft("2026-11-09")).phoenix).toBe("2026-11-09")
  })
  it("die Reihenfolge zählt nach Zeit, nicht nach Position im Log", () => {
    expect(funde(geschafft("2026-11-09"), daneben("2026-11-02")).phoenix).toBe("2026-11-09")
    expect(funde(geschafft("2026-11-02"), daneben("2026-11-09")).phoenix).toBeUndefined()
  })
  it("ohne Nochmal, unter Zieltempo oder wackelig nicht", () => {
    expect(funde(geschafft("2026-11-09")).phoenix).toBeUndefined()
    expect(funde(r("2026-11-02", { drillId: RIFF.id, rating: 2 }), geschafft("2026-11-09")).phoenix).toBeUndefined()
    expect(funde(daneben("2026-11-02"), geschafft("2026-11-09", RIFF.targetBpm - 1)).phoenix).toBeUndefined()
    expect(funde(daneben("2026-11-02"), geschafft("2026-11-09", RIFF.targetBpm, 2)).phoenix).toBeUndefined()
  })
  it("nur dasselbe Riff, und nur ein Riff", () => {
    const anderes = DRILLS.find((d) => d.kind === "riff" && d.id !== RIFF.id)!
    expect(funde(r("2026-11-02", { drillId: anderes.id, rating: 1 }), geschafft("2026-11-09")).phoenix).toBeUndefined()
    const technik = [r("2026-11-02", { rating: 1 }), r("2026-11-09", { bpm: TECH.targetBpm })]
    expect(funde(...technik).phoenix).toBeUndefined()
  })
})

describe("Maschine", () => {
  it("ab Timing 95, die Bewertung ist egal", () => {
    expect(MASCHINE_AB).toBe(95)
    expect(funde(r("2026-11-17", { score: 95, rating: 2 })).maschine).toBe("2026-11-17")
    expect(funde(r("2026-11-17", { score: 94, rating: 4 })).maschine).toBeUndefined()
    expect(funde(r("2026-11-17")).maschine).toBeUndefined()
  })
})

describe("Zwei Hälse", () => {
  const sechs = (at: string, rating: Rating = 3) => r(at, { rating })
  const sieben = (at: string, rating: Rating = 3) => r(at, { drillId: SIEBEN.id, rating })

  it("sechs und sieben Saiten sauber am selben Tag, in jeder Reihenfolge", () => {
    expect(funde(sechs("2026-11-17T18:00:00"), sieben("2026-11-17T19:00:00"))["zwei-haelse"]).toBe("2026-11-17")
    expect(funde(sieben("2026-11-17T18:00:00"), sechs("2026-11-17T19:00:00"))["zwei-haelse"]).toBe("2026-11-17")
  })
  it("nicht über zwei Tage und nicht wackelig", () => {
    expect(funde(sechs("2026-11-17"), sieben("2026-11-18"))["zwei-haelse"]).toBeUndefined()
    expect(funde(sechs("2026-11-17", 2), sieben("2026-11-17"))["zwei-haelse"]).toBeUndefined()
    expect(funde(sechs("2026-11-17"), sieben("2026-11-17", 2))["zwei-haelse"]).toBeUndefined()
  })
  it("eine reine Sieben-Saiter-Session reicht nicht, auch nicht mit Repertoire", () => {
    const warm = SIEBEN_DRILLS.find((d) => d.kind === "warmup")!
    const nur = [r("2026-11-17", { drillId: warm.id }), sieben("2026-11-17"), r("2026-11-17", { drillId: "repertoire" })]
    expect(funde(...nur)["zwei-haelse"]).toBeUndefined()
  })
})

describe("an der Kutte", () => {
  const reihe = (l: PracticeLog) => aufnaeher(l).filter((a) => a.reihe === "fundstuecke")
  const geist = r("2026-11-17T01:00:00")

  it("ohne Fund keine Reihe und kein Umriss", () => {
    const liste = aufnaeher(log(r("2026-11-17")))
    expect(liste.filter((a) => a.reihe === "fundstuecke")).toEqual([])
    expect(kutte(liste).naechste.filter((a) => a.reihe === "fundstuecke")).toEqual([])
    expect(katalog({ mitSieben: true }).filter((a) => a.reihe === "fundstuecke")).toEqual([])
  })

  it("verdient steht er da, mit eigenem Bild und dem ersten Tag", () => {
    expect(reihe(log(geist, r("2026-11-19T02:00:00")))).toMatchObject([
      { id: "fund-geisterriff", gruppe: "fund-geisterriff", titel: "Geisterriff", verdient: "2026-11-17" },
    ])
  })

  it("wird genau einmal gefeiert", () => {
    const davor = aufnaeher(log(r("2026-11-16")))
    const dabei = aufnaeher(log(r("2026-11-16"), geist))
    const danach = aufnaeher(log(r("2026-11-16"), geist, r("2026-11-19T02:00:00")))
    expect(neueAufnaeher(davor, dabei).map((a) => a.id)).toContain("fund-geisterriff")
    expect(neueAufnaeher(dabei, danach).map((a) => a.id)).not.toContain("fund-geisterriff")
  })

  it("nachgelieferte Einträge nehmen keinen Fund weg", () => {
    const alle = [
      r("2026-11-13T01:00:00", { score: 99 }),
      r("2026-11-13T18:00:00", { drillId: RIFF.id, rating: 1 }),
      r("2026-11-17", { drillId: RIFF.id, bpm: RIFF.targetBpm }),
      r("2026-11-17", { drillId: SIEBEN.id }),
    ]
    expect(Object.keys(funde(...alle))).toHaveLength(FUNDSTUECKE.length)
    const nachgeliefert = [r("2026-10-01", { rating: 1 }), r("2026-11-15", { drillId: RIFF.id }), r("2026-11-30", { rating: 1 })]
    expect(Object.keys(funde(...alle, ...nachgeliefert))).toHaveLength(FUNDSTUECKE.length)
  })

  it("unlesbare Zeiten zählen nicht", () => {
    expect(funde({ ...geist, at: "irgendwann" })).toEqual({})
  })

  it("belohnt keine Menge und sagt es auch nicht", () => {
    for (const f of FUNDSTUECKE) expect(`${f.titel} ${f.text}`, f.id).not.toMatch(/Minute|Stunde|Blöcke am Stück|Sessions am Tag/)
  })
})
