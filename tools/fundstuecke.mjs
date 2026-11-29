#!/usr/bin/env node
/**
 * Erzeugt public/merch/aufnaeher-fund-*.png, die versteckten Aufnäher
 * (`lib/session/fundstuecke.ts`). Ein Bild je Fund, 24 × 24: Rand und Stickerei
 * stammen aus `aufnaeher-debuet.png`, das 15 × 15 grosse Motiv in der Mitte ist
 * eigene Pixelkunst — dasselbe Verfahren wie `tools/anlaesse.mjs`.
 *
 *   node tools/fundstuecke.mjs
 */
import { writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { bild, pngLesen, pngSchreiben, setze } from "./pixel.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const KANTE = 15

/** Zeichen im Raster → Farbe. `.` ist durchsichtig. */
const PALETTE = {
  W: "#f6f2e8", w: "#b9b19c", K: "#111114", G: "#8b8d99", g: "#3b3b40", h: "#c3c5ce",
  R: "#d2423a", o: "#8e2a25", F: "#e8892e", Y: "#f2c14e", T: "#a86a32", t: "#6a3d1a",
}

const MOTIVE = {
  geisterriff: [
    ".....WWWWW.....",
    "...WWWWWWWWW...",
    "..WWWWWWWWWWW..",
    "..WKKWWWKKWWW..",
    "..WKKWWWKKWWWYY",
    "..WWWWWWWWWWTY.",
    "..WWWKKWWWWTW..",
    "..WWWWWWWWTWW..",
    "..WWWRRWWTWWW..",
    "..WRRRRRTWWWW..",
    "..RRRKKTRWWWW..",
    "..WRRRRRRWWWW..",
    "..WWRRRRWWWWw..",
    "..WW.WWW.WWW.w.",
    "..W...W...W....",
  ],
  paranoid: [
    "..G.....G......",
    "..GG...GG......",
    "..GKG.GKG......",
    "..GKKGKKG......",
    ".GKKKKKKKG.....",
    ".GKYKKKYKG..GG.",
    ".GKYKKKYKG.GKKG",
    ".GKKKRKKKG..GKG",
    "..GKKKKKG...GKG",
    "...GKKKG....GKG",
    "..GKKKKKG..GKG.",
    ".GKKKKKKKGGKKG.",
    ".GKKKKKKKKKKG..",
    ".GKGKKKGKGGG...",
    ".GGGGGGGGG.....",
  ],
  phoenix: [
    "...............",
    ".R.....Y.....R.",
    ".RR...YYK...RR.",
    "RFFR..YYYF.RFFR",
    "RFFFR..Y..RFFFR",
    ".RFYFR.Y.RFYFR.",
    ".RFYYFRYRFYYFR.",
    "..RFYYFYFYYFR..",
    "...RFYYYYYFR...",
    "....RRFYFRR....",
    "......FYF......",
    ".....FRYRF.....",
    "....FR.Y.RF....",
    "...F..FYF..F...",
    ".....F.R.F.....",
  ],
  maschine: [
    "......GGG......",
    "..GG..GhG..GG..",
    "..GhGGGhGGGhG..",
    "...GhhhhhhhG...",
    "...GhgggggGG...",
    "..GGgYYYYYgGG..",
    "GGGhgYWYYYghGGG",
    "GhhhgYYYYYghhhG",
    "GGGhggYYYgghGGG",
    "..GGhgYYYghGG..",
    "...GhggYgghG...",
    "...GGgggggGG...",
    "..GhGGGhGGGhG..",
    "..GG..GhG..GG..",
    "......GGG......",
  ],
  "zwei-haelse": [
    "..YYY.....YYY..",
    "..YYY.....YYYY.",
    "...Tt.....Tt...",
    "...hh.....hh...",
    "...Tt.....Tt...",
    "...hh.....hh...",
    "...Tt.....Tt...",
    "..RTtR...RTtR..",
    ".RRTtRRRRRTtRR.",
    ".RRWWWRRRWWWRR.",
    "..RTtRRRRRTtR..",
    "...RRRRRRRRR...",
    "..RRRRRRRKRKR..",
    ".oRRRRRRRRRRRo.",
    "..oooo...oooo..",
  ],
}

const vorlage = pngLesen(join(root, "public/merch/aufnaeher-debuet.png"))
const STOFF = "#1c2d55"
/** Innerhalb dieses Radius liegt nur das Debüt-Motiv, die Stickerei weiter aussen. */
const INNEN = 8
const hex = (d, i) => `#${[0, 1, 2].map((k) => d[i + k].toString(16).padStart(2, "0")).join("")}`

for (const [name, motiv] of Object.entries(MOTIVE)) {
  if (motiv.length !== KANTE || motiv.some((z) => z.length !== KANTE)) throw new Error(`${name}: nicht ${KANTE} × ${KANTE}`)
  const b = bild(vorlage.breite, vorlage.hoehe, "#000000", false)
  for (let y = 0; y < b.hoehe; y++)
    for (let x = 0; x < b.breite; x++) {
      const i = (y * b.breite + x) * 4
      if (vorlage.daten[i + 3] === 0) continue
      // Das ganze Mikrofon weg, auch sein Glanzpunkt, der sonst durchscheint.
      const innen = Math.hypot(x - 11.5, y - 11.5) < INNEN
      setze(b, x, y, innen ? STOFF : hex(vorlage.daten, i))
    }
  motiv.forEach((zeile, y) =>
    [...zeile].forEach((zeichen, x) => {
      if (zeichen === ".") return
      if (!PALETTE[zeichen]) throw new Error(`${name}: Farbe für „${zeichen}" fehlt`)
      setze(b, 4 + x, 4 + y, PALETTE[zeichen])
    }),
  )
  writeFileSync(join(root, `public/merch/aufnaeher-fund-${name}.png`), pngSchreiben(b))
  console.log(`public/merch/aufnaeher-fund-${name}.png`)
}
