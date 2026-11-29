import { z } from "zod"
import { albumJahr } from "./album"
import { ALLE_DRILLS_BY_ID } from "./drills"
import { SIEBEN_DRILLS_BY_ID } from "./drills-sieben"
import { SITZT_AB } from "./lead"
import { dayKey, weekKey } from "./progress"
import { istRepertoire } from "./repertoire-session"
import type { DrillResult, PracticeLog, Technique } from "./types"
import { GEGNER_HP, wochenTreffer } from "./wochengegner"
import type { TheoryLog } from "@/lib/theory/types"

/**
 * Backpatches: die grossen Aufnäher für den Rücken der Kutte. Wenige, schwer,
 * einer wird getragen.
 *
 * Wie die Kutte fällt alles aus Log und Wissens-Log. Jede Bedingung zählt nur,
 * was passiert ist, und keine Zahl kann durch einen weiteren Eintrag kleiner
 * werden — ein später Abgleich nimmt also nichts weg. Deshalb zählt hier
 * nichts, was von einer Lücke lebt (Comeback, Vorschaden), nichts, was ein
 * einzelner Eintrag verderben kann (ein Tag, an dem *alles* sauber war), und
 * kein nachgespielter Kartenstand. Auch das gemessene Timing nicht: es wird zu
 * selten gemessen, um eine Bedingung zu tragen.
 */

/** Wochen, in denen die Treffer allein den Gegner fällen. */
export const BOSS_WOCHEN = 10
/** Verschiedene Riffs, sauber im Zieltempo. Sechs Saiten haben elf: zwei bleiben Spielraum. */
export const MEISTER_RIFFS = 9
/** Übungswochen in einem Album-Jahr. */
export const PLATTE_WOCHEN = 40
/** Wie `TECHNIK_TAGE` am Merch-Stand — hier festgehalten, damit eine neue Zahl nichts aberkennt. */
export const ELF_TAGE = 5
/**
 * The eleven techniques as they were when the patch was introduced. Frozen on
 * purpose: a twelfth technique must not take the patch back.
 */
export const ELF: Technique[] = [
  "power-chords",
  "palm-mute",
  "downpicking",
  "gallop",
  "alternate-picking",
  "pentatonic",
  "bending",
  "legato",
  "slides",
  "dead-notes",
  "tremolo",
]

export const BACKPATCHES = [
  {
    id: "bossjaeger",
    titel: "Bossjäger",
    text: `In ${BOSS_WOCHEN} Wochen den Gegner allein mit Treffern gefällt, ohne Vorschaden.`,
    ziel: BOSS_WOCHEN,
    einheit: "Wochen",
  },
  {
    id: "alle-elf",
    titel: "Alle Elf",
    text: `Jede der ${ELF.length} Techniken an ${ELF_TAGE} Tagen sauber gespielt.`,
    ziel: ELF.length,
    einheit: "Techniken",
  },
  {
    id: "meisterriffs",
    titel: "Meisterriffs",
    text: `${MEISTER_RIFFS} verschiedene Riffs sauber im Zieltempo.`,
    ziel: MEISTER_RIFFS,
    einheit: "Riffs",
  },
  {
    id: "langspielplatte",
    titel: "Langspielplatte",
    text: `${PLATTE_WOCHEN} Übungswochen in einem Jahr.`,
    ziel: PLATTE_WOCHEN,
    einheit: "Wochen dieses Jahr",
  },
] as const

export type BackpatchId = (typeof BACKPATCHES)[number]["id"]

export interface Backpatch {
  id: BackpatchId
  titel: string
  text: string
  ziel: number
  einheit: string
  /** Wie weit es ist, höchstens `ziel`. */
  stand: number
  /** Der Tag, an dem er verdient wurde. Null: noch nicht. */
  verdient: string | null
}

interface Fortschritt {
  stand: number
  verdient: string | null
}

type Ergebnis = DrillResult & { zeit: number }

const SAUBER = SITZT_AB
const drillFuer = (id: string) => ALLE_DRILLS_BY_ID[id] ?? SIEBEN_DRILLS_BY_ID[id]
const lesbar = <T extends { at: string }>(eintraege: T[]) =>
  eintraege
    .map((e) => ({ ...e, zeit: Date.parse(e.at) }))
    .filter((e) => !Number.isNaN(e.zeit))
    .sort((a, b) => a.zeit - b.zeit)
const tagVon = (zeit: number) => dayKey(new Date(zeit))
const wocheVon = (zeit: number) => weekKey(new Date(zeit))

function jeWoche<T extends { zeit: number }>(eintraege: T[]): Map<string, T[]> {
  const wochen = new Map<string, T[]>()
  for (const e of eintraege) {
    const w = wocheVon(e.zeit)
    const liste = wochen.get(w)
    if (liste) liste.push(e)
    else wochen.set(w, [e])
  }
  return wochen
}

/**
 * Weeks whose hits alone fell the boss, with the day it happened. The head
 * start after a week off (`vorschaden`) is left out: it disappears when a sync
 * delivers entries for that week.
 */
