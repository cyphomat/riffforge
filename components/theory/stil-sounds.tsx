"use client"

import Link from "next/link"
import { useState } from "react"
import { useRig } from "@/components/theory/use-rig"
import { geraetTitel, zeigeGeraet, type Rig } from "@/lib/session/rig"
import { Knopf } from "@/components/theory/pixel-knopf"
import { REGLER_BY_ID, type Geraet } from "@/lib/theory/soundcheck"
import { STILE, type Stil } from "@/lib/theory/stile"

/** Die Geräte eines Stils in der Reihenfolge der Signalkette. */
const KETTE: Geraet[] = ["gate", "overdrive", "distortion", "amp", "delay", "reverb"]

function StilKarte({ stil, rig, aktiv }: { stil: Stil; rig: Rig; aktiv: Rig }) {
  return (
    <article id={stil.id} className="card scroll-mt-24">
      <h2 className="display text-[30px] text-fg">{stil.name}</h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{stil.charakter}</p>
      {KETTE.map((geraet) => {
        const knoepfe = Object.entries(stil.regler).filter(([id]) => REGLER_BY_ID.get(id)!.geraet === geraet)
        if (knoepfe.length === 0 || !zeigeGeraet(aktiv, geraet)) return null
        return (
          <div key={geraet} className="mt-4">
            <h3 className="kicker text-akzent">{geraetTitel(rig, geraet)}</h3>
            <div className="mt-2 flex flex-wrap gap-x-1 gap-y-3">
              {knoepfe.map(([id, stellung]) => (
                <Knopf key={id} name={REGLER_BY_ID.get(id)!.name} stellung={stellung} href={`/wissen/soundcheck#${id}`} />
              ))}
            </div>
          </div>
        )
      })}
      <p className="mt-4 text-[14.5px] leading-relaxed text-fg">
        <span className="block font-mono text-[13px] uppercase tracking-[0.08em] text-akzent">Hörtest</span>
        {stil.hoertest}
      </p>
    </article>
  )
}

export function StilSounds() {
  const rig = useRig()
  const [alles, setAlles] = useState(false)
  const aktiv = alles ? [] : rig
  return (
    <div className="huelle-breit">
      <section className="card winkel mt-6">
        <span className="kicker text-akzent">Soundcheck</span>
        <h1 className="display mt-2 text-[30px] text-fg sm:text-[40px]">Stil-Sounds</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Wohin du zuerst drehst. Startpunkte, keine Rezepte: am Ende entscheidet dein Ohr. Was ein Regler tut,
          steht hinter jedem Knopf.
        </p>
        <p className="mt-2 text-[14.5px]">
          <Link href="/wissen/soundcheck/rig" className="text-stahl underline-offset-2 hover:underline">
            Mein Rig: nur deine Geräte zeigen
          </Link>
          {rig.length > 0 && (
            <button type="button" onClick={() => setAlles(!alles)} className="ml-3 text-dim underline-offset-2 hover:underline">
              {alles ? "Nur mein Rig" : "Alles zeigen"}
            </button>
          )}
        </p>
      </section>

      <div className="mt-8 space-y-4 wide:grid wide:grid-cols-2 wide:items-start wide:gap-x-[26px] wide:gap-y-4 wide:space-y-0">
        {STILE.map((stil) => (
          <StilKarte key={stil.id} stil={stil} rig={rig} aktiv={aktiv} />
        ))}
      </div>

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        <Link href="/wissen/soundcheck" className="text-stahl underline-offset-2 hover:underline">
          Zurück zum Soundcheck
        </Link>
      </p>
    </div>
  )
}
