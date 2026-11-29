"use client"

import { useEffect, useState } from "react"
import { asset } from "@/lib/base-path"
import {
  type Backpatch,
  backpatchBild,
  backpatchWand,
  getragenerBackpatch,
  KUTTE_RUECKEN_BILD,
} from "@/lib/session/backpatches"
import { datum } from "@/lib/session/datum"
import { backpatchWahl, merkeBackpatch } from "@/lib/storage/lokal"

/** Eine Spalte am Handy: in zweien bräche schon „Meisterriffs" um. */
export const BACKPATCH_RASTER = "grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-[9px]"

/** Ein Backpatch mit Bild, Bedingung und Stand. Offen: grau, wie jeder Aufnäher. */
export function BackpatchKachel({
  b,
  getragen = false,
  onTragen,
}: {
  b: Backpatch
  getragen?: boolean
  onTragen?: () => void
}) {
  const inhalt = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- statischer Export, kein Optimizer */}
      <img src={asset(backpatchBild(b.id))} alt="" width={96} height={96} className="pixel mx-auto mb-2 block" />
      <span className="block [overflow-wrap:anywhere]">
        <span className={`display block text-[20px] leading-tight ${b.verdient ? "text-fg" : "text-muted"}`}>
          {b.titel}
        </span>
        <span className={`mt-1 block text-[13px] leading-snug ${b.verdient ? "text-muted" : "text-dim"}`}>
          {b.text}
        </span>
        <span className={`mt-1 block text-[13px] leading-snug ${b.verdient ? "text-muted" : "text-dim"}`}>
          {b.verdient ? `seit ${datum(b.verdient)}` : `${b.stand} von ${b.ziel} ${b.einheit}`}
        </span>
        {getragen && <span className="mt-1 block text-[13px] text-akzent">Wird getragen</span>}
      </span>
    </>
  )
  const klasse = `aufnaeher ${b.verdient ? "verdient" : "offen"} min-w-0 text-center`
  return onTragen ? (
    // A stretched button centres its content; the column keeps every picture at the top.
    <button
      type="button"
      className={`${klasse} flex cursor-pointer flex-col items-stretch`}
      aria-pressed={getragen}
      onClick={onTragen}
    >
      {inhalt}
    </button>
  ) : (
    <div className={klasse}>{inhalt}</div>
  )
}

/**
 * Die Kutte von hinten: oben die Wortmarke, unten der Rang, in der Mitte der
 * getragene Backpatch. Darunter die verdienten und der nächste offene.
 *
 * Verdient wird aus dem Log gerechnet; gespeichert wird nur, welcher getragen
 * wird, und das nur auf diesem Gerät.
 */
export function BackpatchAnsicht({ liste, rang }: { liste: Backpatch[]; rang: string }) {
  const [wahl, setWahl] = useState<string | null>(null)
  useEffect(() => setWahl(backpatchWahl()), [])

  const getragen = getragenerBackpatch(liste, wahl)
  const wand = backpatchWand(liste)
  const tragen = (id: string) => {
    merkeBackpatch(id)
    setWahl(id)
  }

  return (
    <section className="card">
      <div
        className="kutte-ruecken"
        role="img"
        aria-label={`Kutte von hinten, Rang ${rang}${getragen ? `, Backpatch ${getragen.titel}` : ", noch ohne Backpatch"}`}
      >
        {/* 80 × 96, dreifach gezeichnet; der Patch 48 × 48, ebenfalls dreifach. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- statischer Export, kein Optimizer */}
        <img src={asset(KUTTE_RUECKEN_BILD)} alt="" width={240} height={288} className="pixel" />
        <span className="rocker oben display" aria-hidden>
          Riffforge
        </span>
        {getragen ? (
          // eslint-disable-next-line @next/next/no-img-element -- statischer Export, kein Optimizer
          <img src={asset(backpatchBild(getragen.id))} alt="" width={144} height={144} className="pixel patch" />
        ) : (
          <span className="leer" aria-hidden>
            Platz für den ersten Backpatch
          </span>
        )}
        <span className="rocker unten display" aria-hidden>
          {rang}
        </span>
      </div>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">
        Grosse Aufnäher für den Rücken, selten und schwer. Einer wird getragen
        {wand.filter((b) => b.verdient).length > 1 && " — antippen näht ihn auf. Die Wahl gehört diesem Gerät"}.
      </p>
      <div className={`mt-3 ${BACKPATCH_RASTER}`}>
        {wand.map((b) => (
          <BackpatchKachel
            key={b.id}
            b={b}
            getragen={b.id === getragen?.id}
            onTragen={b.verdient ? () => tragen(b.id) : undefined}
          />
        ))}
      </div>
    </section>
  )
}
