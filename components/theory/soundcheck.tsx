"use client"

import Link from "next/link"
import { useState } from "react"
import { useRig } from "@/components/theory/use-rig"
import { geraetTitel, zeigeGeraet } from "@/lib/session/rig"
import { GERAETE, GRUNDSTELLUNG, PROBLEME, REGLER, REGLER_BY_ID, type Regler } from "@/lib/theory/soundcheck"

const GERAET_LABEL = Object.fromEntries(GERAETE.map((g) => [g.value, g.label])) as Record<string, string>

function Zeile({ titel, text, ton }: { titel: string; text: string; ton?: string }) {
  return (
    <div>
      <dt className={`font-mono text-[13px] uppercase tracking-[0.08em] ${ton ?? "text-muted"}`}>{titel}</dt>
      <dd className="mt-[2px] text-[14.5px] leading-relaxed text-fg">{text}</dd>
    </div>
  )
}

function Eintrag({ regler }: { regler: Regler }) {
  return (
    <article id={regler.id} className="card scroll-mt-24">
      <h3 className="display text-[30px] text-fg">{regler.name}</h3>
      <p className="kicker mt-1">{GERAET_LABEL[regler.geraet]}</p>
      <dl className="mt-3 space-y-3">
        <Zeile titel="Was er tut" text={regler.tut} />
        <Zeile titel="Zu viel" text={regler.zuViel} ton="text-rost" />
        <Zeile titel="Zu wenig" text={regler.zuWenig} ton="text-stahl" />
        <Zeile titel="Hörtest" text={regler.hoertest} ton="text-akzent" />
      </dl>
    </article>
  )
}

export function Soundcheck() {
  const rig = useRig()
  const [alles, setAlles] = useState(false)
  const aktiv = alles ? [] : rig
  return (
    <div className="huelle-breit">
      <section className="card winkel mt-6">
        <span className="kicker text-akzent">Wissen</span>
        <h1 className="display mt-2 text-[30px] text-fg sm:text-[40px]">Soundcheck</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Wie man Amp und Pedale dreht. Keine Zahlen zum Abschreiben, weil kein Amp wie der andere ist:
          drehen, spielen, hinhören.
        </p>
        <p className="mt-2 text-[14.5px]">
          <Link href="/wissen/soundcheck/stile" className="text-stahl underline-offset-2 hover:underline">
            Stil-Sounds: Startpunkte für sechs Spielarten
          </Link>
        </p>
        <p className="mt-2 text-[14.5px]">
          <Link href="/wissen/gitarre" className="text-stahl underline-offset-2 hover:underline">
            Die Gitarre selbst: Regler, Pickup-Schalter, Boost, Killswitch
          </Link>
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

      <section>
        <h2 className="rule mb-3 mt-8">Erst einmal so</h2>
        <ol className="list-decimal space-y-2 border border-line bg-panel py-3 pl-9 pr-3 text-[14.5px] leading-relaxed text-fg">
          {GRUNDSTELLUNG.map((schritt) => (
            <li key={schritt}>{schritt}</li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="rule mb-3 mt-8">Es klingt …</h2>
        <div className="space-y-[9px] wide:grid wide:grid-cols-2 wide:items-start wide:gap-[9px] wide:space-y-0">
          {PROBLEME.map((problem) => ({
            problem,
            schritte: problem.schritte.filter((s) => zeigeGeraet(aktiv, REGLER_BY_ID.get(s.regler)!.geraet)),
          }))
            .filter(({ schritte }) => schritte.length > 0)
            .map(({ problem, schritte }) => (
            <details key={problem.id} className="border border-line bg-panel p-3">
              <summary className="cursor-pointer font-mono text-[14px] text-akzent">{problem.name}</summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14.5px] leading-relaxed text-fg">
                {schritte.map((s) => {
                  const regler = REGLER_BY_ID.get(s.regler)!
                  return (
                    <li key={s.regler}>
                      <a href={`#${regler.id}`} className="text-stahl underline-offset-2 hover:underline">
                        {GERAET_LABEL[regler.geraet]}: {regler.name}
                      </a>
                      <span className="block">{s.tun}</span>
                    </li>
                  )
                })}
              </ol>
            </details>
          ))}
        </div>
      </section>

      {GERAETE.filter((g) => zeigeGeraet(aktiv, g.value)).map((geraet) => (
        <section key={geraet.value}>
          <h2 className="rule mb-3 mt-8">{geraetTitel(rig, geraet.value)}</h2>
          <p className="mb-3 text-[13px] text-dim">
            <Link href={`/wissen/effekte#${geraet.lexikon}`} className="text-stahl underline-offset-2 hover:underline">
              Platz in der Signalkette
            </Link>
          </p>
          <div className="space-y-4 wide:grid wide:grid-cols-2 wide:items-start wide:gap-x-[26px] wide:gap-y-4 wide:space-y-0">
            {REGLER.filter((r) => r.geraet === geraet.value).map((r) => (
              <Eintrag key={r.id} regler={r} />
            ))}
          </div>
        </section>
      ))}

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        Ein Ausgangspunkt, kein Gesetz: am Ende zählt, was gut klingt.{" "}
        <Link href="/wissen" className="text-stahl underline-offset-2 hover:underline">
          Zurück zu Wissen
        </Link>
      </p>
    </div>
  )
}
