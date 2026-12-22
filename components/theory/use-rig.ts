"use client"

import { useEffect, useState } from "react"
import { LEERES_RIG, type Rig } from "@/lib/session/rig"
import { rig as ladeRig } from "@/lib/storage/lokal"

/**
 * Das gespeicherte Rig. Erst nach dem Mount gelesen: die Seite wird statisch
 * gebaut und kennt das Rig nicht, ein früheres Lesen gäbe einen Hydration-Fehler.
 */
export function useRig(): Rig {
  const [rig, setRig] = useState<Rig>(LEERES_RIG)
  useEffect(() => setRig(ladeRig()), [])
  return rig
}
