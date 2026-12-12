import { describe, expect, it } from "vitest"
import { boxImpuls, kennlinie } from "@/lib/audio/amp"

const RATE = 48000

/** Level of the response at one frequency, in dB. */
function pegel(impuls: Float32Array, hz: number): number {
  let re = 0
  let im = 0
  for (let i = 0; i < impuls.length; i += 1) {
    re += impuls[i] * Math.cos((2 * Math.PI * hz * i) / RATE)
    im += impuls[i] * Math.sin((2 * Math.PI * hz * i) / RATE)
  }
  return 20 * Math.log10(Math.hypot(re, im))
}

describe("Die Kennlinien des Amps", () => {
  it("lassen Stille still und steigen überall", () => {
    for (const art of ["gerade", "schief", "ende"] as const) {
      for (const k of [0, 1.2, 10]) {
        const kurve = kennlinie(art, k)
        expect(kurve[1024]).toBeCloseTo(0, 6)
        for (let i = 1; i < kurve.length; i += 1) expect(kurve[i]).toBeGreaterThan(kurve[i - 1])
      }
    }
  })

  it("kappen die schiefe Stufe auf beiden Seiten verschieden", () => {
    const kurve = kennlinie("schief", 8)
    expect(kurve[kurve.length - 1]).toBeCloseTo(1, 6)
    expect(Math.abs(kurve[0])).toBeGreaterThan(1.05)
    const gerade = kennlinie("gerade", 8)
    expect(gerade[0]).toBeCloseTo(-1, 6)
  })
})

describe("Die Box", () => {
  const box = boxImpuls(RATE, 4000)

  it("ist endlich und endet leise", () => {
    expect(box.every(Number.isFinite)).toBe(true)
    expect(Math.abs(box[box.length - 1])).toBeLessThan(1e-3)
  })

  it("lässt Brummen und Zischen weg und hebt die oberen Mitten", () => {
    expect(pegel(box, 30)).toBeLessThan(pegel(box, 115) - 12)
    expect(pegel(box, 9000)).toBeLessThan(pegel(box, 2600) - 20)
    expect(pegel(box, 2600)).toBeGreaterThan(pegel(box, 1350) + 3)
  })

  it("hält die Amps auseinander: weniger Höhen, dunklere Box", () => {
    expect(pegel(boxImpuls(RATE, 3000), 5000)).toBeLessThan(pegel(boxImpuls(RATE, 4500), 5000) - 3)
  })
})
