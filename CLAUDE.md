# Riffforge

## Arbeitsweise

Ich arbeite mit einem privaten Abo, das Kontingent ist schnell leer. Ich neige dazu, überall Opus zu nehmen, weil ich es von der Arbeit gewohnt bin.

Sag mir deshalb zu Beginn jeder neuen Aufgabe in einem Satz, welches Modell dafür reicht (Haiku, Sonnet oder Opus). Standard ist Sonnet. Opus nur, wenn die Aufgabe wirklich schwer ist oder Sonnet schon zweimal gescheitert ist. Wenn ich gerade auf einem größeren Modell arbeite als nötig, sag es mir.

Wenn die Aufgabe mehrere Dateien oder mehrere Schritte betrifft oder schwer rückgängig zu machen wäre, schlag mir erst einen kurzen Plan vor. Ich gebe ihn frei, dann setzt du um. Bei einer kleinen Änderung an einer Datei brauchst du keinen Plan.

Spar Kontingent: Lies nur die Dateien, die du für die Aufgabe brauchst. Starte keine Subagents oder parallelen Aufgaben ohne meine Aufforderung. Sag mir, wenn die Unterhaltung so lang geworden ist, dass eine neue Session sinnvoll wäre.

Kommuniziere auf Deutsch, kurz und konkret.

Eine Übungs-App für Metal-Gitarre. Kein Kurskatalog — eine **Session-Maschine**:
starten, ~15 Minuten üben, fertig, morgen wieder.

## Das Produktmodell

Eine Session ist immer gleich aufgebaut, damit sie keine Entscheidung kostet:

```
Warm-up     2 min    Finger wach kriegen
2 Fragen    ~40 s    Wissen, grundiert auf den nächsten Block
Technik     ~3 min   eine Sache isoliert, mit Metronom
Riff        ~3 min   dieselbe Technik im musikalischen Kontext
2 Fragen    ~40 s    Wissen, quer durch alles Fällige
Technik     ~3 min   zweite Runde, mit Abstand dazwischen
Riff        ~3 min   zweite Runde
Abschluss            Selbsteinschätzung → landet im Log
```

Am Ende: *Feierabend* oder *+5 Minuten*. Was in den Blöcken steckt, entscheidet
der Scheduler aus dem Übungs-Log — die **Form** ist fix, der **Inhalt** passt
sich an.

Die zwei Runden mit Abstand sind kein Zufall: verteilte Wiederholung behält
sich besser als eine lange am Stück. Und **kein Drill läuft länger als drei
Minuten am Stück** (`MAX_AM_STUECK`), auch ein neuer nicht — siehe
`docs/session-und-bildschirme.md`.

## Architektur

Jede Datei und ihre Rolle: `docs/architektur.md`. Im Überblick:

- `lib/session/` — reine Logik: Scheduler, Fortschritt, Merch, Rückblick. Die Tests liegen dort.
- `lib/theory/` — Wissen: Karten, FSRS, Griffbrett, Lick-Grammatik, Sieben-Saiter-Rechnung.
- `lib/audio/` — Web Audio: der eine AudioContext, Metronom, Onset-Erkennung, Timing, YIN, Stimmgerät.
- `lib/storage/`, `lib/sync/` — localStorage als einziger Zugriffspunkt; GitHub-Abgleich als einziger Netz-Zugriff.
- `lib/ui/`, `lib/update/` — Kontrast und Hell/Dunkel; Bau-Stempel und Update-Erkennung.
- `components/`, `app/` — UI und Seiten; Farben als Variablen in `app/globals.css`.
- `tools/`, `public/`, `assets/` — Icons, README-Bilder, PWA, Pixelkunst.

**Kernregel:** Die Logik in `lib/session/` ist rein und ohne React oder
Browser-APIs. Deshalb ist sie testbar — und deshalb liegen dort die Tests.
Neue Regeln zu Tempo, Auswahl oder Fortschritt gehören dorthin, nicht in eine
Komponente.

