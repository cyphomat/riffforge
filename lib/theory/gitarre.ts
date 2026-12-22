import { z } from "zod"

/**
 * Die Gitarre selbst: was Regler, Schalter, Boost und Killswitch tun und wann
 * man sie braucht. Ohr-Regeln wie im Soundcheck, keine Zahlen: jede Gitarre
 * ist anders verdrahtet. Allgemein gehalten, nicht jede hat jedes Teil.
 */

export const steuerungSchema = z.object({
  id: z.string().regex(/^gs-[a-z-]+$/),
  name: z.string().min(1),
  /** Wie man es findet. */
  finden: z.string().min(1),
  tut: z.string().min(1),
  wann: z.string().min(1),
  /** Etwas, das man spielt, um es selbst zu hören. */
  hoertest: z.string().min(1),
})

export type Steuerung = z.infer<typeof steuerungSchema>

export const STEUERUNG: Steuerung[] = [
  {
    id: "gs-volume",
    name: "Volume",
    finden: "Meist der Regler am nächsten zur Brücke, fast jede Gitarre hat ihn.",
    tut: "Regelt die Lautstärke. Bei vollem Amp-Gain macht Zurückdrehen den Klang außerdem klarer und weniger zerrig.",
    wann: "Voll auf für Riffs. Ein Stück zurück, wenn es für Akkorde zu zerrig wird: so bekommst du einen cleaneren Klang, ohne am Amp zu drehen.",
    hoertest: "Amp mit viel Gain, Powerchord anschlagen und Volume von 10 langsam zurückdrehen. Wird es klarer, bevor es nur leiser wird?",
  },
  {
    id: "gs-tone",
    name: "Tone",
    finden: "Der Regler neben dem Volume. Manche Gitarren haben je Tonabnehmer einen.",
    tut: "Nimmt Höhen weg. Ganz offen ist die Gitarre am hellsten, je weiter du zudrehst, desto dunkler und weicher klingt sie.",
    wann: "Offen für Riffs, damit die Anschläge Kanten behalten. Ein Stück zu für Soli, wenn sie zu spitz klingen, oder wenn der Hals-Tonabnehmer matscht.",
    hoertest: "Eine Melodie auf den hohen Saiten spielen und Tone langsam zudrehen. Wo wird es weich, ohne dumpf zu werden?",
  },
  {
    id: "gs-pickup",
    name: "Pickup-Schalter",
    finden: "Der Hebel oder Schalter am Korpus. Er wählt, welcher Tonabnehmer hörbar ist.",
    tut: "Hals: rund, warm, weich. Steg: straff, hell, bissig. Mitte (nur bei drei Stellungen): von beiden etwas, oft offener und etwas dünner.",
    wann: "Steg für Riffs und Palm Mutes, weil er straff bleibt. Hals für Soli und ruhige Teile, weil er singt. Mitte, wenn dir beide für sich nicht passen.",
    hoertest: "Dasselbe Riff und danach dasselbe Solo in jeder Stellung spielen. Bei welchem Ton setzt du dich hin und denkst: das ist es?",
  },
  {
    id: "gs-boost",
    name: "Boost",
    finden: "Ein Schalter oder Zugregler, meist an Gitarren mit aktiven Tonabnehmern. Nicht jede Gitarre hat ihn.",
    tut: "Schiebt mehr Pegel in den Amp, wie ein Booster-Pedal. Der Amp zerrt dadurch stärker und das Signal wirkt gestraffter, mit mehr Sustain.",
    wann: "Für Soli, die vor der Band stehen sollen, und für Stellen, die mehr Druck und Sustain brauchen. Nicht als Dauerzustand: ein Riff verliert Kontur, wenn alles übersteuert.",
    hoertest: "Eine lange gehaltene Note einmal ohne, einmal mit Boost. Klingt sie länger und dichter, ohne dass es matscht?",
  },
  {
    id: "gs-killswitch",
    name: "Killswitch",
    finden: "Ein Taster, oft ein kleiner Schalter in der Nähe des Steg-Tonabnehmers. Er rastet nicht ein, solange du ihn drückst, ist das Signal weg.",
    tut: "Schneidet den Ton hart ab, solange er gedrückt ist. Im Rhythmus getippt entsteht ein Stottern wie bei einem schnellen Ein-und-Aus.",
    wann: "Für Stutter-Effekte in Breakdowns und Übergängen, im Takt eingesetzt. Sparsam: als Würze, nicht als Dauerzustand.",
    hoertest: "Metronom an, eine Note im Sechzehntel-Takt anschlagen und mit dem Taster im Takt stottern. Sitzen die Aussetzer genau auf den Schlägen?",
  },
]

export const STEUERUNG_BY_ID = new Map(STEUERUNG.map((s) => [s.id, s]))
