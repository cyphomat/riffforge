"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PixelKnopf } from "@/components/theory/pixel-knopf"
import { mitStylophone } from "@/lib/storage/lokal"
import { EINSTELLUNGEN, FELDER, REGLER, STELLUNGEN, UEBEN, type Einstellung } from "@/lib/theory/stylophone"

/** One setting as a panel: knobs in their four fields, switches below. */
export function StylophoneFeld({ einstellung }: { einstellung: Einstellung }) {
  const { tasten, regler } = einstellung
  const schalter = [
    ["Delay", tasten.delay],
    ["X", tasten.x],
    ["-1", tasten.minus1],
    ["-2", tasten.minus2],
  ] as const

  return (
    <div>
      <div className="flex flex-wrap gap-[6px]">
        {FELDER.map((feld) => (
          <div key={feld.name} className="border border-line bg-panel px-1 pb-2 pt-1">
            <p className="kicker pl-1 text-dim">{feld.name}</p>
            <ul className="mt-1 flex gap-0.5">
              {feld.regler.map((id) => (
                <li key={id} className="flex w-[54px] flex-col items-center text-center">
                  <PixelKnopf stellung={regler[id]} />
                  <span className="mt-1 text-[13px] leading-tight text-fg">{REGLER[id].name}</span>
                  <span className="font-mono text-[13px] text-muted">{STELLUNGEN[regler[id]]}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-[6px]">
        {schalter.map(([name, an]) => (
          <li
            key={name}
            className={`border px-[10px] py-1 font-mono text-[13px] ${an ? "border-akzent text-akzent" : "border-line text-dim"}`}
          >
            {name} {an ? "an" : "aus"}
          </li>
        ))}
        <li className="border border-line px-[10px] py-1 font-mono text-[13px] text-dim">Octave Mitte</li>
        <li className="border border-line px-[10px] py-1 font-mono text-[13px] text-dim">Strip {einstellung.strip}</li>
      </ul>
    </div>
  )
}

/** The setting of one Stylophone drill. Open when it wants its own sound. */
export function StylophoneKlang({ klang }: { klang?: Einstellung["id"] }) {
  const einstellung = EINSTELLUNGEN.find((e) => e.id === klang) ?? UEBEN

  return (
    <details open={einstellung !== UEBEN} className="border border-line px-3 py-2">
      <summary className="kicker cursor-pointer text-stahl">Sound · {einstellung.name}</summary>
      <div className="mt-2">
        <StylophoneFeld einstellung={einstellung} />
      </div>
    </details>
  )
}

/**
 * The fold-out line at an exercise. Renders nothing unless this device has the
 * switch on, so guitarists never see it.
 */
export function StylophoneHinweis() {
  const [an, setAn] = useState(false)
  useEffect(() => setAn(mitStylophone()), [])
  if (!an) return null

  return (
    <details className="border border-line px-3 py-2">
      <summary className="kicker cursor-pointer text-stahl">Stylophone einstellen</summary>
      <div className="mt-2">
        <StylophoneFeld einstellung={UEBEN} />
        <Link href="/wissen/stylophone" className="mt-2 inline-block text-[13px] text-stahl hover:underline">
          Was die Regler machen ›
        </Link>
      </div>
    </details>
  )
}
