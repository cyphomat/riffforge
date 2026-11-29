#!/usr/bin/env node
/**
 * Erzeugt die Backpatches (`lib/session/backpatches.ts`): vier Motive, 48 × 48,
 * public/merch/backpatch-*.png, und die Kutte von hinten, 80 × 96,
 * public/merch/kutte-ruecken.png. Eigene Pixelkunst, keine Bandlogos. Die
 * Formen sind gerechnet, deshalb steht hier Geometrie statt Raster.
 *
 *   node tools/backpatches.mjs
 */
import { writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { bild, pngSchreiben, setze } from "./pixel.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")

const SCHWARZ = "#0b0b0e"
const TUCH = "#17151a"
const TUCH_HELL = "#1e1b22"
const WEISS = "#f6f2e8"
const BEIGE = "#b9b19c"
const GRAU = "#8b8d99"
const DUNKEL = "#3b3b40"
const ROT = "#d2423a"
const ROT_TIEF = "#8e2a25"
const GOLD = "#f2c14e"
const ORANGE = "#e8892e"
const HOLZ = "#a86a32"
const STAHL = "#5b86c4"
const STAHL_TIEF = "#2c4570"

/* ─────────────────────────────── Formen ─────────────────────────────── */

const kreis = (mx, my, r) => (x, y) => Math.hypot(x - mx, y - my) <= r
const kasten = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1
/** Even-odd test of a pixel centre against a polygon given as corner points. */
const vieleck = (punkte) => (x, y) => {
  let innen = false
  for (let i = 0, j = punkte.length - 1; i < punkte.length; j = i++) {
    const [xi, yi] = punkte[i]
    const [xj, yj] = punkte[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) innen = !innen
  }
  return innen
}

/** Paints every pixel whose centre lies in the shape. */
function fuellen(b, form, farbe) {
  for (let y = 0; y < b.hoehe; y++)
    for (let x = 0; x < b.breite; x++) {
      const f = typeof farbe === "function" ? farbe(x, y) : farbe
      if (form(x + 0.5, y + 0.5)) setze(b, x, y, f)
    }
}

/** How many pixels a pixel sits inside the shape, up to `max`. */
function tiefe(form, x, y, max) {
  for (let d = 1; d <= max; d++) {
    const raus = [[d, 0], [-d, 0], [0, d], [0, -d]].some(([dx, dy]) => !form(x + dx + 0.5, y + dy + 0.5))
    if (raus) return d - 1
  }
  return max
}

/** A patch: dark twill, a coloured merrowed edge, a dashed seam inside it. */
function flicken(b, form, rand, naht = rand) {
  fuellen(b, form, (x, y) => ((x + y) % 4 < 2 ? TUCH : TUCH_HELL))
  for (let y = 0; y < b.hoehe; y++)
    for (let x = 0; x < b.breite; x++) {
      if (!form(x + 0.5, y + 0.5)) continue
      const t = tiefe(form, x, y, 4)
      if (t === 0) setze(b, x, y, SCHWARZ)
      else if (t <= 2) setze(b, x, y, (x + y) % 3 === 0 ? SCHWARZ : rand)
      else if (t === 4) continue
      else if ((x + y) % 4 < 2) setze(b, x, y, naht)
    }
}

/** Letters or small motifs as rows of characters; `.` stays free. */
function raster(b, links, oben, zeilen, farben, faktor = 1) {
  zeilen.forEach((zeile, y) =>
    [...zeile].forEach((z, x) => {
      if (z === ".") return
      if (!farben[z]) throw new Error(`Farbe für „${z}" fehlt`)
      for (let dy = 0; dy < faktor; dy++)
        for (let dx = 0; dx < faktor; dx++) setze(b, links + x * faktor + dx, oben + y * faktor + dy, farben[z])
    }),
  )
}

/** A thick line, pixel by pixel. */
function linie(b, x0, y0, x1, y1, dicke, farbe) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n)
    const y = Math.round(y0 + ((y1 - y0) * i) / n)
    for (let d = 0; d < dicke; d++) setze(b, x + d, y, farbe)
  }
}