function bossjaeger(ergebnisse: Ergebnis[], theorie: TheoryLog): Fortschritt {
  const antworten = jeWoche(lesbar(theorie.answers))
  const tage: string[] = []
  for (const [woche, results] of jeWoche(ergebnisse)) {
    const answers = antworten.get(woche) ?? []
    const gefallenBis = (tag: string) =>
      wochenTreffer(
        { version: 1, results: results.filter((r) => tagVon(r.zeit) <= tag) },
        { version: 1, answers: answers.filter((a) => tagVon(a.zeit) <= tag) },
        woche,
      ).summe >= GEGNER_HP
    const wochentage = [...new Set([...results, ...answers].map((e) => tagVon(e.zeit)))].sort()
    const tag = wochentage.find(gefallenBis)
    if (tag) tage.push(tag)
  }
  tage.sort()
  return { stand: Math.min(tage.length, BOSS_WOCHEN), verdient: tage[BOSS_WOCHEN - 1] ?? null }
}

function alleElf(ergebnisse: Ergebnis[]): Fortschritt {
  const tage = new Map<Technique, Set<string>>()
  const fertig: string[] = []
  for (const r of ergebnisse) {
    if (istRepertoire(r) || r.rating < SAUBER) continue
    // Same lookup as the technique patches: the catalogue first, the entry as fallback.
    const technik = (ALLE_DRILLS_BY_ID[r.drillId]?.technique ?? r.technique) as Technique
    if (!ELF.includes(technik)) continue
    const hier = tage.get(technik) ?? new Set<string>()
    tage.set(technik, hier)
    const vorher = hier.size
    hier.add(tagVon(r.zeit))
    if (vorher < ELF_TAGE && hier.size === ELF_TAGE) fertig.push(tagVon(r.zeit))
  }
  return { stand: fertig.length, verdient: fertig[ELF.length - 1] ?? null }
}

function meisterriffs(ergebnisse: Ergebnis[]): Fortschritt {
  const riffs = new Set<string>()
  let verdient: string | null = null
  for (const r of ergebnisse) {
    const drill = drillFuer(r.drillId)
    if (drill?.kind !== "riff" || r.rating < SAUBER || r.bpm < drill.targetBpm) continue
    riffs.add(r.drillId)
    if (riffs.size >= MEISTER_RIFFS) verdient ??= tagVon(r.zeit)
  }
  return { stand: Math.min(riffs.size, MEISTER_RIFFS), verdient }
}

/** A week belongs to the year of its Thursday, as on the album. */
function langspielplatte(ergebnisse: Ergebnis[], heute: Date): Fortschritt {
  const jahre = new Map<number, Set<string>>()
  let verdient: string | null = null
  for (const r of ergebnisse) {
    const woche = wocheVon(r.zeit)
    const jahr = albumJahr(woche)
    const wochen = jahre.get(jahr) ?? new Set<string>()
    jahre.set(jahr, wochen.add(woche))
    if (wochen.size >= PLATTE_WOCHEN) verdient ??= tagVon(r.zeit)
  }
  const laufend = jahre.get(albumJahr(weekKey(heute)))?.size ?? 0
  return { stand: verdient ? PLATTE_WOCHEN : laufend, verdient }
}

/** Alle Backpatches mit Stand und dem Tag, an dem sie verdient wurden. */
export function backpatches(
  log: PracticeLog,
  theorie: TheoryLog = { version: 1, answers: [] },
  heute: Date = new Date(),
): Backpatch[] {
  const ergebnisse = lesbar(log.results)
  const fortschritt: Record<BackpatchId, Fortschritt> = {
    bossjaeger: bossjaeger(ergebnisse, theorie),
    "alle-elf": alleElf(ergebnisse),
    meisterriffs: meisterriffs(ergebnisse),
    langspielplatte: langspielplatte(ergebnisse, heute),
  }
  return BACKPATCHES.map((b) => ({ ...b, ...fortschritt[b.id] }))
}

/** Was zu sehen ist: alle verdienten und der offene, der am nächsten dran ist. */
export function backpatchWand(liste: Backpatch[]): Backpatch[] {
  const verdient = liste.filter((b) => b.verdient)
  const offen = liste.filter((b) => !b.verdient).sort((a, b) => b.stand / b.ziel - a.stand / a.ziel)
  return [...verdient, ...offen.slice(0, 1)]
}

/** Was eine Session neu eingebracht hat — Differenz zweier voller Läufe. */
export function neueBackpatches(vorher: Backpatch[], nachher: Backpatch[]): Backpatch[] {
  const alt = new Set(vorher.filter((b) => b.verdient).map((b) => b.id))
  return nachher.filter((b) => b.verdient && !alt.has(b.id))
}

/** Die gemerkte Wahl. Gehört dem Gerät (`lib/storage/lokal.ts`). */
export const backpatchWahlSchema = z.object({ getragen: z.string().max(40) })

/** Der getragene: die Wahl, wenn sie verdient ist, sonst der zuletzt verdiente. */
export function getragenerBackpatch(liste: Backpatch[], wahl: string | null): Backpatch | null {
  const verdient = liste.filter((b) => b.verdient)
  return (
    verdient.find((b) => b.id === wahl) ??
    verdient.sort((a, b) => b.verdient!.localeCompare(a.verdient!))[0] ??
    null
  )
}

/** Pixelbilder aus `tools/backpatches.mjs`, 48 × 48; die Kutte von hinten ist 80 × 96. */
export const backpatchBild = (id: BackpatchId) => `/merch/backpatch-${id}.png`
export const KUTTE_RUECKEN_BILD = "/merch/kutte-ruecken.png"
