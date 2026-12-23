import { TASTATUR, istSchwarz, tastenName, type Geraet, type Schritt } from "@/lib/theory/tasten"

/** Width of a white key in viewBox units; the black ones sit on the seams. */
const BREITE = 10

/** The device's keys with the ones this exercise uses lit, and the order below. */
export function Klaviatur({
  schritte,
  takt = true,
  geraet = "genx2",
}: {
  schritte: Schritt[]
  takt?: boolean
  geraet?: Geraet
}) {
  const { erste, anzahl } = TASTATUR[geraet]
  const TASTEN = Array.from({ length: anzahl }, (_, i) => erste + i)
  const WEISSE = TASTEN.filter((t) => !istSchwarz(t))
  // Octaves turn over at C: the first full one is plain, keys below it get a comma.
  const erstesC = Math.ceil(erste / 12) * 12
  const marke = (taste: number) =>
    taste < erstesC ? "," : "’".repeat(Math.floor((taste - erstesC) / 12))
  const benutzt = new Set(schritte.filter((s): s is number => s !== "pause"))
  const farbe = (taste: number, sonst: string) => (benutzt.has(taste) ? "var(--akzent)" : sonst)

  return (
    <div>
      <h3 className="rule mb-2">Tasten</h3>
      <svg viewBox={`0 0 ${WEISSE.length * BREITE} 44`} className="w-full" shapeRendering="crispEdges" aria-hidden="true">
        {WEISSE.map((taste, i) => (
          <g key={taste}>
            <rect x={i * BREITE + 0.5} y="0" width={BREITE - 1} height="34" fill={farbe(taste, "var(--fg)")} />
            <text x={i * BREITE + BREITE / 2} y="42" textAnchor="middle" fontSize="6" fill="var(--muted)">
              {tastenName(taste)}
            </text>
          </g>
        ))}
        {TASTEN.filter(istSchwarz).map((taste) => {
          const links = WEISSE.filter((w) => w < taste).length
          return (
            <rect
              key={taste}
              x={links * BREITE - 3.5}
              y="0"
              width="7"
              height="21"
              fill={farbe(taste, "var(--sunken)")}
              stroke="var(--stahl)"
              strokeWidth="0.6"
            />
          )
        })}
      </svg>
      <ol aria-label="Reihenfolge der Tasten" className="mt-2 grid grid-cols-8 gap-[3px]">
        {schritte.map((schritt, i) => (
          <li key={i} className="ziffern border border-line bg-panel py-1 text-center text-[15px] text-fg">
            {schritt === "pause" ? <span className="text-dim">–</span> : tastenName(schritt)}
            {schritt !== "pause" && <span className="text-akzent">{marke(schritt)}</span>}
          </li>
        ))}
      </ol>
      <p className="mt-1 text-[13px] text-dim">
        {takt ? "Ein Feld je Klick. – ist Pause, ’ eine Oktave höher, das Komma eine tiefer." : "Die Reihenfolge; wie lang, steht in den Noten. ’ heißt eine Oktave höher, das Komma eine tiefer."}
      </p>
    </div>
  )
}
