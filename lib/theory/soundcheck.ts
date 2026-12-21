import { z } from "zod"

/**
 * Der Soundcheck: wie man Amp und Pedale dreht. Das Effektlexikon sagt, wo ein
 * Gerät hängt; hier steht, was seine Regler tun und woran man hört, dass es
 * reicht.
 *
 * Bewusst Ohr-Regeln statt Zahlen: „Bass auf 4“ stimmt bei keinem zweiten Amp,
 * „matscht es, dreh zurück“ überall. Alles selbst geschrieben.
 */

export const GERAETE = [
  { value: "amp", label: "Amp", lexikon: "fx-amp" },
  { value: "overdrive", label: "Overdrive als Booster", lexikon: "fx-overdrive" },
  { value: "distortion", label: "Distortion-Pedal", lexikon: "fx-distortion" },
  { value: "gate", label: "Noise Gate", lexikon: "fx-gate" },
  { value: "delay", label: "Delay", lexikon: "fx-delay" },
  { value: "reverb", label: "Reverb", lexikon: "fx-reverb" },
] as const

export type Geraet = (typeof GERAETE)[number]["value"]

const GERAET_WERTE = GERAETE.map((g) => g.value) as [Geraet, ...Geraet[]]

export const reglerSchema = z.object({
  id: z.string().regex(/^rg-[a-z-]+$/),
  name: z.string().min(1),
  geraet: z.enum(GERAET_WERTE),
  /** Was der Regler tut. */
  tut: z.string().min(1),
  zuViel: z.string().min(1),
  zuWenig: z.string().min(1),
  /** Etwas, das man spielt, um es selbst zu hören. */
  hoertest: z.string().min(1),
})

export type Regler = z.infer<typeof reglerSchema>

export const problemSchema = z.object({
  id: z.string().regex(/^kl-[a-z-]+$/),
  name: z.string().min(1),
  /** In dieser Reihenfolge probieren. */
  schritte: z.array(z.object({ regler: z.string(), tun: z.string().min(1) })).min(2),
})

export type Problem = z.infer<typeof problemSchema>

/** Vom leeren Amp zum Sound, in dieser Reihenfolge. */
export const GRUNDSTELLUNG: string[] = [
  "Alle Klangregler auf die Mitte, Gain niedrig, Pedale aus.",
  "Master auf die Lautstärke, in der du wirklich übst. Leise und laut sind zwei verschiedene Amps.",
  "Gain hochdrehen, bis Palm Mutes tragen. Dann ein Stück zurück.",
  "Erst jetzt Bass, Mitten und Höhen, immer nur einen Regler auf einmal.",
  "Pedale einzeln dazuschalten und nach jedem kurz spielen.",
  "Zum Schluss mit Band oder Playback prüfen. Was allein fett klingt, verschwindet dort oft.",
]

export const PROBLEME: Problem[] = [
  {
    id: "kl-matschig",
    name: "Matschig",
    schritte: [
      { regler: "rg-gain", tun: "Eine Stufe zurück. Meistens war es das schon." },
      { regler: "rg-bass", tun: "Zurückdrehen, bis Palm Mutes wieder Kanten haben." },
      { regler: "rg-od-level", tun: "Booster davor, Drive fast zu: er strafft den Bass, bevor der Amp zerrt." },
    ],
  },
  {
    id: "kl-fizzelig",
    name: "Fizzelig, wie eine Wespe im Eimer",
    schritte: [
      { regler: "rg-gain", tun: "Zurück. Sägen kommt vor allem von zu viel Zerre." },
      { regler: "rg-presence", tun: "Runter, danach erst die Höhen." },
      { regler: "rg-hoehen", tun: "Ein Stück zurück." },
    ],
  },
  {
    id: "kl-duenn",
    name: "Dünn",
    schritte: [
      { regler: "rg-mitten", tun: "Rein damit. Gitarre lebt in den Mitten." },
      { regler: "rg-bass", tun: "Ein wenig dazu, nur bis die tiefe Saite Körper hat." },
      { regler: "rg-resonance", tun: "Falls vorhanden: etwas aufdrehen." },
    ],
  },
  {
    id: "kl-untergehen",
    name: "Geht in der Band unter",
    schritte: [
      { regler: "rg-mitten", tun: "Aufdrehen. Die Badewannen-Kurve klingt nur allein gut." },
      { regler: "rg-bass", tun: "Zurück. Unten wohnt der Bass, lass ihm die Wohnung." },
      { regler: "rg-master", tun: "Erst danach lauter." },
    ],
  },
  {
    id: "kl-pfeift",
    name: "Pfeift",
    schritte: [
      { regler: "rg-gain", tun: "Zurück. Dazu weiter weg von der Box oder seitlich drehen." },
      { regler: "rg-od-level", tun: "Booster kurz ausschalten: ist er der Auslöser, Level runter." },
      { regler: "rg-threshold", tun: "Gate höher, aber nur gegen Pfeifen in den Pausen." },
    ],
  },
  {
    id: "kl-rauscht",
    name: "Rauscht und brummt",
    schritte: [
      { regler: "rg-gain", tun: "Zurück. Außerdem Kabel und Netzteil prüfen." },
      { regler: "rg-od-drive", tun: "Am Booster fast zu." },
      { regler: "rg-threshold", tun: "Gate gerade so hoch, dass in der Pause Ruhe ist." },
    ],
  },
  {
    id: "kl-sustain",
    name: "Kein Sustain",
    schritte: [
      { regler: "rg-master", tun: "Etwas lauter: die Box hilft den Saiten beim Schwingen." },
      { regler: "rg-od-level", tun: "Booster dazu, statt den Amp weiter aufzureißen." },
      { regler: "rg-threshold", tun: "Falls Töne abreißen: Gate runter." },
    ],
  },
  {
    id: "kl-druck",
    name: "Palm Mutes ohne Druck",
    schritte: [
      { regler: "rg-gain", tun: "Zurück. Zu viel Zerre plättet den Anschlag." },
      { regler: "rg-resonance", tun: "Falls vorhanden: aufdrehen, bis es schiebt, ohne zu wummern." },
      { regler: "rg-bass", tun: "Vorsichtig dazu." },
    ],
  },
]

