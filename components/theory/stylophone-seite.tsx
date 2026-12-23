"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { KlassikFeld, StylophoneFeld, StylophoneWahl } from "@/components/theory/stylophone-panel"
import { stylophoneGeraet } from "@/lib/storage/lokal"
import type { Geraet } from "@/lib/theory/tasten"
import { EINSTELLUNGEN, FELDER, REGLER, SCHALTER, VIDEOS } from "@/lib/theory/stylophone"

const KLASSIK_TEILE = [
  ["Ein/Aus · vorne links", "Schaltet das Gerät ein. Aus, wenn du nicht spielst."],
  ["Vibrato · vorne links", "Lässt jeden Ton schwingen."],
  ["Oktave · unten", "Drei Stufen: 1 tief für Bass, 2 der klassische Klang, 3 hoch für Lead."],
  ["Lautstärke · rechts", "Am Rädchen an der Seite."],
  ["Kopfhörer · links", "3,5-mm-Buchse für Kopfhörer oder Verstärker."],
  ["Stimmen · Unterseite", "Gerät auf die Seite drehen, Stift auf eine Taste halten und drehen, bis der Ton stimmt."],
] as const

export function StylophoneSeite() {
  const [geraet, setGeraet] = useState<Geraet | null>(null)
  useEffect(() => setGeraet(stylophoneGeraet()), [])
  const klassik = geraet === "klassik"

  return (
    <div className="huelle">
      <header className="mt-6">
        <span className="kicker">Wissen</span>
        <h1 className="display mt-1 text-[30px] text-fg sm:text-[40px]">Stylophone</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Für den Klassiker (S-1) und das GEN X-2: wie man sie einstellt und was die Regler machen.
        </p>
      </header>

      <div className="mt-4">
        <StylophoneWahl geraet={geraet} onWahl={setGeraet} />
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-dim">
        Dann steht bei Songs, beim Stimmgerät und bei Hörfragen eine Zeile zum Einstellen. Gilt nur auf diesem
        Gerät.
      </p>

      <Link href="/stylophone" className="btn mt-4 w-full">
        Stylophone-Session · 8 Min
      </Link>

      {!klassik && (
        <section>
          <h2 className="rule mb-3 mt-8">Videos</h2>
          <p className="mb-3 text-[13px] leading-relaxed text-dim">
            Erklärvideos vom Hersteller, auf Englisch. Sie öffnen bei YouTube.
          </p>
          <ul className="grid grid-cols-2 gap-[9px]">
            {VIDEOS.map((video) => (
              <li key={video.url}>
                <a href={video.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-small h-full w-full">
                  {video.name} <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {klassik ? (
        <section>
          <h2 className="rule mb-3 mt-8">Die Schalter</h2>
          <KlassikFeld />
          <dl className="mt-4 space-y-2">
            {KLASSIK_TEILE.map(([name, text]) => (
              <div key={name} className="border-b border-line pb-2">
                <dt className="kicker text-akzent">{name}</dt>
                <dd className="mt-0.5 text-[14.5px] leading-snug text-fg">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : (
        <>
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

        </>
      )}

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        Die Namen und Funktionen stammen aus der Anleitung, die vier Einstellungen sind eigene Ausgangspunkte.{" "}
        <Link href="/wissen" className="text-stahl underline-offset-2 hover:underline">
          Zurück zu Wissen
        </Link>
      </p>
    </div>
  )
}
