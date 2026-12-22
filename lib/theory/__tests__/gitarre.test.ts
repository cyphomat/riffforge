import { describe, expect, it } from "vitest"
import { STEUERUNG, steuerungSchema } from "../gitarre"

describe("Die Gitarre selbst", () => {
  it("hält alle Einträge im Schema und vergibt jede Id nur einmal", () => {
    for (const s of STEUERUNG) steuerungSchema.parse(s)
    expect(new Set(STEUERUNG.map((s) => s.id)).size).toBe(STEUERUNG.length)
  })

  it("erklärt Volume, Tone, Pickup-Schalter, Boost und Killswitch", () => {
    expect(STEUERUNG.map((s) => s.id)).toEqual(["gs-volume", "gs-tone", "gs-pickup", "gs-boost", "gs-killswitch"])
  })
})
