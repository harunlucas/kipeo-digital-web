const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const VERIFY_TIMEOUT_MS = 8_000;

export type TurnstileFailureReason =
  /** Production without `TURNSTILE_SECRET_KEY`: fails closed, never skipped. */
  | "not-configured"
  | "missing-token"
  /** Cloudflare rejected the token (invalid, expired or already used). */
  | "rejected"
  /** Cloudflare could not be reached, timed out or answered with an error. */
  | "unavailable";

export type TurnstileCheck =
  | { passed: true; skipped?: boolean }
  | { passed: false; reason: TurnstileFailureReason; errorCodes?: string[] };

/**
 * Whether a submission must carry a verified Turnstile token.
 *
 * Required in every production build (`NODE_ENV=production`), which covers
 * Vercel Production and Preview and a local `next start`. There is no
 * production opt-out: a missing secret makes the check fail closed rather
 * than letting submissions through. Only `next dev` (and tests) may run
 * without keys, so the forms can be worked on offline.
 *
 * Previews and local production builds can use Cloudflare's published
 * testing keys — see docs/contact-form-setup.md.
 */
export function isTurnstileRequired(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Verifies a Turnstile token with Cloudflare's Siteverify endpoint. Tokens
 * are single-use: once this has been called with a token, that token cannot
 * be verified again, so the client must fetch a fresh one before any retry.
 *
 * Never logs or returns the secret or the token.
 */
export async function verifyTurnstileToken(
  token: string,
  remoteIp: string,
  options: { expectedAction?: string } = {},
): Promise<TurnstileCheck> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return isTurnstileRequired() ? { passed: false, reason: "not-configured" } : { passed: true, skipped: true };
  }

  if (!token) return { passed: false, reason: "missing-token" };

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp && remoteIp !== "unknown") body.set("remoteip", remoteIp);

  let result: { success?: boolean; action?: string; "error-codes"?: unknown };
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return { passed: false, reason: "unavailable", errorCodes: [`http-${response.status}`] };
    result = (await response.json()) as typeof result;
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return { passed: false, reason: "unavailable", errorCodes: [timedOut ? "timeout" : "network-error"] };
  }

  const errorCodes = Array.isArray(result["error-codes"])
    ? result["error-codes"].filter((code): code is string => typeof code === "string")
    : [];

  if (!result.success) {
    // `internal-error` is Cloudflare's own fault: worth a retry, not the visitor's.
    const reason = errorCodes.includes("internal-error") ? "unavailable" : "rejected";
    return { passed: false, reason, errorCodes };
  }

  // The widget sets `action` per form, so a token issued for one form can't
  // be replayed against the other. Cloudflare's testing keys return no
  // action, so only a present-but-different action is treated as a mismatch.
  if (options.expectedAction && result.action && result.action !== options.expectedAction) {
    return { passed: false, reason: "rejected", errorCodes: ["action-mismatch"] };
  }

  return { passed: true };
}
