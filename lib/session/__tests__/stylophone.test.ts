import { describe, expect, it } from "vitest"
import { TASTENZAHL, istSchwarz, tastenName } from "@/lib/theory/tasten"
import { ALLE_DRILLS_BY_ID, DRILLS } from "../drills"
import { STYLOPHONE_DRILLS } from "../drills-stylophone"
import { buildStylophoneSession } from "../stylophone"
import { EMPTY_LOG } from "../types"

describe("Stylophone-Modus", () => {
  it("has a keyboard from C to C", () => {
    expect([tastenName(0), tastenName(TASTENZAHL - 1)]).toEqual(["C", "C"])
    expect(Array.from({ length: TASTENZAHL }, (_, i) => i).filter(istSchwarz)).toHaveLength(10)
  })

  it.each(STYLOPHONE_DRILLS)("$title stays on the keyboard", (drill) => {
    expect(drill.tasten?.length).toBeGreaterThan(0)
    for (const schritt of drill.tasten!) {
      if (schritt === "pause") continue
      expect(schritt).toBeGreaterThanOrEqual(0)
      expect(schritt).toBeLessThan(TASTENZAHL)
    }
  })

  it("never leaks into the guitar catalogues", () => {
    for (const drill of STYLOPHONE_DRILLS) {
      expect(ALLE_DRILLS_BY_ID[drill.id]).toBeUndefined()
      expect(DRILLS.some((d) => d.id === drill.id)).toBe(false)
    }
  })

  it("builds warm-up, technique and riff", () => {
    const plan = buildStylophoneSession(EMPTY_LOG, { random: () => 0.5 })
    expect(plan.blocks.map((b) => b.drill.kind)).toEqual(["warmup", "technique", "riff"])
    expect(plan.totalSeconds).toBe(480)
  })
})
