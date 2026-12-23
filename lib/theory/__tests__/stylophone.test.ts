import { describe, expect, it } from "vitest"
import { EINSTELLUNGEN, FELDER, REGLER, STELLUNGEN, UEBEN } from "../stylophone"

describe("Stylophone", () => {
  it("shows every knob exactly once on the panel", () => {
    expect(FELDER.flatMap((f) => f.regler).sort()).toEqual(Object.keys(REGLER).sort())
  })

  it.each(EINSTELLUNGEN)("$name sets every knob to a real position", (einstellung) => {
    expect(Object.keys(einstellung.regler).sort()).toEqual(Object.keys(REGLER).sort())
    for (const stellung of Object.values(einstellung.regler)) expect(STELLUNGEN[stellung]).toBeDefined()
  })

  it("keeps the practice setting free of anything that moves the pitch or smears the onset", () => {
    const { attack, pitch, depth } = UEBEN.regler
    expect([attack, pitch, depth]).toEqual([0, 0, 0])
    expect(Object.values(UEBEN.tasten).every((an) => !an)).toBe(true)
  })
})