/* ─────────────────────────────── Motive ─────────────────────────────── */

const leer = () => bild(48, 48, "#000000", false)

/** Der Verstärker-Dämon im Sarg: Hörner, rote Augen, Zähne im Grill. */
function bossjaeger() {
  const b = leer()
  flicken(b, vieleck([[15, 0], [33, 0], [47, 14], [38, 48], [10, 48], [1, 14]]), GRAU, BEIGE)
  // Horns.
  for (const spiegel of [(x) => x, (x) => 48 - x]) {
    const p = [[12, 17], [8, 9], [11, 5], [12, 10], [19, 15]].map(([x, y]) => [spiegel(x), y])
    fuellen(b, vieleck(p), ROT)
  }
  fuellen(b, kasten(11, 15, 37, 39), SCHWARZ)
  fuellen(b, kasten(12, 16, 36, 38), DUNKEL)
  fuellen(b, kasten(13, 17, 35, 21), GRAU)
  for (const x of [15, 19, 29, 33]) fuellen(b, kasten(x - 1, 18, x + 1, 20), SCHWARZ)
  fuellen(b, kasten(23, 19, 25, 20), ORANGE)
  fuellen(b, kasten(14, 23, 34, 37), SCHWARZ)
  raster(b, 16, 24, ["RR.....", "RYRR...", ".RRRR.."], { R: ROT, Y: GOLD })
  raster(b, 25, 24, [".....RR", "...RRYR", "..RRRR."], { R: ROT, Y: GOLD })
  raster(b, 15, 30, [
    "W..W..W..W..W..W..W",
    "WW.WW.WW.WW.WW.WW.W",
    "RRRRRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRRRRR",
    ".WW.WW.WW.WW.WW.WW.",
    "..W..W..W..W..W..W.",
  ], { W: WEISS, R: ROT_TIEF })
  fuellen(b, kasten(14, 39, 18, 41), GRAU)
  fuellen(b, kasten(30, 39, 34, 41), GRAU)
  return b
}

/** Die Elf auf dem Schild, darüber elf Nieten. */
function alleElf() {
  const b = leer()
  flicken(b, vieleck([[3, 1], [45, 1], [45, 24], [41, 36], [33, 43], [24, 48], [15, 43], [7, 36], [3, 24]]), GOLD)
  const eins = [
    "....WW",
    "...WWW",
    "..WWWW",
    ".WWgWW",
    ".W..WW",
    "....WW",
    "....WW",
    "....WW",
    "....WW",
    "....WW",
    ".WWWWWW",
  ]
  for (const links of [11, 25]) {
    raster(b, links + 1, 17, eins, { W: ROT_TIEF, g: ROT_TIEF }, 2)
    raster(b, links, 16, eins, { W: WEISS, g: BEIGE }, 2)
  }
  const nieten = [[9, 12], [11, 9], [14, 8], [17, 7], [20, 7], [23, 7], [26, 7], [29, 7], [32, 8], [35, 9], [37, 12]]
  for (const [x, y] of nieten) fuellen(b, kasten(x, y, x + 2, y + 2), GOLD)
  return b
}

/** Zwei Gitarrenhälse über Kreuz und ein Stern darüber. */
function meisterriffs() {
  const b = leer()
  flicken(b, kreis(24, 24, 23.5), ROT, BEIGE)
  for (const [von, bis, kopf] of [[11, 31, 7], [35, 15, 37]]) {
    linie(b, von, 13, bis, 33, 3, HOLZ)
    fuellen(b, kasten(kopf, 8, kopf + 4, 13), GRAU)
    for (const y of [9, 12]) {
      setze(b, kopf - 1, y, BEIGE)
      setze(b, kopf + 4, y, BEIGE)
    }
  }
  // Two V bodies, apart from each other: one wing down, one out to the side.
  for (const spiegel of [(x) => x, (x) => 48 - x]) {
    const korpus = [[28, 31], [31, 28], [43, 30], [41, 35], [35, 34], [36, 41], [31, 43]]
    fuellen(b, vieleck(korpus.map(([x, y]) => [spiegel(x), y])), ROT)
    fuellen(b, kasten(Math.min(spiegel(30), spiegel(33)), 31, Math.max(spiegel(30), spiegel(33)), 33), SCHWARZ)
  }
  const stern = Array.from({ length: 10 }, (_, i) => {
    const w = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? 2.8 : 6.5
    return [24 + r * Math.cos(w), 13 + r * Math.sin(w)]
  })
  fuellen(b, vieleck(stern), GOLD)
  fuellen(b, kreis(24, 13, 1.4), WEISS)
  return b
}

