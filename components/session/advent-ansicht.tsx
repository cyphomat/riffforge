"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { NotenMitTab } from "@/components/session/noten-view"
import { Plektrum } from "@/components/session/plektrum"
import { SongBedienung } from "@/components/session/song-bedienung"
import { useAudioEngine } from "@/hooks/use-audio-engine"
import { asset } from "@/lib/base-path"
import {
  SONG_TEILE,
  SONG_TITEL,
  adventJahr,
  adventSong,
  adventStand,
  naechsteSession,
  type AdventStand,
} from "@/lib/session/advent"
import { TUERCHEN, TUERCHEN_ANZAHL, type AdventRiff, type Tuerchen } from "@/lib/session/advent-daten"
import { isoLokal } from "@/lib/session/anlaesse"
import { aufnaeherBild } from "@/lib/session/merch"
import { loadLog } from "@/lib/storage/practice-log"

/** Ein Mini-Riff: Noten und Tabulatur, Anhören mit Klick. Der AudioContext entsteht erst aus dem Tippen. */
function RiffTuerchen({ riff }: { riff: AdventRiff }) {
  const engine = useAudioEngine()
  const [bpm, setBpm] = useState(riff.startBpm)
  const [klingend, setKlingend] = useState<number[]>([])
  return (
    <div className="mt-3 space-y-3">
      <p className="text-[13.5px] leading-snug text-muted">{riff.hinweis}</p>
      <NotenMitTab song={riff.song} mitNamen klingend={klingend} />
      <SongBedienung key={riff.id} song={riff.song} bpm={bpm} onBpm={setBpm} engine={engine} onKlingend={setKlingend} riffId={riff.id} />
      <p className="font-mono text-[13px] uppercase tracking-[0.08em] text-dim">
        Start {riff.startBpm} BPM · Ziel {riff.targetBpm} BPM
      </p>
    </div>
  )
}

/** Der Song aus den bisher offenen Riffen. Die Noten sind lang und deshalb eingeklappt. */
function DerSong({ offen }: { offen: number }) {
  const engine = useAudioEngine()
  const [bpm, setBpm] = useState(56)
  const [klingend, setKlingend] = useState<number[]>([])
  const stand = useMemo(() => adventSong(offen), [offen])
  const fehlt = SONG_TEILE.length - (stand?.teile ?? 0)
  return (
    <section className="card mt-5" aria-label="Der Advents-Song">
      <span className="kicker text-dim">
        Der Song · {stand?.teile ?? 0} von {SONG_TEILE.length} Teilen
      </span>
      <p className="display mt-2 text-[30px] leading-none text-fg">{SONG_TITEL}</p>
      <p className="mt-2 text-[13.5px] leading-snug text-muted">
        {!stand
          ? "Jedes Riff-Türchen liefert einen Teil. Das erste steckt hinter Türchen 3."
          : fehlt > 0
            ? `Spiel, was schon da ist. Noch ${fehlt} ${fehlt === 1 ? "Teil fehlt" : "Teile fehlen"}.`
            : "Komplett. Sechzehn Takte Lärm, alle von dir freigespielt. Frohes Fest."}
      </p>
      {stand && (
        <div className="mt-3 space-y-3">
          <SongBedienung key={stand.teile} song={stand.song} bpm={bpm} onBpm={setBpm} engine={engine} onKlingend={setKlingend} />
          <details>
            <summary className="cursor-pointer text-[13.5px] text-muted">Noten und Tabulatur</summary>
            <div className="mt-3">
              <NotenMitTab song={stand.song} klingend={klingend} />
            </div>
          </details>
        </div>
      )}
    </section>
  )
}

function Inhalt({ t }: { t: Tuerchen }) {
  switch (t.art) {
    case "tipp":
      return (
        <div className="mt-3">
          <p className="display text-[20px] leading-none text-fg">{t.tipp.titel}</p>
          <p className="mt-2 text-[14px] leading-snug text-fg">{t.tipp.text}</p>
          <p className="mt-3 text-[13.5px] leading-snug text-muted">{t.tipp.warum}</p>
        </div>
      )
    case "plektrum":
      return (
        <div className="mt-3 flex items-center gap-4">
          <Plektrum aussehen={{ farbe: t.plektrum.farbe, form: t.plektrum.form, material: t.plektrum.material }} stufe="g" an groesse={72} />
          <div>
            <p className="display text-[20px] leading-none text-fg">{t.plektrum.name}</p>
            <p className="mt-2 text-[13.5px] leading-snug text-muted">{t.plektrum.text}</p>
          </div>
        </div>
      )
    case "riff":
      return (
        <div className="mt-3">
          <p className="display text-[20px] leading-none text-fg">{t.riff.titel}</p>
          <p className="mt-1 text-[13px] text-dim">
            Teil {SONG_TEILE.indexOf(t.riff) + 1} von {SONG_TEILE.length} aus „{SONG_TITEL}“
          </p>
          <RiffTuerchen key={t.riff.id} riff={t.riff} />
        </div>
      )
    case "aufnaeher":
      return (
        <div className="mt-3 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- statischer Export, kein Optimizer */}
          <img src={asset(aufnaeherBild("advent"))} alt="" width={72} height={72} className="pixel flex-none" />
          <div>
            <p className="display text-[20px] leading-none text-fg">{t.titel}</p>
            <p className="mt-2 text-[13.5px] leading-snug text-muted">{t.text}</p>
            <Link href="/merch" className="btn btn-ghost btn-small mt-3">
              Zur Kutte ›
            </Link>
          </div>
        </div>
      )
  }
}