## Konventionen

- **Persistenz nur über `lib/storage/practice-log.ts`.** Kein direkter
  `localStorage`-Zugriff sonst. Der Umzug auf IndexedDB oder einen Server soll
  eine Änderung an einer Stelle sein.
- **Alles Gespeicherte geht durch ein Zod-Schema.** Kaputte Daten werden
  beiseitegelegt, nie stillschweigend verworfen.
- **Kein `AudioContext` vor einer Nutzergeste.** Browser blockieren das, iOS
  lässt ihn sonst dauerhaft suspendiert.
- **Timer laufen gegen die Wanduhr**, nicht per Dekrement — sonst geht ein
  Hintergrund-Tab nach.
- **UI-Text ist deutsch, Code und Kommentare englisch.**
- **Ein AudioContext für alles.** Metronom und Mikrofon müssen auf derselben
  Uhr liegen, sonst ist jede Timing-Messung Rauschen. Nie einen zweiten anlegen.
- **Theorie gehört an den Drill** (`why`-Feld), nicht in einen eigenen Bereich.
- **Die Design-Sprache kommt aus Setlist, und sie ist Pixel-Metal.** Matte
  Flächen, Bernstein nur auf dem, was zählt, Stahlblau für alles Zweitrangige.
  Kanten sind Treppen aus 2 px (`--pix-*`), Titel und Zahlen stehen in Jersey,
  nur der Name und das Wort des Tages in Pixel-Blackletter, das Zeichen ist ein
  Totenkopf. Jersey nur in 20/30/40/60 px (10er-Raster, sonst weiche Kanten),
  Text in IBM Plex, Etiketten ab 13 px und höchstens 0,08 em gesperrt, der Schädel
  nicht als Überschrift-Schmuck. Gewichte nur 400 und 500 — Jersey und die
  anderen Zierschriften gibt es nur in 400, jede Fettung darüber ist erfunden
  (`font-synthesis: none`); Merch-Überschriften sind Jersey 30 px mit Linie, der
  Edding gehört nur auf den Zettel. Farben stehen als CSS-Variablen in `app/globals.css`, nicht als
  Hex-Werte in Komponenten. Der Grund bleibt matt, die Session bleibt ruhig —
  Grenzen und Gründe in `docs/design-und-themes.md`.
- **Beim Abgleich gewinnt keine Seite.** Konflikt heisst: neu lesen, erneut
  verschmelzen, noch einmal schreiben — und dann aufhören. Genau ein zweiter
  Versuch, sonst hängt es.
- **Der Log ist append-only.** Einträge sind unveränderlich und über
  `drillId` plus `at` identifiziert. Deshalb ist Verschmelzen die richtige
  Antwort auf zwei Stände, nicht "der neuere gewinnt" — nie überschreiben.
- **Sicherheit (`sure`) ist Teil der Antwort, FSRS rechnet ohne sie.** Scheinwissen
  zieht nur die Fälligkeit in `dueCards` vor; `lib/theory/fsrs.ts` bleibt unberührt.
- **Eine verlassene Session wird zurückgerechnet, nicht neu gewürfelt.** Gemerkt wird nur die Stelle (`lib/session/session-stand.ts`), der Plan kommt aus dem Log zu Beginn; der Log bleibt append-only.
- **Ein neuer Bildschirm beginnt oben.** Wer Bildschirme an Ort und Stelle ablöst (Block, Bewertung, Fragen, Abschluss), ruft `useScrollTopOn` aus `hooks/use-scroll-top.ts`; Begründung in `docs/session-und-bildschirme.md`.
- **Eine Drill-Tabulatur ist höchstens 41 Zeichen breit**, sonst schneidet das Handy sie ab; `drills-tab.test.ts` prüft es, breitere werden in Systeme zerlegt. Spielzeit unter einer Minute steht in Sekunden (`spielzeit`).
- **Der Klang eines Drills steht neben der Tabulatur, nicht in ihr** (`lib/theory/drill-spiel.ts`). Die Tab ist Text ohne Zeitraster; `drill-spiel.test.ts` verlangt dieselben Griffe in derselben Reihenfolge und ganze Takte. Anhören gibt es nur vor dem Los und in der Pause; Begründung in `docs/songs-und-notenschrift.md`.
- **Szenario-Karten (`lib/theory/szenarien.ts`) liegen nicht in `THEORY_CARDS`.**
  Nur die Transfer-Runde fragt sie; neue Karten bekommen ihre Nachrechnung in
  `szenarien.test.ts` und die richtige Antwort nicht immer an dieselbe Stelle.
