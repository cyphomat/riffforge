import { afterEach, describe, expect, it, vi } from "vitest"
import { gibDatei, teilbar } from "../datei-ausgeben"

const datei = new File(["{}"], "riffforge-2026-11-30.json", { type: "application/json" })

function umgebung({ touch, nimmt, share }: { touch: boolean; nimmt?: boolean; share?: () => Promise<void> }) {
  const klick = vi.fn()
  const teilen = vi.fn(share ?? (() => Promise.resolve()))
  vi.stubGlobal("window", { matchMedia: () => ({ matches: touch }) })
  vi.stubGlobal("navigator", nimmt === undefined ? {} : { canShare: () => nimmt, share: teilen })
  vi.stubGlobal("document", { createElement: () => ({ click: klick }) })
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test")
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
  return { klick, teilen }
}

const fehler = (name: string) => () => Promise.reject(Object.assign(new Error(name), { name }))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("gibDatei", () => {
  it("teilt auf dem Handy", async () => {
    const { klick, teilen } = umgebung({ touch: true, nimmt: true })
    expect(await gibDatei(datei)).toBe("geteilt")
    expect(teilen).toHaveBeenCalledWith({ files: [datei] })
    expect(klick).not.toHaveBeenCalled()
  })

  it("lädt am Rechner herunter, auch wenn er teilen könnte", async () => {
    const { klick, teilen } = umgebung({ touch: false, nimmt: true })
    expect(await gibDatei(datei)).toBe("geladen")
    expect(teilen).not.toHaveBeenCalled()
    expect(klick).toHaveBeenCalledOnce()
  })

  it("lädt herunter, wenn das Teilen-Menü die Datei nicht nimmt", async () => {
    const { klick } = umgebung({ touch: true, nimmt: false })
    expect(await gibDatei(datei)).toBe("geladen")
    expect(klick).toHaveBeenCalledOnce()
  })

  it("lädt herunter, wenn es das Teilen-Menü nicht gibt", async () => {
    umgebung({ touch: true })
    expect(teilbar(datei)).toBe(false)
    expect(await gibDatei(datei)).toBe("geladen")
  })

  it("tut nach dem Schliessen des Menüs nichts", async () => {
    const { klick } = umgebung({ touch: true, nimmt: true, share: fehler("AbortError") })
    expect(await gibDatei(datei)).toBe("abgebrochen")
    expect(klick).not.toHaveBeenCalled()
  })

  it("lädt herunter, wenn das Teilen abgelehnt wird", async () => {
    const { klick } = umgebung({ touch: true, nimmt: true, share: fehler("NotAllowedError") })
    expect(await gibDatei(datei)).toBe("geladen")
    expect(klick).toHaveBeenCalledOnce()
  })
})