const ART: Record<Tuerchen["art"], string> = { tipp: "Tipp", plektrum: "Plektrum", riff: "Riff", aufnaeher: "Aufnäher" }

/** Wie beim echten Kalender liegen die Nummern durcheinander, aber jedes Jahr gleich. */
const WAND = [17, 3, 22, 9, 14, 1, 6, 24, 11, 19, 4, 15, 21, 8, 2, 13, 23, 10, 12, 5, 18, 7, 20, 16]

/** 7 × 7 Pixel je Inhalt, gezeichnet in der Textfarbe. */
const ZEICHEN: Record<Tuerchen["art"], string[]> = {
  tipp: ["#######", "#.....#", "#.###.#", "#.....#", "#.##..#", "#.....#", "#######"],
  plektrum: [".#####.", "#######", "#######", ".#####.", ".#####.", "..###..", "...#..."],
  riff: ["...####", "...#..#", "...#..#", "...#..#", ".###.##", "####.##", ".##...."],
  aufnaeher: ["...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", ".#...#."],
}

function Zeichen({ art }: { art: Tuerchen["art"] }) {
  return (
    <svg viewBox="0 0 7 7" width={21} height={21} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      {ZEICHEN[art].flatMap((zeile, y) => [...zeile].map((p, x) => (p === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
    </svg>
  )
}

/**
 * Die 24 Türchen. Wie viele offen sind, rechnet `lib/session/advent.ts`; nichts wird gespeichert. Außerhalb des
 * Dezembers steht der letzte Advent, wie er ausging.
 */
export function AdventAnsicht() {
  const [stand, setStand] = useState<AdventStand | null>(null)
  const [imDezember, setImDezember] = useState(false)
  const [heuteNr, setHeuteNr] = useState<number | null>(null)
  const [naechste, setNaechste] = useState<ReturnType<typeof naechsteSession>>(null)
  const [gewaehlt, setGewaehlt] = useState<number | null>(null)

  useEffect(() => {
    const heute = isoLokal()
    const aktuell = adventJahr(heute)
    const jahr = aktuell ?? Number(heute.slice(0, 4)) - 1
    const log = loadLog()
    const s = adventStand(log, jahr)
    setHeuteNr(aktuell === null ? null : Number(heute.slice(8)))
    setNaechste(naechsteSession(log, heute))
    setImDezember(aktuell !== null)
    setStand(s)
    setGewaehlt(s.letztes?.nr ?? null)
  }, [])

  if (!stand) return null
  const t = gewaehlt === null ? null : TUERCHEN.find((x) => x.nr === gewaehlt && x.nr <= stand.offen)

  return (
    <div className="huelle pt-6">
      <h1 className="display text-[30px] leading-none text-fg">Advent</h1>
      <p className="mt-3 text-[14px] leading-snug text-muted">
        {imDezember && stand.offen === 0
          ? `Noch sind alle ${TUERCHEN_ANZAHL} Türchen zu. Eine Session öffnet bis zu drei, nie über das heutige Datum hinaus.`
          : imDezember
            ? `${stand.offen} von ${TUERCHEN_ANZAHL} Türchen offen. Ein Übungstag öffnet bis zu drei, nie über das heutige Datum hinaus.`
            : stand.offen > 0
              ? `So ging der Advent ${stand.jahr} aus: ${stand.offen} von ${TUERCHEN_ANZAHL} Türchen. Der nächste beginnt am 1. Dezember.`
              : "Der Advent beginnt am 1. Dezember. Dann öffnet jeder Übungstag bis zu drei Türchen."}
      </p>

      {naechste && (
        <p className="mt-3 text-[14px] text-akzent">
          {naechste.wann === "heute" ? "Deine Session heute" : "Morgen"} knackt {naechste.anzahl} Türchen.
        </p>
      )}

      <ol className="case-wand mt-5 grid grid-cols-4 gap-[10px]" aria-label="Türchen">
        {WAND.map((nr) => {
          const x = TUERCHEN[nr - 1]
          const offen = x.nr <= stand.offen
          return (
            <li key={x.nr}>
              <button
                type="button"
                disabled={!offen}
                aria-pressed={gewaehlt === x.nr}
                aria-current={heuteNr === x.nr ? "date" : undefined}
                aria-label={offen ? `Türchen ${x.nr}: ${ART[x.art]}` : `Türchen ${x.nr}, noch zu`}
                onClick={() => setGewaehlt(x.nr)}
                className="case"
              >
                <span className="display text-[20px] leading-none">{x.nr}</span>
                {offen ? <Zeichen art={x.art} /> : <span className="case-schloss" aria-hidden="true" />}
              </button>
            </li>
          )
        })}
      </ol>

      {t && (
        <section className="card mt-5" aria-label={`Türchen ${t.nr}`}>
          <span className="kicker text-dim">
            Türchen {t.nr} · {ART[t.art]}
          </span>
          <Inhalt t={t} />
        </section>
      )}

      <DerSong offen={stand.offen} />

      <Link href="/" className="btn btn-ghost mt-6 w-full">
        Zurück zu Heute
      </Link>
    </div>
  )
}
