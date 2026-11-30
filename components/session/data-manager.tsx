"use client"

import { useEffect, useRef, useState } from "react"
import { buildBackup, previewBackup, type BackupPreview } from "@/lib/backup"
import { dayKey, practiceDays, totalMinutes } from "@/lib/session/progress"
import {
  exportFilename,
  hasStoredLog,
  importLog,
  loadLog,
} from "@/lib/storage/practice-log"
import { allesLoeschen } from "@/lib/storage/loeschen"
import {
  hasStoredTheoryLog,
  importTheoryLog,
  loadTheoryLog,
} from "@/lib/storage/theory-log"
import { EMPTY_THEORY_LOG, type TheoryLog } from "@/lib/theory/types"
import { EMPTY_LOG, type PracticeLog } from "@/lib/session/types"
import { SyncPanel } from "@/components/session/sync-panel"
import { UpdatePanel } from "@/components/session/update-panel"
import { InstallPanel } from "@/components/session/install-panel"
import { DarstellungPanel } from "@/components/session/darstellung-panel"
import { SaisonalPanel } from "@/components/session/saisonal-panel"
import { GitarrenPanel } from "@/components/session/gitarren-panel"
import { EinmessenPanel } from "@/components/session/einmessen-panel"
import { merkeSicherung, zuletztGesichert } from "@/lib/storage/lokal"
import { letzteKopie, sollErinnern, tageSeit } from "@/lib/backup-erinnerung"
import { isConfigured, lastSynced, loadSettings } from "@/lib/sync/settings"
import { MdFileDownload, MdFileUpload } from "react-icons/md"
import { gibDatei, teilbar } from "@/lib/ui/datei-ausgeben"

type Notice = { tone: "ok" | "err"; text: string } | null

/** A `dayKey` (YYYY-MM-DD) the way the rest of the app writes dates: 2.11.2026. */
function tagDeutsch(key: string): string {
  const [jahr, monat, tag] = key.split("-").map(Number)
  return `${tag}.${monat}.${jahr}`
}