- **Der Anlass-Banner (`lib/session/anlaesse.ts`) ist der leise Schmuck.** Nur auf
  *Heute* unter der Ansage, nie in der Session, ohne Animation, ohne Winkel und
  Akzent; Aufnäher dazu stehen erst verdient an der Kutte. Die Datumsregeln gibt
  es zweimal (Setlist, hier) mit denselben Testfällen.
- **Pixelfeuer gibt es nur auf *Heute*** (`components/ui/pixel-feuer.tsx`, die
  Rechnung in `lib/ui/feuer.ts`). Die Höhe folgt dem Ton des Tages; nie in der
  Session, nie bei „Bewegung reduzieren", und es hält an, solange die Seite
  verborgen ist. Zahlen stehen in Jersey: Pixelify Sans war die erste Wahl, und
  dort liest sich die 5 als S.
- **Songs sind Daten, ihr Lernziel wird nachgerechnet.** Ein Song gilt erst, wenn
  `songs.test.ts` ihn durchlässt (`pruefeSong`); Tabulatur, Notenschrift und
  Wiedergabe fallen aus denselben Noten.
- **Karten mit Notenbild (`lib/theory/noten-karten.ts`) rechnen die Antwort aus dem
  Bild**, das Bild ist ein geprüfter `Song`; Begründung in `docs/wissen-und-theorie.md`.
- **Das Effektlexikon (`lib/theory/effekte.ts`, `/wissen/effekte`) ist Nachschlagen,
  keine Abfrage.** Jeder Eintrag trägt seinen Platz in der Signalkette, die Reihenfolge
  prüft `effekte.test.ts`; der Delay-Rechner liest das Tempo des letzten Blocks aus dem
  Log (`letztesTempo`), das Lexikon schreibt nie hinein; Streitfälle stehen als `ausnahme` am Eintrag; Begründung
  in `docs/wissen-und-theorie.md`.
- **Der Soundcheck (`lib/theory/soundcheck.ts`, `/wissen/soundcheck`) erklärt Regler nach Gehör,
  ohne Zahlenwerte,** und ist Nachschlagen wie das Lexikon; Begründung in
  `docs/wissen-und-theorie.md`.
- **Stil-Sounds (`lib/theory/stile.ts`) zeigen fünf grobe Reglerstellungen je Stil, keine Zahlen und
  keine Songs;** Begründung in `docs/wissen-und-theorie.md`.
- **Die Schule (`lib/theory/schule.ts`, `/wissen/schule`) verlinkt nur fremde Lektionsseiten,**
  nie eine Datei; Tabs, Audio und Video kommen nicht ins Repo, nichts landet im Log;
  Begründung in `docs/wissen-und-theorie.md`.
- **Die Gitarrenroulette (`lib/session/gitarren.ts`) würfelt einmal je Durchgang
  und nie in den Log.** Die Gitarre steht nur am Start, nicht in den Blöcken; das Rack gehört dem Gerät, unter zwei Gitarren zeigt die
  App nichts; Begründung in `docs/session-und-bildschirme.md`.
