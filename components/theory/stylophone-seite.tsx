"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { StylophoneFeld } from "@/components/theory/stylophone-panel"
import { merkeStylophone, mitStylophone } from "@/lib/storage/lokal"
import { EINSTELLUNGEN, FELDER, REGLER, SCHALTER } from "@/lib/theory/stylophone"

export function StylophoneSeite() {
  const [an, setAn] = useState(false)
  useEffect(() => setAn(mitStylophone()), [])

  const umschalten = () => {
    merkeStylophone(!an)
    setAn(!an)
  }

  return (
    <div className="huelle">
      <header className="mt-6">
        <span className="kicker">Wissen</span>
        <h1 className="display mt-1 text-[30px] text-fg sm:text-[40px]">Stylophone</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Für das GEN X-2: wie man es einstellt und was die Regler machen.
        </p>
      </header>

      <button onClick={umschalten} aria-pressed={an} className={`btn mt-4 w-full ${an ? "" : "btn-ghost"}`}>
        {an ? "Ich übe mit dem Stylophone ✓" : "Ich übe mit dem Stylophone"}
      </button>
      <p className="mt-2 text-[13px] leading-relaxed text-dim">
        Dann steht bei Songs, beim Stimmgerät und bei Hörfragen eine Zeile zum Einstellen. Gilt nur auf diesem
        Gerät.
      </p>

      <Link href="/stylophone" className="btn mt-4 w-full">
        Stylophone-Session · 8 Min
      </Link>

      {EINSTELLUNGEN.map((einstellung) => (
        <section key={einstellung.id}>
          <h2 className="rule mb-2 mt-8">{einstellung.name}</h2>
          <p className="mb-3 text-[13px] leading-relaxed text-muted">{einstellung.text}</p>
          <StylophoneFeld einstellung={einstellung} />
        </section>
      ))}

      <section>
        <h2 className="rule mb-3 mt-8">Die Regler</h2>
        <dl className="space-y-2">
          {FELDER.flatMap((feld) =>
            feld.regler.map((id) => (
              <div key={id} className="border-b border-line pb-2">
                <dt className="kicker text-akzent">
                  {feld.name} · {REGLER[id].name}
                </dt>
                <dd className="mt-0.5 text-[14.5px] leading-snug text-fg">{REGLER[id].text}</dd>
              </div>
            )),
          )}
          {SCHALTER.map((s) => (
            <div key={s.name} className="border-b border-line pb-2">
              <dt className="kicker text-akzent">
                {s.name} · {s.ort}
              </dt>
              <dd className="mt-0.5 text-[14.5px] leading-snug text-fg">{s.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        Die Namen und Funktionen stammen aus der Anleitung, die vier Einstellungen sind eigene Ausgangspunkte.{" "}
        <Link href="/wissen" className="text-stahl underline-offset-2 hover:underline">
          Zurück zu Wissen
        </Link>
      </p>
    </div>
  )
}
