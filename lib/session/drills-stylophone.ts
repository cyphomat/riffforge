import { midiAt } from "@/lib/theory/fretboard"
import type { Schritt } from "@/lib/theory/tasten"
import { TASTENZAHL } from "@/lib/theory/tasten"
import type { Drill } from "./types"
import { SONG_DRILLS } from "./drills-songs"

/**
 * The Stylophone catalogue, apart from `DRILLS` like the seven-string one: the
 * daily session must never pick an exercise that needs another instrument.
 *
 * Deliberately **not** in `ALLE_DRILLS_BY_ID` either. A block here counts as a
 * day and as minutes, but not towards anything that rewards guitar technique.
 *
 * All patterns are our own. Key 0 is the low C.
 */
const eigene: Drill[] = [
  // ---------------------------------------------------------------- warm-ups
  {
    id: "sty-warmup-leiter",
    title: "Die weißen Tasten",
    kind: "warmup",
    technique: "warmup",
    goal: "Den Stift sauber von Taste zu Taste setzen",
    cues: ["Jedes Mal kurz abheben", "Nur die Spitze, ohne Druck", "Die Tonnamen leise mitsprechen"],
    tasten: [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0, "pause"],
    why: "C-Dur ist die Reihe der weißen Tasten. Zwischen E und F und zwischen H und C liegt keine schwarze: das sind die beiden Halbtonschritte.",
    startBpm: 55,
    targetBpm: 110,
    beatsPerBar: 4,
    subdivision: 1,
  },
  {
    id: "sty-warmup-chromatisch",
    title: "Halbton für Halbton",
    kind: "warmup",
    technique: "warmup",
    goal: "Zwischen oberer und unterer Reihe wechseln, ohne zu rutschen",
    cues: ["Schwarze Tasten genauso fest treffen", "Gleich lange Töne", "Erst sauber, dann schneller"],
    tasten: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0, "pause"],
    why: "Jede Taste zur nächsten ist ein Halbton, egal ob schwarz oder weiß. Zwölf davon sind eine Oktave.",
    startBpm: 50,
    targetBpm: 100,
    beatsPerBar: 4,
    subdivision: 1,
  },
  // -------------------------------------------------------------- techniques
  {
    id: "sty-tech-achtel",
    title: "Achtel und Pausen",
    kind: "technique",
    technique: "alternate-picking",
    goal: "Die Pause genauso genau spielen wie den Ton",
    cues: ["In der Pause den Stift heben", "Der Ton kommt mit dem Klick, nicht danach", "Mit dem Fuß Viertel zählen"],
    tasten: [9, 9, "pause", 9, 12, 12, "pause", 12, 7, 7, "pause", 7, 9, "pause", "pause", "pause"],
    why: "Auf dem Stylophone ist die Pause der abgehobene Stift. Ohne Attack und Delay hört man jede Ungenauigkeit.",
    startBpm: 60,
    targetBpm: 120,
    beatsPerBar: 4,
    subdivision: 2,
  },
  {
    id: "sty-tech-terzen",
    title: "Terzen",
    kind: "technique",
    technique: "alternate-picking",
    goal: "Eine Taste überspringen, ohne hinzusehen",
    cues: ["Der Weg ist immer gleich weit", "Auf die nächste Taste schauen, nicht auf den Stift"],
    tasten: [0, 4, 2, 5, 4, 7, 5, 9, 7, 11, 9, 12, 11, 14, 12, "pause"],
    why: "Eine Terz überspringt einen Ton der Leiter. Groß sind es vier Halbtöne (C–E), klein drei (D–F).",
    startBpm: 50,
    targetBpm: 100,
    beatsPerBar: 4,
    subdivision: 1,
  },
  {
    id: "sty-tech-oktaven",
    title: "Oktavsprünge",
    kind: "technique",
    technique: "alternate-picking",
    goal: "Zwölf Halbtöne weit springen und treffen",
    cues: ["Kleine Bewegung aus dem Handgelenk", "Erst treffen, dann schneller"],
    tasten: [0, 12, 2, 14, 4, 16, 5, 17, 7, 19, 5, 17, 4, 16, 0, 12],
    why: "Eine Oktave ist derselbe Ton mit doppelter Frequenz. Deshalb heißt die Taste zwölf weiter wieder C.",
    startBpm: 50,
    targetBpm: 100,
    beatsPerBar: 4,
    subdivision: 1,
  },
  {
    id: "sty-tech-vibrato",
    title: "Halten mit Vibrato",
    kind: "technique",
    technique: "legato",
    goal: "Einen Ton vier Schläge halten und ihn mit dem Streifen beleben",
    cues: [
      "Strip hinten auf LFO",
      "Stift liegen lassen, der Finger geht von der Mitte nach rechts",
      "Vibrato erst ab dem zweiten Schlag",
    ],
    tasten: [9, 9, 9, 9, 12, 12, 12, 12, 7, 7, 7, 7, 9, 9, 9, 9],
    why: "Vibrato ist eine schnelle kleine Schwankung der Tonhöhe. Gleiche Zahlen hintereinander heißen hier: liegen lassen.",
    startBpm: 60,
    targetBpm: 90,
    beatsPerBar: 4,
    subdivision: 1,
  },
  // ------------------------------------------------------------------- riffs
  {
    id: "sty-riff-pentatonik",
    title: "Moll-Pentatonik",
    kind: "riff",
    technique: "pentatonic",
    goal: "Die fünf Töne ab A auf und ab",
    cues: ["Fünf Töne, keine anderen", "Den Grundton A betonen"],
    tasten: [9, 12, 14, 16, 19, 21, 19, 16, 14, 12, 9, "pause", 9, 12, 9, "pause"],
    why: "A-Moll-Pentatonik ist A, C, D, E, G: dieselben Töne wie in der ersten Lage auf der Gitarre.",
    startBpm: 55,
    targetBpm: 110,
    beatsPerBar: 4,
    subdivision: 1,
  },
  {
    id: "sty-riff-bassmarsch",
    title: "Bassmarsch",
    kind: "riff",
    technique: "pentatonic",
    goal: "Ein Riff in Achteln durchziehen",
    cues: ["-1 darf an sein", "Gleich kurz antippen", "Die Pause ist Teil des Riffs"],
    tasten: [4, 4, 16, 4, 4, 14, 4, "pause", 4, 4, 12, 4, 11, 12, 14, "pause"],
    why: "Der tiefe Ton wiederholt sich und hält den Puls, die hohen Töne sind die Melodie darüber.",
    startBpm: 60,
    targetBpm: 130,
    beatsPerBar: 4,
    subdivision: 2,
  },
]

/** C3 in midi numbers: the lowest key, taking the songs as written for guitar. */
const TIEFSTE = 48

/** The songs, with their keys instead of a tablature. */
const songs: Drill[] = SONG_DRILLS.map(({ tab: _tab, ...drill }) => {
  const roh = drill.song!.noten.map((note) => midiAt(note.griff) - TIEFSTE)
  let versatz = 0
  while (Math.min(...roh) + versatz < 0) versatz += 12
  while (Math.max(...roh) + versatz >= TASTENZAHL) versatz -= 12
  const tasten: Schritt[] = roh.map((taste) => taste + versatz)
  return { ...drill, id: `sty-${drill.id}`, tasten }
})

export const STYLOPHONE_DRILLS: Drill[] = [...eigene, ...songs]
