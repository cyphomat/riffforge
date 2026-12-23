"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MdArrowBack, MdMusicNote } from "react-icons/md"
import { BlockRunner, type BlockOutcome } from "@/components/session/block-runner"
import { useScrollTopOn } from "@/hooks/use-scroll-top"
import { SessionSummary } from "@/components/session/session-summary"
import { KlassikFeld, StylophoneFeld, StylophoneWahl } from "@/components/theory/stylophone-panel"
import { buildStylophoneSession, naechsterStylophoneBlock } from "@/lib/session/stylophone"
import { UEBEN } from "@/lib/theory/stylophone"
import type { Geraet } from "@/lib/theory/tasten"
import { stylophoneGeraet } from "@/lib/storage/lokal"
import { appendResults, loadLog } from "@/lib/storage/practice-log"
import { loadProfile } from "@/lib/storage/profile"
import { EMPTY_LOG, type DrillResult, type PracticeLog, type SessionBlock } from "@/lib/session/types"

/**
 * The Stylophone mode. Like the seven-string one it builds its plan only on
 * start, because it depends on the log in localStorage and on chance.
 */
export function StylophoneRunner() {
  const [blocks, setBlocks] = useState<SessionBlock[] | null>(null)
  const [startLog, setStartLog] = useState<PracticeLog>(EMPTY_LOG)
  const [log, setLog] = useState<PracticeLog>(EMPTY_LOG)
  const [current, setCurrent] = useState(0)
  const [results, setResults] = useState<DrillResult[]>([])
  const [geraet, setGeraet] = useState<Geraet | null>(null)
  useEffect(() => setGeraet(stylophoneGeraet()), [])
  useScrollTopOn(`${blocks === null}|${current}`)

  const starten = () => {
    if (!geraet) return
    const gelesen = loadLog()
    setStartLog(gelesen)
    setLog(gelesen)
    setBlocks(buildStylophoneSession(gelesen, geraet, { profile: loadProfile() }).blocks)
    setCurrent(0)
    setResults([])
  }

  const fertig = (outcome: BlockOutcome) => {
    const block = blocks?.[current]
    if (!block) return
    if (outcome.rating === null) {
      setCurrent((index) => index + 1)
      return
    }
    const result: DrillResult = {
      drillId: block.drill.id,
      technique: block.drill.technique,
      bpm: outcome.bpm,
      rating: outcome.rating,
      seconds: outcome.seconds,
      at: new Date().toISOString(),
      timing: outcome.timing,
    }
    setLog(appendResults([result]))
    setResults((bisher) => [...bisher, result])
    setCurrent((index) => index + 1)
  }

  const verlaengern = () => {
    if (!blocks || !geraet) return
    setBlocks([...blocks, naechsterStylophoneBlock(log, blocks.map((block) => block.drill.id), geraet)])
  }

  if (blocks === null) {
    return (
      <div className="huelle">
        <header className="mt-6">
          <span className="kicker">Bonus</span>
          <h1 className="display mt-1 text-[30px] text-fg sm:text-[40px]">Stylophone-Session</h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
            Acht Minuten ohne Gitarre: Aufwärmen, Technik, Riff, mit Metronom wie sonst auch. Zählt als
            Übungstag, aber nicht für die Gitarren-Aufnäher.
          </p>
        </header>

        <div className="mt-6">
          <StylophoneWahl geraet={geraet} onWahl={setGeraet} />
        </div>

        {geraet && (
          <section className="mt-6">
            <h2 className="rule mb-3">So einstellen</h2>
            {geraet === "klassik" ? <KlassikFeld /> : <StylophoneFeld einstellung={UEBEN} />}
          </section>
        )}

        <button onClick={starten} disabled={!geraet} className="btn mt-7 w-full py-5 text-[15px]">
          <MdMusicNote className="h-[18px] w-[18px]" />{" "}
          {geraet ? "Session starten · 8 Min" : "Erst Gerät wählen"}
        </button>
        <Link href="/" className="btn btn-ghost btn-small mt-[9px] w-full py-3">
          <MdArrowBack className="h-[16px] w-[16px]" /> Zurück
        </Link>
      </div>
    )
  }

  const block = blocks[current]

  if (!block) {
    return (
      <SessionSummary
        results={results}
        previousLog={startLog}
        log={log}
        onExtend={verlaengern}
      />
    )
  }

  return (
    <div className="huelle-breit">
      <div className="bar mt-6 h-[3px]">
        <i
          className="transition-[width] duration-500"
          style={{ width: `${(current / blocks.length) * 100}%` }}
        />
      </div>
      <div className="mt-5" />
      <BlockRunner
        key={`${block.drill.id}-${current}`}
        block={block}
        index={current}
        total={blocks.length}
        onComplete={fertig}
      />
    </div>
  )
}
