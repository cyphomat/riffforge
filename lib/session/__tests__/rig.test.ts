import { describe, expect, it } from "vitest"
import { REGLER } from "@/lib/theory/soundcheck"
import { LEERES_RIG, MAX_NAME, geraetSetzen, geraetTitel, hatGeraet, reglerImRig, rigSchema, zeigeGeraet } from "../rig"

describe("Mein Rig", () => {
  it("zeigt mit leerem Rig alles", () => {
    expect(zeigeGeraet(LEERES_RIG, "delay")).toBe(true)
    expect(reglerImRig(LEERES_RIG, REGLER)).toEqual(REGLER)
  })

  it("filtert auf die eingetragenen Geräte", () => {
    const rig = geraetSetzen(LEERES_RIG, "amp", true, "Peavey 6505")
    expect(hatGeraet(rig, "amp")).toBe(true)
    expect(zeigeGeraet(rig, "delay")).toBe(false)
    const regler = reglerImRig(rig, REGLER)
    expect(regler.length).toBeGreaterThan(0)
    expect(regler.every((r) => r.geraet === "amp")).toBe(true)
  })

  it("setzt ein Gerät nur einmal, trimmt und kürzt den Namen", () => {
    let rig = geraetSetzen(LEERES_RIG, "amp", true, "  A  ")
    rig = geraetSetzen(rig, "amp", true, "x".repeat(40))
    expect(rig).toHaveLength(1)
    expect(rig[0].name).toHaveLength(MAX_NAME)
    expect(geraetSetzen(rig, "amp", false)).toEqual([])
  })

  it("hält die Reihenfolge der Geräteliste", () => {
    const rig = geraetSetzen(geraetSetzen(LEERES_RIG, "reverb", true), "amp", true)
    expect(rig.map((e) => e.geraet)).toEqual(["amp", "reverb"])
  })

  it("baut den Titel mit und ohne Namen", () => {
    const rig = geraetSetzen(geraetSetzen(LEERES_RIG, "amp", true, "Peavey 6505"), "delay", true)
    expect(geraetTitel(rig, "amp")).toBe("Amp · Peavey 6505")
    expect(geraetTitel(rig, "delay")).toBe("Delay")
    expect(geraetTitel(LEERES_RIG, "gate")).toBe("Noise Gate")
  })

  it("lehnt Doppelte und Kaputtes ab", () => {
    expect(rigSchema.safeParse([{ geraet: "amp", name: "" }, { geraet: "amp", name: "" }]).success).toBe(false)
    expect(rigSchema.safeParse([{ geraet: "wah", name: "" }]).success).toBe(false)
  })
})
