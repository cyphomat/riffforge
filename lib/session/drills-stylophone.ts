import { midiAt } from "@/lib/theory/fretboard"
import type { Schritt } from "@/lib/theory/tasten"
import { TASTENZAHL, aufTastatur, type Geraet } from "@/lib/theory/tasten"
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
  // ------------------------------------------------------------------ wild ones
  {
    id: "sty-warmup-sirene",
    title: "Fliegeralarm",
    kind: "warmup",
    technique: "warmup",
    goal: "Einmal die ganze Tastatur hoch und wieder runter",
    cues: ["Nicht hinschauen ab der Mitte", "Oben nicht bremsen", "Zum Schluss Luft holen"],
    tasten: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2],
    why: "Immer zwei Tasten weiter sind Ganztöne. Die Ganztonleiter hat keinen Grundton, deshalb klingt sie, als würde gleich etwas passieren.",
    startBpm: 60,
    targetBpm: 130,
    beatsPerBar: 4,
    subdivision: 2,
    klang: "lead",
  },
  {
    id: "sty-tech-galopp",
    title: "Zombiegalopp",
    kind: "technique",
    technique: "alternate-picking",
    goal: "Kurz-kurz-lang, bis der Stift raucht",
    cues: ["Die Pause ist der Hufschlag dazwischen", "Aus dem Handgelenk", "Lieber langsam und fies als schnell und matschig"],
    tasten: [0, "pause", 0, 0, 0, "pause", 0, 0, 3, "pause", 3, 3, 5, "pause", 6, 5],
    why: "Der Galopp ist das älteste Metal-Pferd. Am Ende steht kurz die verminderte Quinte, sechs Tasten über dem C.",
    startBpm: 60,
    targetBpm: 140,
    beatsPerBar: 4,
    subdivision: 2,
    klang: "bass",
  },
  {
    id: "sty-tech-frosch",
    title: "Frosch auf Espresso",
    kind: "technique",
    technique: "alternate-picking",
    goal: "Große Sprünge, ohne danebenzuhüpfen",
    cues: ["Den Blick aufs Ziel", "Flach springen, nicht hoch", "Erst treffen, dann grinsen"],
    tasten: [0, 19, 2, 21, 4, 23, 5, 24, 7, 16, 5, 14, 4, 12, 0, "pause"],
    why: "Von C zum G in der oberen Oktave sind es 19 Halbtöne: eine Oktave plus eine Quinte.",
    startBpm: 45,
    targetBpm: 100,
    beatsPerBar: 4,
    subdivision: 1,
    klang: "lead",
  },
  {
    id: "sty-tech-stolper",
    title: "Die Treppe mit der fehlenden Stufe",
    kind: "technique",
    technique: "alternate-picking",
    goal: "Drei-drei-zwei: Akzente, die gegen den Takt laufen",
    cues: ["Die erste Taste jeder Gruppe betonen", "Laut zählen: eins-zwei-drei, eins-zwei-drei, eins-zwei", "Der Fuß bleibt stur auf den Vierteln"],
    tasten: [12, 7, 3, 12, 7, 3, 13, 12, 12, 7, 3, 12, 7, 3, 6, 7],
    why: "Acht Achtel, geteilt in 3+3+2. So klingt ein Takt, als würde er stolpern, obwohl er genau aufgeht.",
    startBpm: 60,
    targetBpm: 140,
    beatsPerBar: 4,
    subdivision: 2,
    klang: "ueben",
  },
  {
    id: "sty-riff-geisterbahn",
    title: "Geisterbahn",
    kind: "riff",
    technique: "pentatonic",
    goal: "Tritonus mit Echo, langsam und unheimlich",
    cues: ["Antippen und das Echo arbeiten lassen", "Den Stift sofort wieder heben", "Mit dem Streifen das Ende verwackeln"],
    tasten: [0, "pause", "pause", "pause", 6, "pause", "pause", "pause", 12, "pause", 11, "pause", 6, "pause", "pause", "pause"],
    why: "C und F# liegen genau eine halbe Oktave auseinander. Diesen Tritonus nannte man den Teufel in der Musik.",
    startBpm: 50,
    targetBpm: 90,
    beatsPerBar: 4,
    subdivision: 1,
    klang: "weltraum",
  },
  {
    id: "sty-riff-kellerdrache",
    title: "Kellerdrache",
    kind: "riff",
    technique: "pentatonic",
    goal: "Halbtöne ganz unten, so tief es geht",
    cues: ["-1 an, wenn es wackeln soll auch -2", "Jeder Ton kurz und böse", "Die Pausen aushalten"],
    tasten: [4, 4, "pause", 5, 4, 4, "pause", 7, 4, 4, "pause", 5, 4, 3, 2, "pause"],
    why: "E und F liegen nur einen Halbton auseinander. Dieses Schleifen ist der phrygische Klang, der halbe Thrash Metal lebt davon.",
    startBpm: 65,
    targetBpm: 150,
    beatsPerBar: 4,
    subdivision: 2,
    klang: "bass",
  },
  {
    id: "sty-riff-raumschiff",
    title: "Alarm im Raumschiff",
    kind: "riff",
    technique: "pentatonic",
    goal: "Zwei Töne hämmern, dann die Flucht nach oben",
    cues: ["Mit dem Finger Wah auf dem Streifen", "Die Wechsel sauber trennen", "Oben nicht langsamer werden"],
    tasten: [9, 15, 9, 15, 9, 15, 9, 15, 10, 16, 10, 16, 12, 18, 21, 24],
    why: "Wieder der Tritonus, diesmal als Sirene: A und D# im Wechsel, dann alles einen Halbton höher.",
    startBpm: 60,
    targetBpm: 130,
    beatsPerBar: 4,
    subdivision: 2,
    klang: "lead",
  },
  {
    id: "sty-riff-endboss",
    title: "Endboss",
    kind: "riff",
    technique: "pentatonic",
    goal: "32 Schritte am Stück, über beide Oktaven",
    cues: ["In vier Häppchen lernen", "Nach einem Fehler weiterspielen, nicht neu anfangen", "Die letzte Taste darf triumphieren"],
    tasten: [9, 9, 21, 9, 9, 19, 9, 9, 16, 9, 9, 15, 16, 19, 21, "pause", 5, 5, 17, 5, 7, 7, 19, 7, 8, 11, 14, 17, 20, 23, 21, "pause"],
    why: "Am Ende steigt ein verminderter Akkord in kleinen Terzen nach oben: immer drei Tasten weiter.",
    startBpm: 55,
    targetBpm: 120,
    beatsPerBar: 4,
    subdivision: 2,
    klang: "lead",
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

/** The pocket original has no expression strip, only a vibrato switch. */
const KLASSIK: Record<string, Partial<Drill>> = {
  "sty-tech-vibrato": {
    goal: "Einen Ton vier Schläge halten und sauber liegen lassen",
    cues: ["Vibratoschalter an", "Stift ruhig liegen lassen, ohne zu rutschen", "Erst am Ende abheben"],
    vibrato: true,
  },
  "sty-riff-geisterbahn": {
    goal: "Tritonus mit Wackeln, langsam und unheimlich",
    cues: ["Vibratoschalter an", "Den Stift sofort wieder heben", "Die Pausen aushalten"],
  },
  "sty-riff-kellerdrache": { cues: ["Oktavschalter auf 1", "Jeder Ton kurz und böse", "Die Pausen aushalten"] },
  "sty-riff-bassmarsch": { cues: ["Oktavschalter auf 1", "Gleich kurz antippen", "Die Pause ist Teil des Riffs"] },
  "sty-riff-raumschiff": { cues: ["Die Wechsel sauber trennen", "Oben nicht langsamer werden"] },
}

/** The catalogue as playable on one device: moved by octaves, or left out. */
export function drillsFuer(geraet: Geraet): Drill[] {
  return STYLOPHONE_DRILLS.flatMap((drill) => {
    const tasten = aufTastatur(drill.tasten!, geraet)
    if (!tasten) return []
    return [{ ...drill, tasten, geraet, ...(geraet === "klassik" ? KLASSIK[drill.id] : {}) }]
  })
}