/** Eine Platte: Rillen, bernsteinfarbenes Etikett, Glanz von oben links. */
function langspielplatte() {
  const b = leer()
  flicken(b, vieleck([[5, 1], [43, 1], [47, 5], [47, 43], [43, 47], [5, 47], [1, 43], [1, 5]]), STAHL, STAHL_TIEF)
  fuellen(b, kreis(24, 24, 17), SCHWARZ)
  fuellen(b, kreis(24, 24, 16), (x, y) => {
    const r = Math.hypot(x + 0.5 - 24, y + 0.5 - 24)
    const glanz = Math.abs(x - y) < 6 && x + y < 40
    const rille = Math.floor(r) % 3 === 0
    if (glanz) return rille ? GRAU : DUNKEL
    return rille ? DUNKEL : "#141418"
  })
  fuellen(b, kreis(24, 24, 7), ORANGE)
  fuellen(b, kreis(24, 24, 5), GOLD)
  fuellen(b, kasten(21, 21, 27, 22), ROT_TIEF)
  fuellen(b, kreis(24, 24, 1.4), SCHWARZ)
  return b
}

/* ─────────────────────────────── Die Kutte ─────────────────────────────── */

const JEANS = "#25344a"
const JEANS_HELL = "#2d3f59"
const NAHT = "#b8862f"

/**
 * Die Weste von hinten, ärmellos. Oben und unten je ein leerer Rocker — der
 * Text darauf ist HTML. Die Mitte (16…63 × 30…77) bleibt frei für den Patch.
 */
function kutte() {
  const b = bild(80, 96, "#000000", false)
  const form = vieleck([
    [14, 1], [27, 1], [32, 6], [48, 6], [53, 1], [66, 1], [75, 6], [71, 19], [71, 31], [74, 40],
    [79, 47], [78, 96], [2, 96], [1, 47], [6, 40], [9, 31], [9, 19], [5, 6],
  ])
  fuellen(b, form, (x, y) => ((x * 2 + y) % 5 < 2 ? JEANS_HELL : JEANS))
  for (let y = 0; y < b.hoehe; y++)
    for (let x = 0; x < b.breite; x++) {
      if (!form(x + 0.5, y + 0.5)) continue
      const t = tiefe(form, x, y, 3)
      if (t === 0) setze(b, x, y, SCHWARZ)
      else if (t === 2 && (x + y) % 4 < 2) setze(b, x, y, NAHT)
    }
  linie(b, 31, 8, 48, 8, 1, SCHWARZ)
  for (const oben of [13, 80]) {
    const rocker = vieleck([[11, oben + 2], [15, oben], [65, oben], [69, oben + 2], [68, oben + 12], [12, oben + 12]])
    fuellen(b, rocker, SCHWARZ)
    for (let y = oben; y < oben + 12; y++)
      for (let x = 0; x < b.breite; x++)
        if (rocker(x + 0.5, y + 0.5) && tiefe(rocker, x, y, 1) === 0) setze(b, x, y, GOLD)
  }
  return b
}

const BILDER = {
  "backpatch-bossjaeger": bossjaeger,
  "backpatch-alle-elf": alleElf,
  "backpatch-meisterriffs": meisterriffs,
  "backpatch-langspielplatte": langspielplatte,
  "kutte-ruecken": kutte,
}

for (const [name, zeichne] of Object.entries(BILDER)) {
  writeFileSync(join(root, `public/merch/${name}.png`), pngSchreiben(zeichne()))
  console.log(`public/merch/${name}.png`)
}