- **Der Gurt (`lib/session/gurt.ts`, `drops.ts`) fällt aus dem Log und wird nicht
  gespeichert.** Drops sind Daten in `drops-daten.ts`; selten und episch brauchen
  Fakt und Quelle, `drops.test.ts` prüft es. Der Roadie spricht nur auf *Heute* und im
  Abschluss, der Tag wählt den Satz; Begründung in `docs/marke-und-merch.md`.
- **Die Haare des Roadies (`lib/session/haare.ts`) fallen aus den aktiven Wochen im Log und
  werden nicht gespeichert.** Pausen kürzen nichts, es gibt keinen Zähler; Begründung in
  `docs/marke-und-merch.md`.
- **Der Wochengegner (`lib/session/wochengegner.ts`) fällt aus Log und Wissens-Log und wird
  nicht gespeichert.** Jede Trefferquelle hat einen Deckel, ein Abend allein schafft ihn nie;
  nach einer Woche ohne Übung startet er angeschlagen (erst ab `AUSGERUHT_AB`), gefallen fragt man
  nur über `istGefallen`; er steht nur auf *Heute* und im Abschluss, nie in der Session; Begründung in
  `docs/marke-und-merch.md`.
- **Versteckte Aufnäher (`lib/session/fundstuecke.ts`) stehen erst verdient an der Kutte** und
  fallen aus dem Log. Jede Bedingung heisst „ist einmal passiert", nie „eine Zeit lang nicht",
  und keine belohnt Menge; Begründung in `docs/marke-und-merch.md`.
- **Backpatches (`lib/session/backpatches.ts`) fallen aus Log und Wissens-Log; gespeichert wird nur
  der getragene, und nur auf dem Gerät.** Bedingungen zählen nur, was passiert ist (kein Vorschaden, kein
  Kartenstand, kein Timing), keine belohnt Menge; Begründung in `docs/marke-und-merch.md`.
- **Der Advent (`lib/session/advent.ts`, `advent-daten.ts`) fällt aus dem Log und wird nicht
  gespeichert.** Ein Übungstag im Dezember öffnet bis zu drei Türchen, keines vor seinem Datum; die
  Türchen sind Daten, ihre Riffe gehen durch `pruefeSong` und erklingen anderswo erst bei offenem
  Türchen, Fakten brauchen Quelle; nur auf
  *Heute* und `/advent`, nie in der Session; Begründung in `docs/marke-und-merch.md`.
- **Das Board (`lib/session/board*.ts`, `lib/audio/board.ts`) färbt nur die Töne der Wiedergabe,
  nie Metronom oder Klicks.** Drills laufen nur durch den Amp, ohne Pedale. Besitz fällt über Quests aus dem Log (kein Gold, kein Kontostand),
  nur die Wahl (was aus ist, welcher Amp) gehört dem Gerät; die Reihenfolge ist die des
  Effektlexikons; Begründung in `docs/marke-und-merch.md`.
- **Die Band (`lib/session/band.ts`) spielt nur im `SongPlayer`, nie im Block,** weil dort das Mikro
  misst. Mitglieder kommen mit dem Rang aus dem Log. Das Riffbuch (`riffbuch.ts`) ist die einzige
  gespeicherte Hörliste und gehört nur dem Gerät, nie dem Abgleich; Begründung in
  `docs/marke-und-merch.md`.
- **Das Repertoire (`lib/session/repertoire.ts`) verwaltet nur den Lernstand echter Songs,
  keine Noten, und gehört nur dem Gerät.** Echte Songdaten, Tabs und Dateien kommen nie ins
  Repo, auch nicht als Test-Fixture; Begründung in `docs/daten-und-abgleich.md`.
- **Repertoire-Abschnitte sortiert das Schema nach ihrem ersten Takt** (`repertoireSongSchema`);
  wo sie in der Liste stehen, sagt nie, wann sie angelegt wurden; Begründung in
  `docs/daten-und-abgleich.md`.
