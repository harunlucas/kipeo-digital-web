/**
 * Duplicate-submission guard, keyed by a per-form-session `submissionId`
 * that the browser generates and reuses until a send succeeds.
 *
 * - While a submission is being processed, a second request with the same
 *   id is refused as "in-flight" (double clicks, two tabs).
 * - Once a submission has been delivered, a repeat with the same id gets
 *   the original success back without sending anything again. This covers
 *   the case where the email went out but the response never reached the
 *   browser, and the visitor pressed "Try again".
 *
 * In-memory, like the rate limiter: each serverless instance has its own
 * map, so it is a best-effort layer alongside the client's own
 * double-submit lock, not a hard guarantee.
 */
const TTL_MS = 30 * 60 * 1000;
const MAX_ENTRIES = 1_000;

type Entry<T> = { state: "in-flight"; expiresAt: number } | { state: "done"; result: T; expiresAt: number };

const entries = new Map<string, Entry<unknown>>();

function sweep(now: number) {
  for (const [key, entry] of entries) {
    if (entry.expiresAt <= now) entries.delete(key);
  }
  // Oldest first (Map keeps insertion order), if something floods the map.
  while (entries.size > MAX_ENTRIES) {
    const oldest = entries.keys().next().value;
    if (oldest === undefined) break;
    entries.delete(oldest);
  }
}

export type SubmissionStatus<T> = { state: "new" } | { state: "in-flight" } | { state: "done"; result: T };

/** Looks up a submission without changing anything. */
export function checkSubmission<T>(key: string): SubmissionStatus<T> {
  const now = Date.now();
  sweep(now);
  const entry = entries.get(key) as Entry<T> | undefined;
  if (!entry) return { state: "new" };
  return entry.state === "done" ? { state: "done", result: entry.result } : { state: "in-flight" };
}

/** Marks a submission as being processed. Returns false if it already is, or is done. */
export function claimSubmission(key: string): boolean {
  const now = Date.now();
  sweep(now);
  if (entries.has(key)) return false;
  entries.set(key, { state: "in-flight", expiresAt: now + TTL_MS });
  return true;
}

/** Records a delivered submission so a repeat returns the same result. */
export function completeSubmission<T>(key: string, result: T): void {
  entries.set(key, { state: "done", result, expiresAt: Date.now() + TTL_MS });
}

/** Releases a claim after a failure, so the visitor can try again. */
export function releaseSubmission(key: string): void {
  const entry = entries.get(key);
  if (entry?.state === "in-flight") entries.delete(key);
}

/** Test helper. */
export function resetSubmissionGuard(): void {
  entries.clear();
}
