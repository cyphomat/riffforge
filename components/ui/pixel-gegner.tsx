import { GEGNER_BILDER, GEGNER_BREITE, GEGNER_HOEHE } from "@/lib/session/gegner-bilder"

/**
 * The weekly enemy as a pixel picture, one monster per name
 * (`lib/session/gegner-bilder.ts`), drawn as rectangles (`crispEdges`) in theme
 * variables. It stands still. Once beaten the eyes go out and the effects vanish.
 */
const FARBE: Record<string, string> = {
  M: "var(--stahl)",
  G: "var(--sunken)",
  A: "var(--akzent)",
  Z: "var(--fg)",
  F: "var(--akzent)",
}

export function PixelGegner({ name, zelle = 4, besiegt = false }: { name: string; zelle?: number; besiegt?: boolean }) {
  const bild = GEGNER_BILDER[name]
  if (!bild) return null
  return (
    <svg
      width={GEGNER_BREITE * zelle}
      height={GEGNER_HOEHE * zelle}
      viewBox={`0 0 ${GEGNER_BREITE} ${GEGNER_HOEHE}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={besiegt ? "Der Gegner liegt am Boden" : "Der Wochengegner"}
      className="flex-none"
    >
      {bild.flatMap((reihe, y) =>
        [...reihe].map((zeichen, x) => {
          if (zeichen === "." || (besiegt && zeichen === "F")) return null
          const farbe = besiegt && zeichen === "A" ? "var(--stahl)" : FARBE[zeichen]
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={farbe} />
        }),
      )}
    </svg>
  )
}
