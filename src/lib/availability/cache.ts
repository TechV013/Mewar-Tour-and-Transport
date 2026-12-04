import { getAvailabilityStore } from "./store";
import type { AvailabilitySnapshot } from "./types";

const DEFAULT_TTL_MS = 2000;

let cached: { snapshot: AvailabilitySnapshot; expiresAt: number } | undefined;
let inFlight: Promise<AvailabilitySnapshot> | undefined;

/**
 * Short-lived in-process cache in front of the availability store.
 *
 * Every connected browser holds an open SSE stream, so without this a busy
 * page would issue one database query per client per interval. The TTL is
 * deliberately short: the live stream only needs to notice a publish quickly,
 * and the revision counter makes a stale read cheap to detect.
 */
export async function getAvailabilitySnapshot(
  ttlMs = DEFAULT_TTL_MS,
): Promise<AvailabilitySnapshot> {
  const now = Date.now();
  if (cached && cached.expiresAt > now) return cached.snapshot;

  // Collapse concurrent misses into a single database read.
  if (!inFlight) {
    inFlight = (async () => {
      try {
        const snapshot = await (await getAvailabilityStore()).snapshot();
        cached = { snapshot, expiresAt: Date.now() + ttlMs };
        return snapshot;
      } finally {
        inFlight = undefined;
      }
    })();
  }

  return inFlight;
}

/**
 * Reads only the revision counter. Cheap enough to poll often, and it is the
 * signal the live stream uses to decide whether a full read is needed.
 */
export async function getAvailabilityRevision(): Promise<string> {
  const snapshot = await getAvailabilitySnapshot(1000);
  return snapshot.revision;
}

/** Invalidates the cache after a publish so the next read is immediate. */
export function invalidateAvailabilityCache(): void {
  cached = undefined;
}
