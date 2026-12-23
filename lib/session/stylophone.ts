import type { Geraet } from "@/lib/theory/tasten"
import { drillsFuer } from "./drills-stylophone"
import { rangfolge, toBlock, type BuildOptions } from "./builder"
import type { PracticeLog, SessionPlan } from "./types"

/**
 * The Stylophone mode: its own catalogue and entrance, the same log. Three
 * blocks like the seven-string mode, and no guitar roulette.
 */
const AUFWAERMEN_SEKUNDEN = 120
const BLOCK_SEKUNDEN = 180

export function buildStylophoneSession(
  log: PracticeLog,
  geraet: Geraet,
  options: BuildOptions = {},
): SessionPlan {
  const katalog = drillsFuer(geraet)
  const now = options.now ?? new Date()
  const random = options.random ?? Math.random
  const profile = options.profile ?? null
  const waehle = (kind: "warmup" | "technique" | "riff") =>
    rangfolge(katalog, kind, log, now, random, profile)[0]

  const blocks = [
    toBlock(waehle("warmup"), log, AUFWAERMEN_SEKUNDEN, 1, 1, profile),
    toBlock(waehle("technique"), log, BLOCK_SEKUNDEN, 1, 1, profile),
    toBlock(waehle("riff"), log, BLOCK_SEKUNDEN, 1, 1, profile),
  ]
  return { blocks, totalSeconds: blocks.reduce((summe, block) => summe + block.seconds, 0) }
}

/** The most pressing exercise not yet played, or the most pressing one again. */
export function naechsterStylophoneBlock(
  log: PracticeLog,
  gespielteIds: string[],
  geraet: Geraet,
  options: BuildOptions = {},
): SessionPlan["blocks"][number] {
  const now = options.now ?? new Date()
  const random = options.random ?? Math.random
  const profile = options.profile ?? null
  const kandidaten = [
    ...rangfolge(drillsFuer(geraet), "technique", log, now, random, profile),
    ...rangfolge(drillsFuer(geraet), "riff", log, now, random, profile),
  ]
  const offen = kandidaten.find((drill) => !gespielteIds.includes(drill.id)) ?? kandidaten[0]
  return toBlock(offen, log, BLOCK_SEKUNDEN, 1, 1, profile)
}
