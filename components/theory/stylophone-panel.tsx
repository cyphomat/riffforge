"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PixelKnopf } from "@/components/theory/pixel-knopf"
import { merkeStylophone, stylophoneGeraet } from "@/lib/storage/lokal"
import { TASTATUR, type Geraet } from "@/lib/theory/tasten"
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

/** The pocket original has two switches that matter: octave and vibrato. */
export function KlassikFeld({ klang, vibrato }: { klang?: Einstellung["id"]; vibrato?: boolean }) {
  const oktave = klang === "bass" ? 1 : klang === "lead" ? 3 : 2
  const wackelt = vibrato || klang === "weltraum"

  return (
    <ul className="flex flex-wrap gap-[6px]">
      {[1, 2, 3].map((stufe) => (
        <li
          key={stufe}
          aria-current={stufe === oktave || undefined}
          className={`border px-[10px] py-1 font-mono text-[13px] ${stufe === oktave ? "border-akzent text-akzent" : "border-line text-dim"}`}
        >
          Oktave {stufe}
        </li>
      ))}
      <li
        className={`border px-[10px] py-1 font-mono text-[13px] ${wackelt ? "border-akzent text-akzent" : "border-line text-dim"}`}
      >
        Vibrato {wackelt ? "an" : "aus"}
      </li>
    </ul>
  )
}

/** The three-way choice: none, pocket original or GEN X-2. */
export function StylophoneWahl({
  geraet,
  onWahl,
}: {
  geraet: Geraet | null
  onWahl: (geraet: Geraet | null) => void
}) {
  return (
    <div>
      <p className="kicker text-dim">Ich übe mit dem Stylophone</p>
      <div className="mt-2 grid grid-cols-3 gap-[9px]" role="group" aria-label="Stylophone">
        {([null, "klassik", "genx2"] as const).map((wahl) => (
          <button
            key={wahl ?? "keins"}
            aria-pressed={geraet === wahl}
            onClick={() => {
              merkeStylophone(wahl)
              onWahl(wahl)
            }}
            className={`btn btn-small px-1 py-3 ${geraet === wahl ? "" : "btn-ghost"}`}
          >
            {wahl === null ? "Keins" : TASTATUR[wahl].name}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The setting of one Stylophone drill. Open when it wants its own sound. */
export function StylophoneKlang({
  geraet = "genx2",
  klang,
  vibrato,
}: {
  geraet?: Geraet
  klang?: Einstellung["id"]
  vibrato?: boolean
}) {
  const einstellung = EINSTELLUNGEN.find((e) => e.id === klang) ?? UEBEN

  return (
    <details open={einstellung !== UEBEN || vibrato} className="border border-line px-3 py-2">
      <summary className="kicker cursor-pointer text-stahl">Sound · {einstellung.name}</summary>
      <div className="mt-2">
        {geraet === "klassik" ? (
          <KlassikFeld klang={einstellung.id} vibrato={vibrato} />
        ) : (
          <StylophoneFeld einstellung={einstellung} />
        )}
      </div>
    </details>
  )
}

/**
 * The fold-out line at an exercise. Renders nothing unless a device is chosen,
 * so guitarists never see it. `wahl` is for screens that hold the choice
 * themselves; without it the stored one is read.
 */
export function StylophoneHinweis({ wahl }: { wahl?: Geraet }) {
  const [gespeichert, setGespeichert] = useState<Geraet | null>(null)
  useEffect(() => setGespeichert(stylophoneGeraet()), [])
  const geraet = wahl ?? gespeichert
  if (!geraet) return null

  return (
    <details className="border border-line px-3 py-2">
      <summary className="kicker cursor-pointer text-stahl">Stylophone einstellen</summary>
      <div className="mt-2">
        {geraet === "klassik" ? <KlassikFeld /> : <StylophoneFeld einstellung={UEBEN} />}
        <Link href="/wissen/stylophone" className="mt-2 inline-block text-[13px] text-stahl hover:underline">
          Was die Regler machen ›
        </Link>
      </div>
    </details>
  )
}