export function DataManager() {
  const [log, setLog] = useState<PracticeLog>(EMPTY_LOG)
  const [theorie, setTheorie] = useState<TheoryLog>(EMPTY_THEORY_LOG)
  const [pending, setPending] = useState<(BackupPreview & { name: string }) | null>(null)
  const [notice, setNotice] = useState<Notice>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  // Ein Log, der das Schema reisst, zählt null Einträge — der Knopf muss
  // trotzdem angehen, sonst kommt man an genau diese Daten nicht mehr heran.
  const [stored, setStored] = useState(false)
  const [gesichert, setGesichert] = useState<Date | null>(null)
  const [abgeglichen, setAbgeglichen] = useState<Date | null>(null)
  // Wer ein Datenrepo eingerichtet hat, benutzt es — dann steht der Abgleich
  // oben und offen, nicht zugeklappt unter „Löschen", wo man ihn für
  // verschwunden hielt.
  const [eingerichtet, setEingerichtet] = useState(false)
  const [loeschRunde, setLoeschRunde] = useState(0)
  // Erst im Browser bekannt: ob die Datei ins Teilen-Menü kann.
  const [perTeilen, setPerTeilen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setLog(loadLog())
    setTheorie(loadTheoryLog())
    setStored(hasStoredLog() || hasStoredTheoryLog())
    setGesichert(zuletztGesichert())
    setAbgeglichen(lastSynced())
    setEingerichtet(isConfigured(loadSettings()))
    setPerTeilen(teilbar(new File(["{}"], exportFilename(), { type: "application/json" })))
  }, [])

  const nachAbgleich = () => {
    setLog(loadLog())
    setTheorie(loadTheoryLog())
    setAbgeglichen(lastSynced())
  }
  const kopie = letzteKopie({ gesichert, abgeglichen })
  const erinnern = sollErinnern({
    eintraege: log.results.length,
    gesichert,
    abgeglichen,
    aeltester:
      log.results.length > 0
        ? new Date(Math.min(...log.results.map((r) => new Date(r.at).getTime())))
        : null,
  })

  const days = practiceDays(log)

  // Bis zum Teilen-Menü läuft alles synchron: iOS öffnet es nur direkt aus dem Tipp.
  const sichern = async () => {
    setNotice(null)
    const inhalt = JSON.stringify(buildBackup(loadLog(), loadTheoryLog()), null, 2)
    const ausgabe = await gibDatei(new File([inhalt], exportFilename(), { type: "application/json" }))
    if (ausgabe === "abgebrochen") return
    // Ab jetzt gibt es eine Datei. Der Abgleich merkt sich seinen eigenen
    // Zeitpunkt; die Erinnerung nimmt den jüngeren von beiden.
    merkeSicherung()
    setGesichert(new Date())
    const eintraege = `${log.results.length} ${log.results.length === 1 ? "Eintrag" : "Einträge"}`
    const antworten = `${theorie.answers.length} ${theorie.answers.length === 1 ? "Antwort" : "Antworten"}`
    const was = theorie.answers.length > 0 ? `${eintraege} und ${antworten}` : eintraege
    setNotice({
      tone: "ok",
      text:
        ausgabe === "geteilt"
          ? `${was} gesichert.`
          : `${was} heruntergeladen. Leg die Datei jetzt in deine Cloud.`,
    })
  }

  const choose = async (file: File | undefined) => {
    setNotice(null)
    setPending(null)
    if (!file) return

    const result = previewBackup(await file.text(), log, theorie)
    if (!result.ok) {
      setNotice({ tone: "err", text: result.reason })
      return
    }
    setPending({ ...result, name: file.name })
  }

  const apply = () => {
    if (!pending) return
    setLog(importLog(pending.merged))
    setTheorie(importTheoryLog(pending.mergedTheory))
    setStored(true)
    const teile = [
      pending.added > 0 && `${pending.added} ${pending.added === 1 ? "Eintrag" : "Einträge"}`,
      pending.addedTheory > 0 &&
        `${pending.addedTheory} ${pending.addedTheory === 1 ? "Antwort" : "Antworten"}`,
    ].filter(Boolean)
    setNotice({
      tone: "ok",
      text:
        teile.length === 0
          ? "Nichts Neues dabei — der Log war schon vollständig."
          : `${teile.join(" und ")} übernommen.`,
    })
    setPending(null)
    if (fileRef.current) fileRef.current.value = ""
  }

  return (
    <div className="zwei-spalten">
      <div className="spalte">
      <section>
        <h2 className="rule mb-3 mt-8">Was drinsteht</h2>
        <div className="grid grid-cols-3 gap-[9px]">
          <div className="stat">
            <div className="n">Einträge</div>
            <div className="v">{log.results.length}</div>
          </div>
          <div className="stat">
            <div className="n">Übungstage</div>
            <div className="v">{days.length}</div>
          </div>
          <div className="stat">
            <div className="n">Minuten</div>
            <div className="v">{totalMinutes(log)}</div>
          </div>
        </div>
        {days.length > 0 && (
          <p className="mt-2 font-mono text-[13px] text-dim">
            seit {tagDeutsch(days[0])} · zuletzt {tagDeutsch(days[days.length - 1])}
            {days[days.length - 1] === dayKey(new Date()) && " (heute)"}
          </p>
        )}
      </section>

      <DarstellungPanel />
      <SaisonalPanel />

      {/* Nach „Alles löschen" neu einhängen: die Liste ist dann wieder die Standardliste. */}
      <GitarrenPanel key={`gitarren-${loeschRunde}`} />

      <InstallPanel />

      <UpdatePanel />

      {/* Nach „Alles löschen" neu einhängen — die Einmessung ist mitgelöscht,
          und das Panel soll das auch zeigen. */}
      <EinmessenPanel key={`einmessen-${loeschRunde}`} />

      </div>

      <div className="spalte">
      {eingerichtet && (
        <SyncPanel onChanged={nachAbgleich} onConfigured={setEingerichtet} />
      )}

      <section>
        <h2 className={`rule mb-1 ${eingerichtet ? "mt-9" : "mt-8"}`}>Sichern</h2>
        <p className="mb-3 text-[13px] leading-relaxed text-dim">
          Eine Datei mit Übungs-Log und beantworteten Wissensfragen. Heb sie in iCloud
          Drive, Google Drive oder Dropbox auf — dann überlebt sie Browser- und
          Handywechsel. Ein Konto bei der App brauchst du dafür nicht.
        </p>

        {/* Die Erinnerung steht über dem Knopf, nicht als Banner quer durch
            die App: hier ist sie handlungsnah, anderswo wäre sie Nörgeln.
            Und sie kommt erst, wenn es wirklich etwas zu verlieren gibt —
            siehe `backup-erinnerung.ts`. */}
        {erinnern && (
          <>
            <div className="warnstreifen mb-2" aria-hidden />
            <p className="mb-3 text-[13.5px] leading-relaxed text-rost">
              {kopie
                ? `Zuletzt vor ${tageSeit(kopie)} Tagen gesichert.`
                : "Noch nie gesichert."}{" "}
              Der Log liegt nur in diesem Browser — wer ihn aufräumt, räumt ihn mit auf.
            </p>
          </>
        )}

        {/* Mit eingerichtetem Abgleich ist der der Hauptweg; die Datei wird
            erst wieder Bernstein, wenn auch er lange her ist. */}
        <button
          onClick={() => void sichern()}
          disabled={log.results.length === 0}
          className={`btn w-full ${eingerichtet && !erinnern ? "btn-ghost" : ""}`}
        >
          <MdFileDownload className="h-[18px] w-[18px]" />{" "}
          {perTeilen ? "In deine Cloud sichern" : "Sicherung speichern"}
        </button>
        <p className="mt-2 text-[13px] leading-relaxed text-dim">
          {perTeilen
            ? "Im Menü »In Dateien sichern« wählen (iPhone, für iCloud Drive) oder direkt deine Cloud-App."
            : "Die Datei landet in den Downloads. Von dort in deinen Cloud-Ordner ziehen."}
        </p>
        {gesichert && (
          <p className="mt-2 font-mono text-[13px] text-dim">
            zuletzt gesichert: {gesichert.toLocaleDateString("de-DE")}
          </p>
        )}
      </section>

      <section>
        <h2 className="rule mb-1 mt-9">Einlesen</h2>
        <p className="mb-3 text-[13px] leading-relaxed text-dim">
          Wähl die Datei aus — auch direkt aus deiner Cloud. Sie wird{" "}
          <b className="text-muted">dazugelegt</b>, nicht ersetzt. Was hier schon steht,
          bleibt — auch wenn die Datei älter ist.
        </p>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          onChange={(event) => void choose(event.target.files?.[0])}
          className="hidden"
        />
        <button onClick={() => fileRef.current?.click()} className="btn btn-ghost w-full">
          <MdFileUpload className="h-[18px] w-[18px]" /> Datei wählen
        </button>

        {pending && (
          <div className="card mt-3">
            <span className="kicker">Vorschau</span>
            <p className="mt-1 font-mono text-[13px] text-fg">{pending.name}</p>
            <p className="mt-2 text-[14px] text-muted">
              {pending.incoming} {pending.incoming === 1 ? "Eintrag" : "Einträge"} in der Datei,
              davon <b className="text-akzent">{pending.added} neu</b>. Danach stehen{" "}
              {pending.merged.results.length} im Log.
            </p>
            {pending.incomingTheory > 0 && (
              <p className="mt-1 text-[14px] text-muted">
                Dazu {pending.incomingTheory}{" "}
                {pending.incomingTheory === 1 ? "Antwort" : "Antworten"} auf Wissensfragen, davon{" "}
                <b className="text-akzent">{pending.addedTheory} neu</b>.
              </p>
            )}
            <div className="mt-3 flex gap-[9px]">
              <button onClick={apply} className="btn flex-1">
                Übernehmen
              </button>
              <button onClick={() => setPending(null)} className="btn btn-ghost btn-small px-4">
                Abbrechen
              </button>
            </div>
          </div>
        )}
      </section>

      {notice && (
        <p
          className={`border-l-2 py-2 pl-3 font-mono text-[13px] ${
            notice.tone === "ok" ? "border-gruen text-gruen" : "border-rot text-rot"
          }`}
        >
          {notice.text}
        </p>
      )}

      {/* Der Abgleich ist die Ausnahme, nicht der Weg. Die App läuft
          vollständig ohne ihn: alles liegt lokal, und mitgenommen wird über
          die Datei oben. Wer zwei Geräte hat, klappt hier auf — alle anderen
          sehen von GitHub nie etwas. Ist er eingerichtet, steht er oben. */}
      {!eingerichtet && (
        <details className="info mt-9">
          <summary>Abgleich über GitHub</summary>
          <div className="border-t border-line px-[15px] py-[15px]">
            <p className="mb-3 text-[13px] leading-relaxed text-dim">
              Optional. Wer auf Handy und Rechner übt, kann beide Stände über ein eigenes,
              privates GitHub-Repo abgleichen. Ohne das läuft alles Übrige unverändert.
            </p>
            <SyncPanel onChanged={nachAbgleich} onConfigured={setEingerichtet} kopf={false} />
          </div>
        </details>
      )}

      <section>
        <h2 className="rule mb-1 mt-9">Löschen</h2>
        <p className="mb-3 text-[13px] leading-relaxed text-dim">
          Setzt alles zurück: Tempi, Serien, Bestwerte, die beantworteten
          Wissensfragen, das Repertoire (das steht in keiner Sicherung), die beiden
          Antworten vom ersten Start — und trennt einen eingerichteten Abgleich samt
          Token. Was im Datenrepo liegt, bleibt dort. Danach
          ist die App in diesem Browser wie frisch installiert. Vorher sichern.
        </p>
        {confirmClear ? (
          <div className="flex gap-[9px]">
            <button
              onClick={() => {
                allesLoeschen()
                setLoeschRunde((n) => n + 1)
                setGesichert(null)
                setAbgeglichen(null)
                setEingerichtet(false)
                setTheorie(EMPTY_THEORY_LOG)
                setLog(EMPTY_LOG)
                setStored(false)
                setConfirmClear(false)
                setNotice({ tone: "ok", text: "Alles gelöscht." })
              }}
              className="btn flex-1 border-rot bg-transparent text-rot"
            >
              Wirklich löschen
            </button>
            <button onClick={() => setConfirmClear(false)} className="btn btn-ghost btn-small px-4">
              Abbrechen
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmClear(true)}
            disabled={!stored}
            className="btn btn-ghost w-full"
          >
            Alles löschen
          </button>
        )}
      </section>

      </div>
    </div>
  )
}
