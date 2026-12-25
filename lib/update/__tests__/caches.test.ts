import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { isOwnCache } from "@/lib/update/caches"

const quelle = readFileSync("public/sw.js", "utf8")
const AKTUELL = /const CACHE = '([^']+)'/.exec(quelle)![1]

/** Runs the worker's activate step against a made-up cache storage. */
async function raeumeAuf(namen: string[]): Promise<string[]> {
  const lager = new Set(namen)
  const hoerer: Record<string, (event: unknown) => void> = {}
  const self = {
    addEventListener: (art: string, f: (event: unknown) => void) => {
      hoerer[art] = f
    },
    clients: { claim: async () => {} },
  }
  const caches = { keys: async () => [...lager], delete: async (name: string) => lager.delete(name) }
  new Function("self", "caches", quelle)(self, caches)
  let fertig: unknown
  hoerer.activate({ waitUntil: (p: unknown) => (fertig = p) })
  await fertig
  return [...lager]
}

describe("eigene Caches", () => {
  it("räumt alte eigene weg und lässt fremde liegen", async () => {
    // Setlist liegt unter derselben Herkunft und verlöre sonst seine Offline-Hülle.
    const uebrig = await raeumeAuf([AKTUELL, "mga-2026-01-01.1", "setlist-2026-12-24.1", "fremd"])
    expect(uebrig).toEqual([AKTUELL, "setlist-2026-12-24.1", "fremd"])
  })

  it("kennt beim Aktualisieren dieselbe Regel", () => {
    expect(isOwnCache(AKTUELL)).toBe(true)
    expect(isOwnCache("setlist-2026-12-24.1")).toBe(false)
    expect(isOwnCache("meine-mga-1")).toBe(false)
  })
})
