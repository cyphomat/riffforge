"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MdCheck } from "react-icons/md"
import { QuizCard } from "@/components/theory/quiz-card"
import { useScrollTopOn } from "@/hooks/use-scroll-top"
import { THEORY_CARDS } from "@/lib/theory/cards"
import { SZENARIO_KARTEN } from "@/lib/theory/szenarien"
import { TRANSFER_AB, transferRunde } from "@/lib/theory/transfer"
import { type Grade } from "@/lib/theory/fsrs"
import {
  cardStates,
  dueCards,
  KALIBRIERUNG_AB,
  kalibrierung,
  scheinwissenKarten,
  SITZT_AB_TAGEN,
  theorieStand,
} from "@/lib/theory/progress"
import { SICHERHEITEN, STUFEN, type Sicherheit, type TheoryCard, type TheoryLog } from "@/lib/theory/types"
import { EMPTY_THEORY_LOG } from "@/lib/theory/types"
import { appendAnswers, loadTheoryLog } from "@/lib/storage/theory-log"

/** Wie viele Fragen eine Runde unter *Wissen* umfasst. */
const RUNDE = 6

const WEITER = [
  { href: "/griffbrett", titel: "Griffbrett", text: "Den Hals Stelle für Stelle lernen." },
  { href: "/wissen/effekte", titel: "Pedale und Effekte", text: "Was wohin in die Kette gehört." },
  { href: "/wissen/gitarre", titel: "Die Gitarre", text: "Regler, Pickup-Schalter, Boost, Killswitch." },
  { href: "/wissen/soundcheck", titel: "Soundcheck", text: "Wie man Amp und Pedale dreht." },
  { href: "/wissen/stylophone", titel: "Stylophone", text: "GEN X-2 einstellen und verstehen." },
  { href: "/wissen/schule", titel: "Die Schule", text: "Lektionen mit Tabs und Backing Tracks." },
]

function Stat({ value, label, sub }: { value: string | number; label: string; sub?: string }) {
  return (
    <div className="stat">
      <div className="n">{label}</div>
      <div className="v">{value}</div>
      {sub && <div className="font-mono text-[13px] text-dim">{sub}</div>}
    </div>
  )
}

