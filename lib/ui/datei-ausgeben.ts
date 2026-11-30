/**
 * Handing a file to the person: through the system share sheet on phones and
 * tablets, as a plain download everywhere else. The share sheet is how a file
 * reaches iCloud Drive, Google Drive or Dropbox without the app knowing any of
 * them, and the way out of an installed web app on iPhone and iPad.
 */

export type Ausgabe = "geteilt" | "geladen" | "abgebrochen"

/** Touch devices that accept this file in their share sheet. Browser only. */
export function teilbar(datei: File): boolean {
  return window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [datei] }))
}

function herunterladen(datei: File) {
  const url = URL.createObjectURL(datei)
  const link = document.createElement("a")
  link.href = url
  link.download = datei.name
  link.click()
  // Revoke only once the browser has taken the download over.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Call it straight from the tap, with the file already built: iOS only opens
 * the share sheet then. A refused share (Android may reject the file type)
 * falls back to the download.
 */
export async function gibDatei(datei: File): Promise<Ausgabe> {
  if (teilbar(datei)) {
    try {
      await navigator.share({ files: [datei] })
      return "geteilt"
    } catch (grund) {
      // Closing the sheet is a decision, not a failure.
      if (grund instanceof Error && grund.name === "AbortError") return "abgebrochen"
    }
  }
  herunterladen(datei)
  return "geladen"
}
