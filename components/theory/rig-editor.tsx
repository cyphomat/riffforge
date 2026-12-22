"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { geraetSetzen, hatGeraet, MAX_NAME, type Rig } from "@/lib/session/rig"
import { merkeRig, rig as ladeRig } from "@/lib/storage/lokal"
import { GERAETE, type Geraet } from "@/lib/theory/soundcheck"

export function RigEditor() {
  const [rig, setRig] = useState<Rig>([])
  useEffect(() => setRig(ladeRig()), [])

  function aendern(geraet: Geraet, da: boolean, name: string) {
    const neu = geraetSetzen(rig, geraet, da, name)
    setRig(neu)
    merkeRig(neu)
  }

  return (
    <div className="huelle-breit">
      <section className="card winkel mt-6">
        <span className="kicker text-akzent">Soundcheck</span>
        <h1 className="display mt-2 text-[30px] text-fg sm:text-[40px]">Mein Rig</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Was steht bei dir? Der Soundcheck zeigt dann nur diese Geräte, mit deinem Namen. Der Name ist
          freiwillig und bleibt auf diesem Gerät. Ohne Haken überall zeigt er wieder alles.
        </p>
      </section>

      <ul className="mt-6 space-y-[9px]">
        {GERAETE.map((g) => {
          const da = hatGeraet(rig, g.value)
          const name = rig.find((e) => e.geraet === g.value)?.name ?? ""
          return (
            <li key={g.value} className="border border-line bg-panel p-3">
              <label className="flex items-center gap-2 text-[14.5px] text-fg">
                <input type="checkbox" checked={da} onChange={(e) => aendern(g.value, e.target.checked, name)} />
                {g.label}
              </label>
              {da && (
                <input
                  type="text"
                  value={name}
                  maxLength={MAX_NAME}
                  placeholder="Name, z. B. Modell (freiwillig)"
                  aria-label={`Name für ${g.label}`}
                  onChange={(e) => aendern(g.value, true, e.target.value)}
                  className="mt-2 w-full border border-line bg-sunken px-3 py-2.5 text-[16px] text-fg outline-hidden focus:border-akzent"
                />
              )}
            </li>
          )
        })}
      </ul>

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        <Link href="/wissen/soundcheck" className="text-stahl underline-offset-2 hover:underline">
          Zurück zum Soundcheck
        </Link>
      </p>
    </div>
  )
}
