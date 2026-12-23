import { TASTENZAHL, istSchwarz, tastenName, type Schritt } from "@/lib/theory/tasten"

const TASTEN = Array.from({ length: TASTENZAHL }, (_, i) => i)
const WEISSE = TASTEN.filter((t) => !istSchwarz(t))
/** Width of a white key in viewBox units; the black ones sit on the seams. */
const BREITE = 10

/** The 25 keys with the ones this exercise uses lit, and the order below. */
export function Klaviatur({ schritte, takt = true }: { schritte: Schritt[]; takt?: boolean }) {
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
            {schritt !== "pause" && schritt >= 12 && <span className="text-akzent">’</span>}
          </li>
        ))}
      </ol>
      <p className="mt-1 text-[13px] text-dim">
        {takt ? "Ein Feld je Klick. – ist Pause, ’ die obere Oktave." : "Die Reihenfolge; wie lang, steht in den Noten. ’ ist die obere Oktave."}
      </p>
    </div>
  )
}
