import { describe, expect, it } from "vitest"
import {
  BACKPATCHES,
  backpatches,
  backpatchWahlSchema,
  backpatchWand,
  BOSS_WOCHEN,
  ELF,
  ELF_TAGE,
  getragenerBackpatch,
  MEISTER_RIFFS,
  neueBackpatches,
  PLATTE_WOCHEN,
  type Backpatch,
  type BackpatchId,
} from "../backpatches"
import { ALLE_DRILLS_BY_ID, DRILLS } from "../drills"
import { SIEBEN_DRILLS } from "../drills-sieben"
import { TECHNIK_TAGE, TECHNIK_TITEL } from "../merch"
import { dayKey } from "../progress"
import type { DrillResult, PracticeLog, Rating } from "../types"
import { vorschaden, wochengegner, wochenTreffer } from "../wochengegner"
import type { TheoryAnswer, TheoryLog } from "@/lib/theory/types"

/** Alle Logs hier sind erfunden. Der 7.12.2026 ist ein Montag. */

const RIFFS = [...DRILLS, ...SIEBEN_DRILLS].filter((d) => d.kind === "riff")
const TECH = DRILLS.find((d) => d.kind === "technique")!
const HEUTE = new Date("2027-12-31T12:00:00")

/** The day `n` days after `start`. */
function tag(start: string, n: number): string {
  const d = new Date(`${start}T12:00:00`)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

function r(
  at: string,
  { drillId = TECH.id, rating = 3, bpm = 60 }: { drillId?: string; rating?: Rating; bpm?: number } = {},
): DrillResult {
  return { drillId, technique: "gallop", bpm, rating, seconds: 180, at: at.includes("T") ? at : `${at}T20:00:00` }
}
const log = (...results: DrillResult[]): PracticeLog => ({ version: 1, results })
const antwort = (at: string, n: number): TheoryAnswer => ({
  cardId: `karte-${n}`,
  grade: 3,
  correct: true,
  at: `${at}T20:${String(n).padStart(2, "0")}:00`,
})
const theorie = (...answers: TheoryAnswer[]): TheoryLog => ({ version: 1, answers })

const von = (liste: Backpatch[], id: BackpatchId) => liste.find((b) => b.id === id)!
const stand = (id: BackpatchId, l: PracticeLog, t: TheoryLog = theorie(), heute = HEUTE) =>
  von(backpatches(l, t, heute), id)

/** A week with 4 days, 8 clean blocks, 3 riffs on target and 6 right answers: 24 hits. */
function bossWoche(montag: string) {
  const results = [0, 1, 2, 3].flatMap((d) => {
    const riff = RIFFS[d % 3]
    return [
      r(tag(montag, d), { drillId: riff.id, bpm: riff.targetBpm }),
      r(`${tag(montag, d)}T20:05:00`),
    ]
  })
  const answers = Array.from({ length: 6 }, (_, i) => antwort(montag, i))
  return { results, answers }
}
function bossWochen(n: number) {
  const wochen = Array.from({ length: n }, (_, i) => bossWoche(tag("2026-12-07", 7 * i)))
  return { log: log(...wochen.flatMap((w) => w.results)), theorie: theorie(...wochen.flatMap((w) => w.answers)) }
}

describe("Der Katalog", () => {
  it("hat vier Backpatches mit eigener Kennung", () => {
    expect(new Set(BACKPATCHES.map((b) => b.id)).size).toBe(4)
  })
  it("verlangt nichts, was sechs Saiten nicht hergeben", () => {
    expect(DRILLS.filter((d) => d.kind === "riff").length).toBeGreaterThanOrEqual(MEISTER_RIFFS)
    for (const technik of ELF) expect(DRILLS.some((d) => d.technique === technik), technik).toBe(true)
  })
  it("hält die Elf so, wie die Technik-Aufnäher heute sind", () => {
    // A new technique or threshold must be a deliberate decision: the patch never gets harder.
    expect(ELF).toHaveLength(11)
    for (const technik of ELF) expect(Object.keys(TECHNIK_TITEL)).toContain(technik)
    expect(ELF_TAGE).toBeLessThanOrEqual(TECHNIK_TAGE)
  })
  it("ist ohne Log offen", () => {
    expect(backpatches(log()).map((b) => [b.stand, b.verdient])).toEqual(BACKPATCHES.map(() => [0, null]))
  })
})

describe("Bossjäger", () => {
  it("braucht zehn Wochen, verdient am Tag des zehnten Falls", () => {
    const neun = bossWochen(BOSS_WOCHEN - 1)
    expect(stand("bossjaeger", neun.log, neun.theorie)).toMatchObject({ stand: 9, verdient: null })
    const zehn = bossWochen(BOSS_WOCHEN)
    // Monday to Wednesday bring 3 + 6 + 6 + 6 = 21 hits: it falls on the third day.
    expect(stand("bossjaeger", zehn.log, zehn.theorie)).toMatchObject({
      stand: 10,
      verdient: tag("2026-12-07", 7 * 9 + 2),
    })
  })
  it("zählt eine Woche nicht, die nur dank Vorschaden reicht", () => {
    // The week before is empty, an earlier one is not: four hits for free.
    const woche = bossWoche("2026-12-21")
    const l = log(r("2026-12-07"), ...woche.results)
    const t = theorie(...woche.answers.slice(0, 1))
    const summe = wochenTreffer(l, t, "2026-12-21").summe
    expect(summe).toBeLessThan(20)
    expect(summe + vorschaden(l, "2026-12-21")).toBeGreaterThanOrEqual(20)
    expect(wochengegner(l, t, new Date("2026-12-27T12:00:00")).gefallen).toBe(true)
    expect(stand("bossjaeger", l, t).stand).toBe(0)
  })
})

describe("Alle Elf", () => {
  const sauber = (technik: (typeof ELF)[number], tage: number, ab = "2026-12-07", rating: Rating = 3) => {
    const drill = DRILLS.find((d) => d.technique === technik)!
    return Array.from({ length: tage }, (_, i) => r(tag(ab, i), { drillId: drill.id, rating }))
  }
  it("braucht jede Technik an fünf Tagen", () => {
    const fastAlle = [...ELF.slice(0, 10).flatMap((t) => sauber(t, ELF_TAGE)), ...sauber(ELF[10], ELF_TAGE - 1, "2027-01-04")]
    expect(stand("alle-elf", log(...fastAlle))).toMatchObject({ stand: 10, verdient: null })
    const alle = [...fastAlle, ...sauber(ELF[10], 1, "2027-02-01")]
    expect(stand("alle-elf", log(...alle))).toMatchObject({ stand: 11, verdient: "2027-02-01" })
  })
  it("zählt Tage, nicht Blöcke, und nur saubere", () => {
    const einTag = Array.from({ length: ELF_TAGE }, () => sauber(ELF[0], 1)[0])
    expect(stand("alle-elf", log(...einTag)).stand).toBe(0)
    expect(stand("alle-elf", log(...sauber(ELF[0], ELF_TAGE, "2026-12-07", 2))).stand).toBe(0)
  })
})

describe("Meisterriffs", () => {
  const imZiel = (n: number) =>
    RIFFS.slice(0, n).map((d, i) => r(tag("2026-12-07", i), { drillId: d.id, bpm: d.targetBpm }))
  it("braucht neun verschiedene Riffs", () => {
    expect(stand("meisterriffs", log(...imZiel(MEISTER_RIFFS - 1)))).toMatchObject({ stand: 8, verdient: null })
    expect(stand("meisterriffs", log(...imZiel(MEISTER_RIFFS)))).toMatchObject({
      stand: 9,
      verdient: tag("2026-12-07", MEISTER_RIFFS - 1),
    })
  })
  it("zählt auch Sieben-Saiter-Riffs", () => {
    const sieben = SIEBEN_DRILLS.find((d) => d.kind === "riff")!
    expect(stand("meisterriffs", log(r("2026-12-07", { drillId: sieben.id, bpm: sieben.targetBpm }))).stand).toBe(1)
  })
  it("nicht doppelt, nicht wackelig, nicht unter Zieltempo, keine Technik-Drills", () => {
    const riff = ALLE_DRILLS_BY_ID["riff-ironclad"]
    const l = log(
      r("2026-12-07", { drillId: riff.id, bpm: riff.targetBpm - 1 }),
      r("2026-12-08", { drillId: riff.id, bpm: riff.targetBpm, rating: 2 }),
      r("2026-12-09", { drillId: TECH.id, bpm: 400 }),
    )
    expect(stand("meisterriffs", l).stand).toBe(0)
    const zweimal = ["2026-12-10", "2026-12-11"].map((t) => r(t, { drillId: riff.id, bpm: riff.targetBpm }))
    expect(stand("meisterriffs", log(...zweimal)).stand).toBe(1)
  })
})

describe("Langspielplatte", () => {
  const wochen = (n: number, montag = "2027-01-04") => Array.from({ length: n }, (_, i) => r(tag(montag, 7 * i)))
  it("braucht vierzig Wochen in einem Jahr", () => {
    expect(stand("langspielplatte", log(...wochen(PLATTE_WOCHEN - 1)))).toMatchObject({ stand: 39, verdient: null })
    expect(stand("langspielplatte", log(...wochen(PLATTE_WOCHEN)))).toMatchObject({
      stand: 40,
      verdient: tag("2027-01-04", 7 * 39),
    })
  })
  it("zählt über den Jahreswechsel nicht zusammen", () => {
    // Twenty weeks on either side of the turn of the year.
    const l = log(...wochen(40, "2027-08-16"))
    expect(stand("langspielplatte", l, theorie(), new Date("2028-05-01T12:00:00")).verdient).toBeNull()
  })
  it("rechnet eine Woche zum Jahr ihres Donnerstags", () => {
    // 3 January 2027 still belongs to the week that started in 2026.
    const l = log(r("2027-01-03"))
    expect(stand("langspielplatte", l, theorie(), new Date("2027-06-01T12:00:00")).stand).toBe(0)
    expect(stand("langspielplatte", l, theorie(), new Date("2026-12-31T12:00:00")).stand).toBe(1)
  })
  it("zeigt den Stand des laufenden Jahres und behält den verdienten", () => {
    const l = log(...wochen(PLATTE_WOCHEN))
    const spaeter = new Date("2029-03-01T12:00:00")
    expect(stand("langspielplatte", l, theorie(), spaeter)).toMatchObject({ stand: 40, verdient: expect.any(String) })
  })
  it("zählt Wochen, auch aus dem Repertoire, nicht Blöcke", () => {
    const l = log(r("2027-01-04", { drillId: "repertoire", rating: 2 }), r("2027-01-05"), r("2027-01-06"))
    expect(stand("langspielplatte", l).stand).toBe(1)
  })
})

describe("Ein später Abgleich", () => {
  it("nimmt nichts weg, egal was nachkommt", () => {
    const basis = bossWochen(BOSS_WOCHEN)
    const nachgeliefert = Array.from({ length: 60 }, (_, i) =>
      r(tag("2026-11-02", i * 3), { drillId: RIFFS[i % RIFFS.length].id, rating: ((i % 4) + 1) as Rating }),
    )
    const vorher = backpatches(basis.log, basis.theorie, HEUTE)
    const nachher = backpatches(
      log(...basis.log.results, ...nachgeliefert),
      theorie(...basis.theorie.answers, { ...antwort("2026-12-01", 1), correct: false, grade: 1 }),
      HEUTE,
    )
    for (const alt of vorher) {
      const neu = von(nachher, alt.id)
      expect(neu.stand, alt.id).toBeGreaterThanOrEqual(alt.stand)
      if (alt.verdient) expect(neu.verdient! <= alt.verdient, alt.id).toBe(true)
    }
  })
  it("rechnet nach Zeit, nicht nach Position, und übergeht kaputte Einträge", () => {
    const zehn = bossWochen(BOSS_WOCHEN)
    const gedreht = log(...[...zehn.log.results].reverse(), r("kaputtTkaputt"))
    expect(backpatches(gedreht, zehn.theorie, HEUTE)).toEqual(backpatches(zehn.log, zehn.theorie, HEUTE))
  })
})

describe("Am Rücken", () => {
  const liste = (...verdient: Array<[BackpatchId, string]>): Backpatch[] => {
    const tage = new Map(verdient)
    return backpatches(log()).map((b) => ({ ...b, verdient: tage.get(b.id) ?? null }))
  }
  it("zeigt die verdienten und nur den nächsten offenen", () => {
    const l = liste(["meisterriffs", "2027-01-01"]).map((b) => (b.id === "alle-elf" ? { ...b, stand: 5 } : b))
    expect(backpatchWand(l).map((b) => b.id)).toEqual(["meisterriffs", "alle-elf"])
    expect(backpatchWand(liste()).map((b) => b.id)).toEqual(["bossjaeger"])
  })
  it("trägt die Wahl, wenn sie verdient ist, sonst den zuletzt verdienten", () => {
    const l = liste(["bossjaeger", "2027-01-01"], ["meisterriffs", "2027-03-01"])
    expect(getragenerBackpatch(l, "bossjaeger")?.id).toBe("bossjaeger")
    expect(getragenerBackpatch(l, null)?.id).toBe("meisterriffs")
    expect(getragenerBackpatch(l, "alle-elf")?.id).toBe("meisterriffs")
    expect(getragenerBackpatch(l, "gibt-es-nicht")?.id).toBe("meisterriffs")
    expect(getragenerBackpatch(liste(), "bossjaeger")).toBeNull()
  })
  it("feiert nur, was neu ist", () => {
    const alt = liste(["bossjaeger", "2027-01-01"])
    const neu = liste(["bossjaeger", "2027-01-01"], ["alle-elf", "2027-02-01"])
    expect(neueBackpatches(alt, neu).map((b) => b.id)).toEqual(["alle-elf"])
    expect(neueBackpatches(neu, neu)).toEqual([])
  })
  it("liest nur eine heile Wahl", () => {
    expect(backpatchWahlSchema.safeParse({ getragen: "alle-elf" }).success).toBe(true)
    expect(backpatchWahlSchema.safeParse({ getragen: 3 }).success).toBe(false)
    expect(backpatchWahlSchema.safeParse(null).success).toBe(false)
  })
})
