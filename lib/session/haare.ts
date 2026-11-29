import { weekKey } from "./progress"
import type { PracticeLog } from "./types"

/**
 * Die Haare des Roadies wachsen mit dem Dranbleiben.
 *
 * Gezählt werden alle Wochen mit mindestens einer Übung, nicht die Serie: eine
 * Pause schneidet nichts ab. Nichts wird gespeichert, der Log reicht.
 */

/** Ab so vielen aktiven Wochen beginnt die Stufe. Die Zahlen sind eine Vermutung. */
export const HAAR_AB = [0, 4, 10, 18, 30] as const

/** Der Satz, wenn eine Stufe dazukommt; Stufe 0 hat keinen, dort fängt jeder an. */
export const HAAR_SPRUECHE = [
  null,
  "Die Haare gehen in den Nacken. Das kommt vom Dranbleiben.",
  "Schulterlang. Die Kappe bekommt Gesellschaft.",
  "Lang genug, dass beim Headbangen alles mitkommt.",
  "Volle Mähne. Die schneidet dir keiner mehr ab.",
] as const

export const roadieBild = (stufe: number) => `/bilder/roadie-${stufe}.png`

/** Wochen mit Übung bis einschliesslich der laufenden; Einträge aus der Zukunft zählen nicht. */
export function aktiveWochen(log: PracticeLog, jetzt: Date = new Date()): number {
  const aktuell = weekKey(jetzt)
  const wochen = new Set<string>()
  for (const r of log.results) {
    const t = Date.parse(r.at)
    if (Number.isNaN(t)) continue
    const woche = weekKey(new Date(t))
    if (woche <= aktuell) wochen.add(woche)
  }
  return wochen.size
}

export function haarStufe(log: PracticeLog, jetzt: Date = new Date()): number {
  const wochen = aktiveWochen(log, jetzt)
  return HAAR_AB.findLastIndex((ab) => wochen >= ab)
}

/** Der Satz zur neuen Stufe, wenn zwischen den beiden Ständen die Haare gewachsen sind. */
export function wachstumsSpruch(
  vorher: PracticeLog,
  nachher: PracticeLog,
  jetzt: Date = new Date(),
): string | null {
  const neu = haarStufe(nachher, jetzt)
  return neu > haarStufe(vorher, jetzt) ? HAAR_SPRUECHE[neu] : null
}
