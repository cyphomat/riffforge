import Link from "next/link"
import { STELLUNGEN } from "@/lib/theory/stile"

/** Zeiger je Stellung, als 2×2-Blöcke auf dem 16er-Raster von innen nach außen. */
const ZEIGER: [number, number][][] = [
  [[5, 9], [3, 11]],
  [[5, 6], [3, 5]],
  [[7, 5], [7, 3]],
  [[9, 6], [11, 5]],
  [[9, 9], [11, 11]],
]

/** Ein Drehknopf zum Ansehen, nicht zum Drehen. Die Stellung steht auch als Wort da. */
export function PixelKnopf({ stellung }: { stellung: number }) {
  return (
    <svg viewBox="0 0 16 16" width="48" height="48" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z" fill="var(--sunken)" />
      <path
        d="M5 0h6v1H5zM3 1h2v1H3zM11 1h2v1h-2zM2 2h1v1H2zM13 2h1v1h-1zM1 3h1v2H1zM14 3h1v2h-1zM0 5h1v6H0zM15 5h1v6h-1zM1 11h1v2H1zM14 11h1v2h-1zM2 13h1v1H2zM13 13h1v1h-1zM3 14h2v1H3zM11 14h2v1h-2zM5 15h6v1H5z"
        fill="var(--stahl)"
      />
      {ZEIGER[stellung].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" fill="var(--akzent)" />
      ))}
    </svg>
  )
}

export function Knopf({ name, stellung, href }: { name: string; stellung: number; href: string }) {
  return (
    <Link href={href} className="flex w-[76px] flex-col items-center text-center">
      <PixelKnopf stellung={stellung} />
      <span className="mt-1 text-[13px] leading-tight text-fg">{name}</span>
      <span className="font-mono text-[13px] text-muted">{STELLUNGEN[stellung]}</span>
    </Link>
  )
}
