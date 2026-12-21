import { describe, expect, it } from "vitest"
import { EFFEKTE_BY_ID } from "../effekte"
import { GERAETE, PROBLEME, REGLER, REGLER_BY_ID, problemSchema, reglerSchema } from "../soundcheck"

/** Die Texte sind frei, die Verweise dürfen nicht ins Leere zeigen. */

describe("Soundcheck", () => {
  it("hält alle Einträge im Schema", () => {
    for (const r of REGLER) reglerSchema.parse(r)
    for (const p of PROBLEME) problemSchema.parse(p)
  })

  it("vergibt jede Id nur einmal", () => {
    expect(REGLER_BY_ID.size).toBe(REGLER.length)
    expect(new Set(PROBLEME.map((p) => p.id)).size).toBe(PROBLEME.length)
  })

  it("verweist aus jedem Problem auf vorhandene Regler, keinen doppelt", () => {
    for (const p of PROBLEME) {
      const ids = p.schritte.map((s) => s.regler)
      expect(ids.filter((id) => !REGLER_BY_ID.has(id)), p.id).toEqual([])
      expect(new Set(ids).size, p.id).toBe(ids.length)
    }
  })

  it("hat zu jedem Gerät Regler und einen Eintrag im Effektlexikon", () => {
    for (const g of GERAETE) {
      expect(REGLER.some((r) => r.geraet === g.value), g.value).toBe(true)
      expect(EFFEKTE_BY_ID[g.lexikon], g.lexikon).toBeDefined()
    }
  })
})