export const REGLER: Regler[] = [
  {
    id: "rg-gain",
    name: "Gain",
    geraet: "amp",
    tut: "Wie stark die Vorstufe verzerrt.",
    zuViel: "Töne verschmieren, alles rauscht, ein Akkord klingt wie ein Staubsauger.",
    zuWenig: "Palm Mutes klingen hölzern, Leads sterben nach einer Sekunde.",
    hoertest: "Schnelle Sechzehntel auf der tiefen Saite. Hörst du jeden Anschlag einzeln?",
  },
  {
    id: "rg-bass",
    name: "Bass",
    geraet: "amp",
    tut: "Wie viel Tiefe im Ton ist.",
    zuViel: "Wummert und schwimmt, Palm Mutes werden zu Brei.",
    zuWenig: "Klingt wie ein Kofferradio.",
    hoertest: "Palm Mute auf der tiefen Saite, kurz und hart. Endet der Ton, wann deine Hand es will?",
  },
  {
    id: "rg-mitten",
    name: "Mitten",
    geraet: "amp",
    tut: "Der Bereich, in dem das Ohr die Gitarre erkennt.",
    zuViel: "Nasal, wie durch ein Megafon.",
    zuWenig: "Allein gewaltig, mit Schlagzeug unsichtbar.",
    hoertest: "Ein Riff zu einem Playback. Hörst du dich, ohne lauter zu machen?",
  },
  {
    id: "rg-hoehen",
    name: "Höhen",
    geraet: "amp",
    tut: "Biss und Klarheit des Anschlags.",
    zuViel: "Schneidet in den Ohren, Plektrum kratzt lauter als der Ton.",
    zuWenig: "Wie unter einer Decke.",
    hoertest: "Akkord mit allen Saiten. Hörst du die hohen mit, ohne zu zucken?",
  },
  {
    id: "rg-presence",
    name: "Presence",
    geraet: "amp",
    tut: "Obere Höhen, bei vielen Amps in der Endstufe.",
    zuViel: "Zischt und sägt.",
    zuWenig: "Weich und weit weg.",
    hoertest: "Von 0 langsam aufdrehen beim Spielen, stoppen, sobald es zischt.",
  },
  {
    id: "rg-resonance",
    name: "Resonance / Depth",
    geraet: "amp",
    tut: "Wie sehr die tiefen Töne in der Endstufe schieben. Hat nicht jeder Amp.",
    zuViel: "Die Box wummert nach.",
    zuWenig: "Palm Mutes klingen klein.",
    hoertest: "Kurzer Palm Mute, dann Stille. Kommt ein Schlag oder ein Nachbeben?",
  },
  {
    id: "rg-master",
    name: "Master",
    geraet: "amp",
    tut: "Die Lautstärke nach der Vorstufe. Bei Röhrenamps arbeitet darüber auch die Endstufe mit.",
    zuViel: "Alles komprimiert, und die Nachbarschaft kennt deine Riffs.",
    zuWenig: "Flach und ohne Körper.",
    hoertest: "Denselben Akkord leise und in Übelautstärke. Danach EQ neu prüfen.",
  },
  {
    id: "rg-od-drive",
    name: "Drive",
    geraet: "overdrive",
    tut: "Die eigene Zerre des Pedals. Als Booster fast zu.",
    zuViel: "Zweimal Zerre hintereinander: Matsch und Rauschen.",
    zuWenig: "Gibt es als Booster kaum: ganz zu ist erlaubt.",
    hoertest: "Schalte an und aus. Es soll straffer werden, nicht wilder.",
  },
  {
    id: "rg-od-tone",
    name: "Tone",
    geraet: "overdrive",
    tut: "Heller oder dunkler, bevor der Ton in den Amp geht.",
    zuViel: "Spitz und kratzig.",
    zuWenig: "Stumpf.",
    hoertest: "Mittelstellung, dann in kleinen Schritten, beim selben Riff.",
  },
  {
    id: "rg-od-level",
    name: "Level",
    geraet: "overdrive",
    tut: "Wie hart das Pedal den Amp anschiebt. Hier steckt der Boost.",
    zuViel: "Der Amp wird plattgedrückt und pfeift schneller.",
    zuWenig: "Man merkt keinen Unterschied.",
    hoertest: "Level hoch bei Drive fast zu, Palm Mutes spielen, an und aus vergleichen.",
  },
  {
    id: "rg-ds-dist",
    name: "Distortion",
    geraet: "distortion",
    tut: "Die Zerre des Pedals, gedacht für einen cleanen Amp.",
    zuViel: "Sägeblatt ohne Töne. Beim HM-2 gehört das dazu, die eine erlaubte Sünde.",
    zuWenig: "Klingt nach Rock am Sonntag.",
    hoertest: "Amp clean, Pedal halb auf, dann in Schritten bis das Riff trägt.",
  },
  {
    id: "rg-ds-level",
    name: "Level",
    geraet: "distortion",
    tut: "Lautstärke des Pedals gegenüber dem cleanen Signal.",
    zuViel: "Sprung in der Lautstärke, der Eingang übersteuert.",
    zuWenig: "Beim Einschalten wirst du leiser.",
    hoertest: "An und aus: gleich laut oder einen Hauch lauter.",
  },
  {
    id: "rg-threshold",
    name: "Threshold",
    geraet: "gate",
    tut: "Ab welchem Pegel das Gate zumacht.",
    zuViel: "Ausklingende Töne und leise Anschläge werden abgeschnitten.",
    zuWenig: "Es rauscht in den Pausen weiter.",
    hoertest: "Ganzen Ton ausklingen lassen. Stirbt er natürlich oder wird er abgehackt?",
  },
  {
    id: "rg-release",
    name: "Release / Decay",
    geraet: "gate",
    tut: "Wie schnell das Gate schließt. Hat nicht jedes Gate.",
    zuViel: "Lange Zeit: Die Pausen sind nicht wirklich still.",
    zuWenig: "Kurze Zeit: hackt, was bei Stakkato gewollt sein kann.",
    hoertest: "Stakkato-Riff mit harten Stopps, dann ein langer Ton.",
  },
  {
    id: "rg-delay-time",
    name: "Time",
    geraet: "delay",
    tut: "Abstand zwischen Ton und Echo.",
    zuViel: "Echos laufen der Musik hinterher.",
    zuWenig: "Verschmiert zu einem doppelten Ton.",
    hoertest: "Zeit aus dem Rechner im Lexikon, dann zum Klick spielen.",
  },
  {
    id: "rg-delay-feedback",
    name: "Feedback",
    geraet: "delay",
    tut: "Wie oft sich das Echo wiederholt.",
    zuViel: "Schaukelt sich auf und überrollt dich.",
    zuWenig: "Ein einzelnes Echo, oft genau richtig.",
    hoertest: "Ein Ton, dann Pause: zähle die Wiederholungen.",
  },
  {
    id: "rg-delay-mix",
    name: "Mix",
    geraet: "delay",
    tut: "Wie laut das Echo neben dem Original ist.",
    zuViel: "Man weiß nicht mehr, was du gerade spielst.",
    zuWenig: "Nicht zu hören.",
    hoertest: "Lead spielen und aufdrehen, bis du es hörst, dann ein Stück zurück.",
  },
  {
    id: "rg-reverb-decay",
    name: "Decay",
    geraet: "reverb",
    tut: "Wie lange der Raum nachklingt.",
    zuViel: "Jedes Riff spielt in der Kathedrale gegen das vorige.",
    zuWenig: "Trocken wie im Kleiderschrank.",
    hoertest: "Akkord stoppen und hören, ob der Hall vor dem nächsten Schlag weg ist.",
  },
  {
    id: "rg-reverb-mix",
    name: "Mix",
    geraet: "reverb",
    tut: "Wie viel Raum unter dem Ton liegt. Im Rhythmus sparsam.",
    zuViel: "Du stehst plötzlich ganz hinten.",
    zuWenig: "Kein Raum, was bei engen Riffs in Ordnung ist.",
    hoertest: "Aufdrehen, bis er auffällt, dann zurück.",
  },
]

export const REGLER_BY_ID = new Map(REGLER.map((r) => [r.id, r]))
