import { z } from "zod"

/**
 * Stil-Sounds: wohin man die Regler aus `soundcheck.ts` für eine Spielart
 * zuerst dreht. Stile statt Songs, weil Originaleinstellungen nicht belegbar sind.
 *
 * Fünf grobe Stellungen statt Zahlen. Startpunkte, das Ohr entscheidet.
 */

export const STELLUNGEN = ["fast zu", "wenig", "Mitte", "viel", "voll"] as const

export const stilSchema = z.object({
  id: z.string().regex(/^st-[a-z-]+$/),
  name: z.string().min(1),
  charakter: z.string().min(1),
  /** Regler-Id aus `soundcheck.ts` → Index in `STELLUNGEN`, in Signalfolge. */
  regler: z.record(z.string(), z.number().int().min(0).max(STELLUNGEN.length - 1)),
  hoertest: z.string().min(1),
})

export type Stil = z.infer<typeof stilSchema>

export const STILE: Stil[] = [
  {
    id: "st-heavy",
    name: "Heavy, klassisch",
    charakter: "Weniger Zerre, als man denkt: man hört jede Saite im Akkord.",
    regler: {
      "rg-od-drive": 0,
      "rg-od-tone": 2,
      "rg-od-level": 3,
      "rg-gain": 2,
      "rg-bass": 2,
      "rg-mitten": 3,
      "rg-hoehen": 3,
      "rg-presence": 2,
      "rg-reverb-decay": 1,
      "rg-reverb-mix": 1,
    },
    hoertest: "Powerchord anschlagen und stehen lassen. Singt er, ohne zu matschen?",
  },
  {
    id: "st-thrash",
    name: "Thrash",
    charakter: "Trocken und bissig, der Anschlag führt.",
    regler: {
      "rg-od-drive": 0,
      "rg-od-tone": 2,
      "rg-od-level": 4,
      "rg-gain": 3,
      "rg-bass": 1,
      "rg-mitten": 2,
      "rg-hoehen": 3,
      "rg-presence": 2,
      "rg-threshold": 1,
      "rg-release": 1,
    },
    hoertest: "Galopp auf der tiefen Saite mit harten Stopps. Sind die Pausen still?",
  },
  {
    id: "st-schweden",
    name: "Schweden-Death",
    charakter: "Die Kettensäge: ein HM-2 in einen cleanen Amp. Hat dein Pedal Klangregler, dreh sie weit auf.",
    regler: {
      "rg-ds-dist": 4,
      "rg-ds-level": 2,
      "rg-gain": 0,
      "rg-bass": 2,
      "rg-mitten": 2,
      "rg-hoehen": 2,
      "rg-threshold": 2,
    },
    hoertest: "Tremolo auf zwei tiefen Saiten. Sägt es, und erkennst du noch den Tonwechsel?",
  },
  {
    id: "st-black",
    name: "Black Metal",
    charakter: "Kalt, hell und in einem großen Raum.",
    regler: {
      "rg-gain": 3,
      "rg-bass": 1,
      "rg-mitten": 2,
      "rg-hoehen": 3,
      "rg-presence": 3,
      "rg-reverb-decay": 3,
      "rg-reverb-mix": 2,
    },
    hoertest: "Offene Akkorde im Tremolo. Bleibt die Melodie im Hall hörbar?",
  },
  {
    id: "st-doom",
    name: "Doom",
    charakter: "Dick und langsam, jeder Ton darf stehen.",
    regler: {
      "rg-gain": 3,
      "rg-bass": 3,
      "rg-mitten": 3,
      "rg-hoehen": 1,
      "rg-presence": 1,
      "rg-resonance": 3,
    },
    hoertest: "Ein Akkord, vier langsame Schläge lang. Trägt er, ohne im Wummern zu ersaufen?",
  },
  {
    id: "st-modern",
    name: "Modern / Djent",
    charakter: "Straff und abgehackt: der Booster räumt unten auf, das Gate die Pausen.",
    regler: {
      "rg-od-drive": 0,
      "rg-od-tone": 3,
      "rg-od-level": 4,
      "rg-gain": 2,
      "rg-bass": 1,
      "rg-mitten": 3,
      "rg-hoehen": 3,
      "rg-presence": 2,
      "rg-threshold": 3,
      "rg-release": 1,
    },
    hoertest: "Stakkato mit Pausen auf der tiefsten Saite. Klingt jeder Stopp wie abgeschnitten?",
  },
]
