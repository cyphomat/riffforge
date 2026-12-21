import { describe, expect, it } from "vitest"
import { REGLER_BY_ID } from "../soundcheck"
import { STILE, stilSchema } from "../stile"

describe("Stil-Sounds", () => {
  it("hält alle Stile im Schema und vergibt jede Id nur einmal", () => {
    for (const s of STILE) stilSchema.parse(s)
    expect(new Set(STILE.map((s) => s.id)).size).toBe(STILE.length)
  })

  it("dreht nur an vorhandenen Reglern", () => {
    for (const s of STILE) {
      expect(Object.keys(s.regler).filter((id) => !REGLER_BY_ID.has(id)), s.id).toEqual([])
    }
  })

  it("stellt in jedem Stil den Amp-Gain ein", () => {
    for (const s of STILE) expect(s.regler["rg-gain"], s.id).toBeDefined()
  })

  it("lässt den Amp clean, wenn ein Distortion-Pedal zerrt", () => {
    for (const s of STILE.filter((s) => "rg-ds-dist" in s.regler)) {
      expect(s.regler["rg-gain"], s.id).toBeLessThanOrEqual(1)
    }
  })
})
