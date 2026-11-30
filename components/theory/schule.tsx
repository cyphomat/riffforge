import Link from "next/link"
import { ARTEN, SCHULE_UEBERSICHT, lektionenDerArt } from "@/lib/theory/schule"

const extern = { target: "_blank", rel: "noopener noreferrer" } as const

export function Schule() {
  return (
    <div className="huelle-breit">
      <section className="card winkel mt-6">
        <span className="kicker text-akzent">Wissen</span>
        <h1 className="display mt-2 text-[30px] text-fg sm:text-[40px]">Die Schule</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          Nachsitzen für Langhaarige: Lektionen aus der Reihe „ESP School of Metal Guitar“ mit Jamie Hunt und
          Pat Heath, auf Englisch. Auf jeder Seite liegen ein Video, Tabs als PDF und ein Backing Track.
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-dim">
          Die Links verlassen Riffforge und brauchen Netz. Nichts davon zählt für Log, Rang oder Wochengegner.
        </p>
      </section>

      {ARTEN.map((art) => (
        <section key={art.value}>
          <h2 className="rule mb-3 mt-8">{art.label}</h2>
          <ul className="space-y-[9px] wide:grid wide:grid-cols-2 wide:gap-x-[26px] wide:gap-y-[9px] wide:space-y-0">
            {lektionenDerArt(art.value).map((lektion) => (
              <li key={lektion.id}>
                <a href={lektion.url} className="btn btn-ghost btn-small w-full" {...extern}>
                  {lektion.name} <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-6 text-[13px] leading-relaxed text-dim">
        Video, Tabs und Tracks gehören ihren Urhebern und liegen nur bei{" "}
        <a href={SCHULE_UEBERSICHT} className="text-stahl underline-offset-2 hover:underline" {...extern}>
          ESP
        </a>
        . Riffforge hat mit ESP nichts zu tun.{" "}
        <Link href="/wissen" className="text-stahl underline-offset-2 hover:underline">
          Zurück zu Wissen
        </Link>
      </p>
    </div>
  )
}