- **Aus Guitar-Pro-Dateien (`lib/session/repertoire-gp.ts`) wird nur der Kopf gelesen,** nie
  eine Note, und nur beim Anlegen eines Songs; Test-Dateien baut der Test selbst;
  Begründung in `docs/daten-und-abgleich.md`.
- **Das Repertoire reist als eigene Datei (`lib/session/repertoire-datei.ts`).** Einlesen zeigt
  erst die Vorschau, legt nur dazu und ersetzt nie einen neueren Übungsstand; eine kaputte oder
  fremde Datei ändert nichts; Begründung in `docs/daten-und-abgleich.md`.
- **Ein Repertoire-Abschnitt ersetzt die letzte Riff-Runde (`lib/session/repertoire-session.ts`)
  und steht namenlos im Log** (`"repertoire"`, feste Bewertung, nie als sauber gezählt). Wer
  Bewertungen aus dem Log liest, überspringt ihn mit `istRepertoire`; Begründung in
  `docs/session-und-bildschirme.md`.
- **Das Jahresalbum (`lib/session/album.ts`, `/album`) fällt aus Log und Wissens-Log und wird
  nicht gespeichert.** Eine Woche mit Übung ist ein Track, sie gehört zum Jahr ihres
  Donnerstags; keine Spielzeit, kein „Pressen"; nur am Merch-Stand und auf `/album`;
  Begründung in `docs/marke-und-merch.md`.
- **TypeScript bleibt auf 6.** TypeScript 7 ist der Neubau in Go und hat
  keine JavaScript-Schnittstelle; `typescript-eslint` (über
  eslint-config-next) verlangt ausdrücklich unter 6.1, und Next ruft beim
  Bauen die Schnittstelle auf. Der Sprung auf 7 kommt, wenn beide so weit
  sind — nicht vorher.

## Veröffentlichen und Recht

- Neue Tests: die Testzahl im Abzeichen **beider** READMEs nachziehen. Katalog geändert: die Drill-Tabellen in beiden Sprachen. Beide READMEs haben dieselbe Gliederung.
- Alle Drills und Riffs sind **eigene** Übungen — keine abgeschriebenen Tabs, kein Audio geschützter Aufnahmen. Code unter **MIT**, Autor nur **@cyphomat** (kein Klarname, keine E-Mail).
- Ausführlich: `docs/lieferung-und-werkzeugkette.md`.

## Befehle

```bash
pnpm dev      # Entwicklung
pnpm test     # Vitest (Logik in lib/session und lib/audio)
pnpm check    # tsc --noEmit && vitest run && eslint .
pnpm build    # statischer Export nach out/
pnpm audit    # muss leer bleiben, siehe docs/lieferung-und-werkzeugkette.md
```

## Git und GitHub

- Repo mit `add_repo` (access: push) anhängen. Der Klon ist shallow und verfolgt nur main.
- In der Cloud läuft `pnpm install --frozen-lockfile` und danach `pnpm check` ohne Workaround.
- `gh pr create` geht nicht (GraphQL gesperrt). PR per `gh api repos/cyphomat/riffforge/pulls --input datei.json` anlegen.
- Der Stop-Hook meldet fälschlich einen unpushed Branch. `git ls-remote` zeigt den echten Stand.
- Branches löscht GitHub nach dem Merge selbst. Nichts manuell löschen.

## Ablauf pro Etappe

Ein Merge auf `main` deployt sofort (siehe Deployment). Auf PRs läuft keine CI, deshalb muss `pnpm check` vorher lokal grün sein.

1. Bauen, `pnpm check` grün. Neue Tests: Testzahl in beiden READMEs nachziehen.
2. Größere Änderung: PR. Kleinkram (Texte, Tippfehler) bei grünem Check direkt auf main.
3. Ich prüfe das Ergebnis und schreibe "ja".
4. Mit diesem einen "ja": PR mergen (`gh api -X PUT repos/cyphomat/riffforge/pulls/N/merge`). Das deployt. Geht das Mergen mit dem Zugang nicht, kurz sagen, dann merge ich selbst.
5. Ohne dieses "ja" wird nicht gemergt und nicht direkt auf main gepusht.

