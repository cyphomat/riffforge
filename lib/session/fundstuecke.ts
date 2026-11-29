import { ALLE_DRILLS_BY_ID } from "./drills"
import { SIEBEN_DRILLS_BY_ID } from "./drills-sieben"
import { dayKey } from "./progress"
import { istRepertoire } from "./repertoire-session"
import type { DrillResult, PracticeLog } from "./types"

/**
 * Versteckte Aufnäher: Sie stehen erst an der Kutte, wenn sie verdient sind
 * (`merch.ts`, Reihe *Fundstücke*).
 *
 * Jede Bedingung heisst „ist einmal passiert". Der Log wächst nur, also nimmt
 * auch ein später Abgleich keinen Fund zurück — eine Bedingung, die von einer
 * Lücke lebt („nach Wochen wieder"), gehört deshalb nicht hierher. Keine
 * belohnt Menge.
 */

/** Vor dieser Uhrzeit (Gerätezeit) ist Geisterzeit. */
export const GEISTER_BIS = 4
/** Ab diesem gemessenen Timing spielt eine Maschine. */
export const MASCHINE_AB = 95

/** Wie `SITZT_AB` am Merch-Stand: ab *Sauber*. */
const SAUBER = 3
/** *Nochmal*, die schlechteste Bewertung. */
const NOCHMAL = 1

export const FUNDSTUECKE = [
  { id: "geisterriff", titel: "Geisterriff", text: `Zwischen 0 und ${GEISTER_BIS} Uhr sauber gespielt.` },
  { id: "paranoid", titel: "Paranoid", text: "An einem Freitag, dem 13., geübt." },
  { id: "phoenix", titel: "Phönix", text: "Ein Riff erst auf Nochmal, später sauber im Zieltempo." },
  { id: "maschine", titel: "Maschine", text: `Ein Block mit gemessenem Timing ${MASCHINE_AB} oder besser.` },
  { id: "zwei-haelse", titel: "Zwei Hälse", text: "An einem Tag auf sechs und auf sieben Saiten sauber gespielt." },
] as const

export type FundId = (typeof FUNDSTUECKE)[number]["id"]

/**
 * Der erste Tag je Fund. Erwartet nichts über die Reihenfolge im Log; Einträge
 * ohne lesbare Zeit zählen nicht.
 */
export function fundTage(log: PracticeLog): Partial<Record<FundId, string>> {
  const ergebnisse: Array<DrillResult & { zeit: number }> = log.results
    .map((r) => ({ ...r, zeit: Date.parse(r.at) }))
    .filter((r) => !Number.isNaN(r.zeit))
    .sort((a, b) => a.zeit - b.zeit)

  const funde: Partial<Record<FundId, string>> = {}
  const finde = (id: FundId, tag: string) => {
    funde[id] ??= tag
  }
  const danebengegangen = new Set<string>()
  const sechs = new Set<string>()
  const sieben = new Set<string>()

  for (const r of ergebnisse) {
    const wann = new Date(r.zeit)
    const tag = dayKey(wann)
    if (wann.getDay() === 5 && wann.getDate() === 13) finde("paranoid", tag)
    // A repertoire block carries a fixed rating and proves nothing else.
    if (istRepertoire(r)) continue

    const sauber = r.rating >= SAUBER
    if (sauber && wann.getHours() < GEISTER_BIS) finde("geisterriff", tag)
    if (r.timing && r.timing.score >= MASCHINE_AB) finde("maschine", tag)

    const istSieben = r.drillId in SIEBEN_DRILLS_BY_ID
    const drill = SIEBEN_DRILLS_BY_ID[r.drillId] ?? ALLE_DRILLS_BY_ID[r.drillId]
    if (!drill) continue
    if (r.rating === NOCHMAL) danebengegangen.add(r.drillId)
    if (!sauber) continue
    if (drill.kind === "riff" && r.bpm >= drill.targetBpm && danebengegangen.has(r.drillId)) finde("phoenix", tag)
    ;(istSieben ? sieben : sechs).add(tag)
    if (sechs.has(tag) && sieben.has(tag)) finde("zwei-haelse", tag)
  }
  return funde
}
