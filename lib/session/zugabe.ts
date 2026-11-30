import { offeneAdventRiffe } from "./advent"
import { ALLE_DRILLS_BY_ID } from "./drills"
import { SONG_DRILLS } from "./drills-songs"
import { hash } from "./gurt"
import type { DrillResult, PracticeLog } from "./types"
import type { Song } from "@/lib/theory/song"

/**
 * Die Zugabe: ein Riff nach der Session, einmal, übers Board.
 *
 * Gespielt wird, was Noten hat. Das ist ein Song, wenn die Session einen
 * hatte — der zuletzt geübte —, sonst irgendein Song oder ein Advents-Riff,
 * dessen Türchen schon offen ist, vom Tag gewählt und nicht gewürfelt: wer den
 * Zettel zweimal öffnet, hört dasselbe.
 * Die Drills mit reiner Tabulatur haben keine Noten und können nicht erklingen.
 */

export interface ZugabeRiff {
  /** Kennung für das Riffbuch. */
  id: string
  titel: string
  song: Song
  bpm: number
  herkunft: "session" | "song" | "advent"
}

export function zugabeRiff(ergebnisse: DrillResult[], tag: string, log: PracticeLog): ZugabeRiff {
  const letzter = [...ergebnisse]
    .sort((a, b) => a.at.localeCompare(b.at))
    .reverse()
    .find((r) => ALLE_DRILLS_BY_ID[r.drillId]?.song)
  if (letzter) {
    const drill = ALLE_DRILLS_BY_ID[letzter.drillId]
    return { id: drill.id, titel: drill.title, song: drill.song!, bpm: letzter.bpm, herkunft: "session" }
  }
  const auswahl = [
    ...SONG_DRILLS.map((d) => ({ id: d.id, titel: d.title, song: d.song!, startBpm: d.startBpm, targetBpm: d.targetBpm, herkunft: "song" as const })),
    ...offeneAdventRiffe(log).map((r) => ({ ...r, herkunft: "advent" as const })),
  ]
  const { id, titel, song, startBpm, targetBpm, herkunft } = auswahl[hash(`zugabe-${tag}`) % auswahl.length]
  const mitte = Math.round((startBpm + targetBpm) / 2 / 5) * 5
  return { id, titel, song, bpm: mitte, herkunft }
}
