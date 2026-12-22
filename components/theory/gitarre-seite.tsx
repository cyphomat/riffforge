import Link from "next/link"
import { STEUERUNG, type Steuerung } from "@/lib/theory/gitarre"

function Zeile({ titel, text, ton }: { titel: string; text: string; ton?: string }) {
  return (
    <div>
      <dt className={`font-mono text-[13px] uppercase tracking-[0.08em] ${ton ?? "text-muted"}`}>{titel}</dt>
      <dd className="mt-[2px] text-[14.5px] leading-relaxed text-fg">{text}</dd>
    </div>
  )
}

function Eintrag({ eintrag }: { eintrag: Steuerung }) {
  return (
    <article id={eintrag.id} className="card scroll-mt-24">
      <h2 className="display text-[30px] text-fg">{eintrag.name}</h2>
      <dl className="mt-3 space-y-3">
        <Zeile titel="Wo" text={eintrag.finden} />
        <Zeile titel="Was es tut" text={eintrag.tut} />
        <Zeile titel="Wann" text={eintrag.wann} ton="text-stahl" />
        <Zeile titel="Hörtest" text={eintrag.hoertest} ton="text-akzent" />
      </dl>
    </article>
  )
}

export function GitarreSeite() {
  return (
    <div className="huelle-breit">
      <section className="card winkel mt-6">
        <span className="kicker text-akzent">Wissen</span>
        <h1 className="display mt-2 text-[30px] text-fg sm:text-[40px]">Die Gitarre selbst</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Wozu die Knöpfe und Schalter an der Gitarre da sind und wann du an ihnen drehst. Schau nach, was deine
          hat: nicht jede hat eine Mittelstellung, einen Boost oder einen Killswitch.
        </p>
      </section>

      <div className="mt-8 space-y-4 wide:grid wide:grid-cols-2 wide:items-start wide:gap-x-[26px] wide:gap-y-4 wide:space-y-0">
        {STEUERUNG.map((s) => (
          <Eintrag key={s.id} eintrag={s} />
        ))}
      </div>

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        Danach weiter am Amp:{" "}
        <Link href="/wissen/soundcheck" className="text-stahl underline-offset-2 hover:underline">
          Soundcheck
        </Link>
        .{" "}
        <Link href="/wissen" className="text-stahl underline-offset-2 hover:underline">
          Zurück zu Wissen
        </Link>
      </p>
    </div>
  )
}
