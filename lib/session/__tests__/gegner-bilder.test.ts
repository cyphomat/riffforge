import { describe, expect, it } from "vitest"
import { GEGNER_BILDER, GEGNER_BREITE, GEGNER_HOEHE } from "../gegner-bilder"
import { GEGNER_NAMEN } from "../wochengegner"

const bilder = Object.values(GEGNER_BILDER)

describe("Gegnerbilder", () => {
  it("jeder Name hat genau ein Bild, kein Bild ohne Namen", () => {
    expect(Object.keys(GEGNER_BILDER).sort()).toEqual([...GEGNER_NAMEN].sort())
  })

  it("alle haben dasselbe Raster", () => {
    for (const bild of bilder) {
      expect(bild).toHaveLength(GEGNER_HOEHE)
      for (const reihe of bild) expect(reihe).toHaveLength(GEGNER_BREITE)
    }
  })

  it("nur bekannte Zeichen", () => {
    for (const bild of bilder) expect(bild.join("")).toMatch(/^[.MGAZF]+$/)
  })

  it("jeder hat Augen, die beim Fallen ausgehen können", () => {
    for (const bild of bilder) expect(bild.join("")).toContain("A")
  })

  it("keine zwei sehen gleich aus", () => {
    expect(new Set(bilder.map((b) => b.join("\n"))).size).toBe(bilder.length)
  })
})
