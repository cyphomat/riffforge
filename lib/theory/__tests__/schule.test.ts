import { describe, expect, it } from "vitest"
import { ARTEN, LEKTIONEN, SCHULE_UEBERSICHT, lektionSchema, lektionenDerArt } from "../schule"

/**
 * Was die Schule einhalten muss: Sie verlinkt Lektionsseiten und sonst nichts.
 * Ein direkter Link auf eine Tab oder einen Backing Track fiele hier durch.
 */
describe("Die Schule", () => {
  it.each(LEKTIONEN.map((l) => [l.id, l] as const))("%s besteht das Schema", (_id, eintrag) => {
    expect(lektionSchema.safeParse(eintrag).success).toBe(true)
  })

  it("vergibt jede Id und jede Adresse nur einmal", () => {
    expect(new Set(LEKTIONEN.map((l) => l.id)).size).toBe(LEKTIONEN.length)
    expect(new Set(LEKTIONEN.map((l) => l.url)).size).toBe(LEKTIONEN.length)
  })

  it("lässt keinen Link direkt auf eine Datei zu", () => {
    const datei = { ...LEKTIONEN[0], url: "https://www.espguitars.com/downloads/72690/download" }
    expect(lektionSchema.safeParse(datei).success).toBe(false)
  })

  it("zeigt jede Lektion in genau einer Gruppe", () => {
    const gezeigt = ARTEN.flatMap((a) => lektionenDerArt(a.value))
    expect(gezeigt).toHaveLength(LEKTIONEN.length)
    expect(new Set(gezeigt)).toEqual(new Set(LEKTIONEN))
  })

  it("führt die Übersicht beim selben Anbieter", () => {
    expect(new URL(SCHULE_UEBERSICHT).host).toBe(new URL(LEKTIONEN[0].url).host)
  })
})
