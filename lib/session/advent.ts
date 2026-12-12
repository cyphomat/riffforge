import { AUFNAEHER_TUERCHEN, TUERCHEN, TUERCHEN_ANZAHL, type AdventRiff, type Tuerchen } from "./advent-daten"
import { dayKey } from "./progress"
import type { PracticeLog } from "./types"

/**
 * Der Advent: vierundzwanzig Türchen, geöffnet durch Übungstage im Dezember.
 *
 * Wie der Gurt wird nichts gespeichert. Ein Übungstag öffnet bis zu drei
 * Türchen, aber keines vor seinem Datum. Damit gilt:
 *
 *  - Acht Übungstage reichen für alle vierundzwanzig; täglich üben muss niemand.
 *  - Wer Tage verpasst, holt sie nach, ohne dass etwas verfällt.
 *  - Der Log ist append-only, also fällt ein geöffnetes Türchen nie wieder zu.
 *
 * Gezählt wird nach Gerätezeit, wie bei Serie und Kalender.
 */

/** Alle Übungstage dieses Dezembers, aufsteigend. */
export function adventTage(log: PracticeLog, jahr: number): string[] {
  const praefix = `${jahr}-12-`
  const tage = new Set<string>()
  for (const r of log.results) {
    const zeit = Date.parse(r.at)
    if (Number.isNaN(zeit)) continue
    const tag = dayKey(new Date(zeit))
    if (tag.startsWith(praefix)) tage.add(tag)
  }
  return [...tage].sort()
}

/** So viele Türchen öffnet ein Übungstag höchstens. */
export const TUERCHEN_JE_TAG = 3

/** Nach jedem Übungstag: wie viele Türchen dann offen sind. */
function adventVerlauf(log: PracticeLog, jahr: number): { tag: string; offen: number }[] {
  let offen = 0
  return adventTage(log, jahr).map((tag) => {
    offen = Math.min(offen + TUERCHEN_JE_TAG, Number(tag.slice(8)), TUERCHEN_ANZAHL)
    return { tag, offen }
  })
}

/** Wie viele Türchen offen sind. */
export function offeneTuerchen(log: PracticeLog, jahr: number): number {
  return adventVerlauf(log, jahr).at(-1)?.offen ?? 0
}

export interface AdventStand {
  jahr: number
  /** Wie viele Türchen offen sind. */
  offen: number
  /** Das zuletzt geöffnete Türchen, oder null. */
  letztes: Tuerchen | null
  /** Die Türchen mit Inhalt, die offen sind, in Reihenfolge. */
  geoeffnet: Tuerchen[]
}

export function adventStand(log: PracticeLog, jahr: number): AdventStand {
  const offen = offeneTuerchen(log, jahr)
  const geoeffnet = TUERCHEN.filter((t) => t.nr <= offen)
  return { jahr, offen, letztes: geoeffnet.at(-1) ?? null, geoeffnet }
}

/** Der Dezember eines ISO-Tages `JJJJ-MM-TT`: sein Jahr, sonst null. */
export function adventJahr(iso: string): number | null {
  return /^\d{4}-12-\d{2}$/.test(iso) ? Number(iso.slice(0, 4)) : null
}

/** Every year with at least one practice day in December, ascending. */
function dezemberJahre(log: PracticeLog): number[] {
  const jahre = new Set<number>()
  for (const r of log.results) {
    const zeit = Date.parse(r.at)
    if (!Number.isNaN(zeit)) {
      const tag = dayKey(new Date(zeit))
      if (tag.slice(5, 7) === "12") jahre.add(Number(tag.slice(0, 4)))
    }
  }
  return [...jahre].sort()
}

/**
 * The riffs behind doors that have been opened in any December. Only these may
 * be played outside the doors themselves, so nothing is spoiled early.
 */
export function offeneAdventRiffe(log: PracticeLog): AdventRiff[] {
  const weitestes = Math.max(0, ...dezemberJahre(log).map((jahr) => offeneTuerchen(log, jahr)))
  return TUERCHEN.flatMap((t) => (t.art === "riff" && t.nr <= weitestes ? [t.riff] : []))
}

/**
 * Die Tage, an denen die Aufnäher-Türchen 12 und 24 aufgingen, über alle Jahre
 * im Log, der früheste gewinnt.
 */
export function adventAufnaeherTage(log: PracticeLog): Record<number, string> {
  const aus: Record<number, string> = {}
  for (const jahr of dezemberJahre(log)) {
    const verlauf = adventVerlauf(log, jahr)
    for (const n of AUFNAEHER_TUERCHEN) {
      const auf = verlauf.find((v) => v.offen >= n)
      if (auf && !aus[n]) aus[n] = auf.tag
    }
  }
  return aus
}
