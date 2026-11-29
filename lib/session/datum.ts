/** `2026-06-15` → `15.6.2026` — wie man ein Datum auf einen Aufnäher stickt. */
export function datum(tag: string): string {
  const [jahr, monat, tagZahl] = tag.split("-").map(Number)
  return `${tagZahl}.${monat}.${jahr}`
}