export function KnowledgeOverview() {
  const [log, setLog] = useState<TheoryLog>(EMPTY_THEORY_LOG)
  const [loaded, setLoaded] = useState(false)
  const [runde, setRunde] = useState<TheoryCard[] | null>(null)
  // Ob die laufende Runde die Transfer-Runde ist. Ändert nur die Kopfzeile.
  const [transfer, setTransfer] = useState(false)
  const [index, setIndex] = useState(0)
  const [fertig, setFertig] = useState(0)
  // A round replaces the overview in place, and each question the one before.
  useScrollTopOn(runde ? `frage-${index}` : "uebersicht")

  useEffect(() => {
    setLog(loadTheoryLog())
    setLoaded(true)
  }, [])

  const stand = theorieStand(THEORY_CARDS, log)
  const faellig = dueCards(THEORY_CARDS, log)
  const zustaende = cardStates(log)
  const treffer = kalibrierung(log)
  const schein = scheinwissenKarten(THEORY_CARDS, log)
  const eingeschaetzt = SICHERHEITEN.reduce((summe, stufe) => summe + treffer[stufe.value].n, 0)

  // Nur zum Zählen, deshalb mit festem Zufall: gemischt wird erst beim Start,
  // sonst würde die Runde bei jedem Zeichnen neu gewürfelt.
  const transferZahl = transferRunde(SZENARIO_KARTEN, THEORY_CARDS, log, new Date(), () => 0).length

  const transferStarten = () => {
    setRunde(transferRunde(SZENARIO_KARTEN, THEORY_CARDS, loadTheoryLog()))
    setTransfer(true)
    setIndex(0)
    setFertig(0)
  }

  const starten = () => {
    setTransfer(false)
    setRunde(dueCards(THEORY_CARDS, loadTheoryLog()).slice(0, RUNDE).map((eintrag) => eintrag.card))
    setIndex(0)
    setFertig(0)
  }

  const beantworten = (grade: Grade, correct: boolean, sure?: Sicherheit) => {
    if (!runde) return
    // Sofort schreiben, nicht erst am Ende: wer die Seite mitten in der Runde
    // verlässt, soll die Antworten trotzdem behalten.
    setLog(
      appendAnswers([
        { cardId: runde[index].id, grade, correct, ...(sure && { sure }), at: new Date().toISOString() },
      ]),
    )
    setFertig((zahl) => zahl + 1)
    if (index + 1 < runde.length) setIndex(index + 1)
    else setRunde(null)
  }

  if (!loaded) return null

  if (runde && runde.length > 0) {
    return (
      <div className="huelle-breit">
        <div className="mx-auto max-w-[640px] py-6">
          <QuizCard
            key={runde[index].id}
            card={runde[index]}
            zaehler={`${transfer ? "Transfer · " : ""}Frage ${index + 1} von ${runde.length}`}
            onAnswer={beantworten}
          />
          <button
            onClick={() => setRunde(null)}
            className="btn btn-ghost btn-small mt-6 w-full"
          >
            Abbrechen
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="huelle-breit zwei-spalten">
      <div className="spalte">
        <section className="card winkel mt-6">
          <span className="kicker text-akzent">Wissen</span>
          <h1 className="display mt-2 text-[30px] text-fg sm:text-[40px]">
            {faellig.length === 0
              ? "Alles beisammen"
              : stand.angefangen === 0
                ? "Noch nichts abgefragt"
                : `${faellig.length} ${faellig.length === 1 ? "Karte" : "Karten"} dran`}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
            {faellig.length === 0
              ? "Es ist gerade nichts fällig. Was sitzt, kommt von selbst wieder, wenn es Zeit wird."
              : "Erst kommt, was am schlechtesten sitzt — dann Neues. Nach jeder Antwort steht da, warum sie richtig ist."}
          </p>

          {fertig > 0 && (
            <p className="mt-3 flex items-center gap-2 font-mono text-[13px] text-gruen">
              <MdCheck className="h-4 w-4" />
              {fertig} {fertig === 1 ? "Frage" : "Fragen"} beantwortet
            </p>
          )}

          <button onClick={starten} disabled={faellig.length === 0} className="btn mt-4 w-full">
            {faellig.length === 0
              ? "Nichts fällig"
              : `${Math.min(RUNDE, faellig.length)} Fragen`}
          </button>
          <button
            onClick={transferStarten}
            disabled={transferZahl === 0}
            className="btn btn-ghost btn-small mt-[9px] w-full"
          >
            {transferZahl === 0
              ? "Transfer-Runde — noch nichts anzuwenden"
              : `Transfer-Runde — ${transferZahl} ${transferZahl === 1 ? "Szenario" : "Szenarien"} quer durch die Stufen`}
          </button>
          {transferZahl === 0 && (
            <p className="mt-2 text-[13px] leading-relaxed text-dim">
              Szenarien wenden an, was du gelernt hast. Sie kommen, sobald in einer Stufe {TRANSFER_AB}{" "}
              Karten begonnen sind.
            </p>
          )}
        </section>

        {/* Die fünf Unterseiten als Zeilen statt als fünf graue Knöpfe mit
            Satz-Beschriftung unter dem Startknopf: Kurztitel vorn, eine Zeile
            dazu, überall dieselbe Form. */}
        <section>
          <h2 className="rule mb-3 mt-8">Mehr lernen</h2>
          <ul className="flex flex-col gap-[9px]">
            {WEITER.map(({ href, titel, text }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center justify-between gap-3 border border-line bg-panel px-[15px] py-3 transition-colors hover:border-akzent"
                >
                  <span className="min-w-0">
                    <span className="display block text-[20px] text-fg">{titel}</span>
                    <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{text}</span>
                  </span>
                  <span className="flex-none text-muted" aria-hidden>›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="rule mb-3 mt-8">Stand</h2>
          <div className="grid grid-cols-3 gap-[9px]">
            {/* Kurze Etiketten: drei Kacheln nebeneinander lassen auf einem
                schmalen Gerät rund sieben Zeichen zu, sonst schiebt das
                Wort die Seite auseinander. */}
            <Stat value={stand.angefangen} label="Begonnen" sub={`von ${THEORY_CARDS.length}`} />
            <Stat value={stand.sitzen} label="Sitzt" sub={`hält ${SITZT_AB_TAGEN}+ Tage`} />
            <Stat
              value={stand.trefferquote === null ? "—" : `${Math.round(stand.trefferquote * 100)}%`}
              label="Richtig"
              sub="aller Antworten"
            />
          </div>
        </section>

        {eingeschaetzt > 0 && (
          <section>
            <h2 className="rule mb-3 mt-8">Einschätzung</h2>
            {/* Wie oft es stimmte, wenn du es vorher sagtest. Unter fünf
                Antworten je Stufe ist eine Prozentzahl Zufall, also keine. */}
            <div className="grid grid-cols-3 gap-[9px]">
              {SICHERHEITEN.map((stufe) => {
                const { n, richtig } = treffer[stufe.value]
                return (
                  <Stat
                    key={stufe.value}
                    label={stufe.label}
                    value={n >= KALIBRIERUNG_AB ? `${Math.round((richtig / n) * 100)}%` : "—"}
                    sub={`${richtig} von ${n}`}
                  />
                )
              })}
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-dim">
              {schein.length > 0
                ? `${schein.length} ${schein.length === 1 ? "Karte" : "Karten"}: sicher gewesen und danebengelegen. ${schein.length === 1 ? "Sie kommt" : "Sie kommen"} als Erstes wieder.`
                : "Bei „sicher“ sollte es fast immer stimmen. Weicht es ab, überschätzt du dich."}
            </p>
          </section>
        )}
      </div>

      <div className="spalte">
        {STUFEN.filter((stufe) => THEORY_CARDS.some((card) => card.stufe === stufe.nummer)).map(
          (stufe) => (
            <section key={stufe.nummer}>
              <h2 className="rule mb-3 mt-8">
                {stufe.nummer}. {stufe.titel}
              </h2>
              <ul className="space-y-[6px]">
                {THEORY_CARDS.filter((card) => card.stufe === stufe.nummer).map((card) => {
                  const zustand = zustaende.get(card.id)
                  // Stabilität in Tagen statt Abrufbarkeit in Prozent: die
                  // steht direkt nach dem Antworten immer bei 100 % und sagt
                  // dann nichts. Tage sagen, wie lange es hält.
                  const tage = zustand?.stability ?? null
                  return (
                    <li
                      key={card.id}
                      className="flex items-baseline justify-between gap-3 border-b border-line pb-[6px]"
                    >
                      <span className="text-[14.5px] text-fg">{card.begriff}</span>
                      <span
                        className={`shrink-0 font-mono text-[13px] ${
                          tage !== null && tage >= SITZT_AB_TAGEN ? "text-gruen" : "text-dim"
                        }`}
                        title={tage === null ? "noch nie abgefragt" : "hält rund so lange"}
                      >
                        {tage === null ? "neu" : `${tage < 1 ? tage.toFixed(1) : Math.round(tage)} T`}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          ),
        )}

        <p className="mt-6 text-[13px] leading-relaxed text-dim">
          Vier der Fragen kommen ohnehin in jeder Session vor — hier ist nur der
          Rest.{" "}
          <Link href="/" className="text-stahl underline-offset-2 hover:underline">
            Zurück zur Session
          </Link>
        </p>
      </div>
    </div>
  )
}
