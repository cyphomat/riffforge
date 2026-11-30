import { z } from "zod"

/**
 * "Die Schule": a reading list of lessons that live elsewhere.
 *
 * Only a name and the address of the lesson page. Tabs, audio and video belong
 * to their publisher: nothing of them is copied here, and no link goes straight
 * to a file. Names are spelled as ESP spells them.
 */

const BASIS = "https://www.espguitars.com/videos"

export const SCHULE_UEBERSICHT = `${BASIS}?categories=esp-school-of-metal-guitar`

export const lektionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  art: z.enum(["stil", "band"]),
  /** The lesson page, never a download. */
  url: z.string().regex(/^https:\/\/www\.espguitars\.com\/videos\/\d+$/),
})

export type Lektion = z.infer<typeof lektionSchema>

export const ARTEN: readonly { value: Lektion["art"]; label: string }[] = [
  { value: "stil", label: "Stile" },
  { value: "band", label: "Im Stil von" },
]

const lektion = (id: string, name: string, art: Lektion["art"], nummer: number): Lektion => ({
  id,
  name,
  art,
  url: `${BASIS}/${nummer}`,
})

/** In the order ESP published them. */
export const LEKTIONEN: readonly Lektion[] = [
  lektion("black-metal", "Black Metal", "stil", 2046667),
  lektion("def-leppard", "Def Leppard", "band", 2046687),
  lektion("groove-metal", "Groove Metal", "stil", 2046705),
  lektion("prog-metal", "Prog Metal", "stil", 2046732),
  lektion("queensryche", "Queensrÿche", "band", 2046780),
  lektion("thrash-metal", "Thrash Metal", "stil", 2046806),
  lektion("gojira", "Gojira", "band", 2048328),
  lektion("ozzy-zakk", "Ozzy, Zakk-Ära", "band", 2048344),
  lektion("judas-priest", "Judas Priest", "band", 2048353),
  lektion("pantera", "Pantera", "band", 2048360),
  lektion("death", "Death", "band", 2048381),
  lektion("slayer", "Slayer", "band", 2048406),
  lektion("architects", "Architects", "band", 2049239),
  lektion("children-of-bodom", "Children of Bodom", "band", 2049258),
  lektion("enter-shikari", "Enter Shikari", "band", 2049260),
  lektion("gojira-einfluesse", "Gojira, Einflüsse", "band", 2049276),
]

export const lektionenDerArt = (art: Lektion["art"]): Lektion[] => LEKTIONEN.filter((l) => l.art === art)