## Deployment

Statischer Export auf GitHub Pages, per Actions bei Push auf `main`. Pages
liefert unter `/<repo>/` aus:

- Pfade, die **Next erzeugt**, bekommen `basePath` automatisch.
- Pfade, die **zur Laufzeit** entstehen — `audioWorklet.addModule`,
  `serviceWorker.register` — müssen durch `asset()` aus `lib/base-path.ts`.
  Das ist die Stelle, an der es sonst still im Unterverzeichnis danebengreift.

`output: "export"` heißt: keine API-Routen, keine Server-Komponenten mit
Laufzeitlogik, kein `next/image`-Optimizer.

`next.config.mjs` unterdrückt **keine** Fehler mehr. TypeScript- und
ESLint-Fehler brechen den Build — bitte so lassen.

## Weiterlesen — nur bei Bedarf

Die langen Begründungen und Entstehungsgeschichten liegen in `docs/`. Nicht vorab lesen, sondern erst, wenn die Aufgabe das Thema berührt:

- `docs/architektur.md` — jede Datei und ihre Rolle. Lies, wenn du eine Datei suchst oder eine neue anlegst.
- `docs/design-und-themes.md` — Farben und Farbsemantik (Rost/Rot), Kontrast, hell/dunkel, Schriften, Flächen, Metal-Twist-Bauteile, Tailwind 4, Layout ab 900 px. Lies bei CSS, Farben, Schriften, Bauteilen.
- `docs/marke-und-merch.md` — Totenkopf-Zeichen, Wortmarke, Pixelkunst, Merch-Stand, Aufnäher, Tourshirts. Lies bei Logo, Icons, Bildern und allem unter `/merch`.
- `docs/session-und-bildschirme.md` — Tempo, Profil, Drei-Minuten-Grenze, *Heute* und die Ansage, Kalender, Rückblick mit Pult, Abschluss-Zettel. Lies bei `lib/session/builder.ts`, `progress.ts` und diesen Bildschirmen.
- `docs/songs-und-notenschrift.md` — Songs mit Lernziel, Raster-Regel, Notensatz, Wiedergabe und Nachklang, Song-Blöcke, Klang prüfen ohne Browser. Lies bei `song*.ts`, `notensatz.ts`, `noten-view.tsx`, `song-ansicht.tsx`.
- `docs/lead-und-sieben-saiter.md` — Lick-Grammatik, Tabulatur-Umbruch, `/lick`, Sieben-Saiter-Modus. Lies bei `lick.ts`, `lead.ts`, `sieben*`.
- `docs/audio-und-timing.md` — Versatz und Streuung, Einmessen, Figuren, Stimmgerät, Saitenwechsel, offene Punkte. Lies bei allem in `lib/audio/`.
- `docs/wissen-und-theorie.md` — Wissenskarten, FSRS, Griffbrett-Trainer, CAGED, Hörfragen, Dreiklänge. Lies bei `lib/theory/` außer Lick, Songs und Sieben-Saiter.
- `docs/daten-und-abgleich.md` — localStorage, Zod, Abgleich, Löschen, Sicherung, Installieren, Netz-Regel. Lies bei `lib/storage/`, `lib/sync/`, `lib/backup*`.
- `docs/lieferung-und-werkzeugkette.md` — `pnpm audit`, Abhängigkeiten, TypeScript 6, Build-Rechte, Bau-Stempel, Linter, README-Pflege, Lizenz. Lies bei Abhängigkeiten, Workflows, Veröffentlichen.

Pflegeregel: Kommt eine Konvention hinzu, steht ihre Ein-Satz-Regel hier und die Begründung in der passenden docs-Datei.
