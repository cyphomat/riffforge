import { z } from "zod"
import { GERAETE, type Geraet, type Regler } from "@/lib/theory/soundcheck"

/**
 * Mein Rig: welche der Soundcheck-Geräte Daniel wirklich hat, und wie sie heißen.
 *
 * Nur Geräte und Namen, keine Reglerstellungen: der Soundcheck bleibt bei
 * Ohr-Regeln statt Zahlen. Ein leeres Rig heißt „noch nichts eingetragen“ und
 * zeigt alles wie bisher.
 */

export const MAX_NAME = 24

const GERAET_WERTE = GERAETE.map((g) => g.value) as [Geraet, ...Geraet[]]

export const rigSchema = z
  .array(
    z.object({
      geraet: z.enum(GERAET_WERTE),
      /** Leer erlaubt: „ich habe einen Amp“ reicht. */
      name: z.string().trim().max(MAX_NAME),
    }),
  )
  .max(GERAETE.length)
  .refine((liste) => new Set(liste.map((e) => e.geraet)).size === liste.length, "Gerät doppelt")

export type Rig = z.infer<typeof rigSchema>

export const LEERES_RIG: Rig = []

/** Setzt ein Gerät ein oder nimmt es heraus; die Reihenfolge folgt `GERAETE`. */
export function geraetSetzen(rig: Rig, geraet: Geraet, da: boolean, name = ""): Rig {
  const rest = rig.filter((e) => e.geraet !== geraet)
  const neu = da ? [...rest, { geraet, name: name.trim().slice(0, MAX_NAME) }] : rest
  return GERAETE.flatMap((g) => neu.filter((e) => e.geraet === g.value))
}

export function hatGeraet(rig: Rig, geraet: Geraet): boolean {
  return rig.some((e) => e.geraet === geraet)
}

/** Wird ein Gerät gezeigt? Ohne Eintrag im Rig: alle. */
export function zeigeGeraet(rig: Rig, geraet: Geraet): boolean {
  return rig.length === 0 || hatGeraet(rig, geraet)
}

/** „Amp“ oder „Amp · Peavey 6505“. */
export function geraetTitel(rig: Rig, geraet: Geraet): string {
  const label = GERAETE.find((g) => g.value === geraet)!.label
  const name = rig.find((e) => e.geraet === geraet)?.name
  return name ? `${label} · ${name}` : label
}

export function reglerImRig(rig: Rig, regler: Regler[]): Regler[] {
  return regler.filter((r) => zeigeGeraet(rig, r.geraet))
}
