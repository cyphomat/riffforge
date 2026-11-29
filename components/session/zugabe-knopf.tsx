"use client"

import { useEffect, useState } from "react"
import { MdPlayArrow, MdStop } from "react-icons/md"
import { useAudioEngine } from "@/hooks/use-audio-engine"
import { SongPlayer } from "@/lib/audio/song-player"
import { zugabeRiff } from "@/lib/session/zugabe"
import { merkeRiffGehoert } from "@/lib/storage/lokal"
import { aktiveBand, aktivesBoard } from "@/lib/storage/board"
import type { DrillResult, PracticeLog } from "@/lib/session/types"

/**
 * Die Zugabe auf dem Abschluss-Zettel: ein Riff, einmal, übers Board, ohne
 * Klick. Nur Ton, nur auf Tippen — der AudioContext entsteht erst dort.
 */
export function ZugabeKnopf({ results, tag, log }: { results: DrillResult[]; tag: string; log: PracticeLog }) {
  const engine = useAudioEngine()
  const riff = zugabeRiff(results, tag, log)
  const [spielt, setSpielt] = useState(false)
  const [player] = useState(
    () => new SongPlayer(engine, {
        schleife: false,
        klick: false,
        onGehoert: () => merkeRiffGehoert(riff.id),
        onEnde: () => setSpielt(false),
      }),
  )
  useEffect(() => () => player.dispose(), [player])

  const umschalten = async () => {
    if (spielt) {
      player.stop()
      setSpielt(false)
      return
    }
    player.setBpm(riff.bpm)
    player.setBoard(aktivesBoard())
    player.setBand(aktiveBand())
    setSpielt(true)
    await player.start(riff.song)
  }

  return (
    <div className="mt-6 flex items-center gap-3">
      <button type="button" className="btn btn-ghost btn-small" onClick={umschalten} aria-pressed={spielt}>
        {spielt ? <MdStop className="h-[18px] w-[18px]" /> : <MdPlayArrow className="h-[18px] w-[18px]" />} Zugabe
      </button>
      <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted">
        {riff.titel} · {riff.bpm} BPM, übers Board
      </p>
    </div>
  )
}
