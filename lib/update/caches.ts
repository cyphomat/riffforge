/**
 * Whether a cache belongs to Riffforge.
 *
 * All apps under one origin (github.io) share the cache storage. Clearing
 * everything would take the offline shell away from the app next door, so only
 * our own names may go. `public/sw.js` is no module and carries the same rule
 * itself; `caches.test.ts` holds both to it.
 */
export function isOwnCache(name: string): boolean {
  return name.startsWith("mga-")
}
