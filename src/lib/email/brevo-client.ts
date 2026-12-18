import { sanitizeHeaderText } from "@/lib/email/header-safety";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const BREVO_TIMEOUT_MS = 10_000;

export type EmailAddress = { email: string; name?: string };

export type BrevoEmailPayload = {
  sender: EmailAddress;
  to: EmailAddress[];
  replyTo?: EmailAddress;
  subject: string;
  htmlContent: string;
  textContent: string;
  tags?: string[];
};

export class BrevoConfigError extends Error {}

/**
 * A send Brevo didn't accept. `status` is the HTTP status (0 for a network
 * failure or timeout) and `code` is Brevo's own error code when it gave one
 * (e.g. `unauthorized`, `invalid_parameter`). Neither ever carries the API key.
 */
export class BrevoDeliveryError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "BrevoDeliveryError";
    this.status = status;
    this.code = code;
  }
}

function cleanAddress(address: EmailAddress): EmailAddress {
  const name = address.name ? sanitizeHeaderText(address.name, 120) : "";
  return name ? { email: address.email.trim(), name } : { email: address.email.trim() };
}

/**
 * Thin wrapper over Brevo's transactional email HTTP API (no SDK). Every
 * header-bound value (subject, display names) is stripped of line breaks
 * and control characters before it leaves, as defence in depth against
 * header injection; addresses are already validated by the form schemas.
 */
export async function sendBrevoEmail(payload: BrevoEmailPayload): Promise<{ messageId?: string }> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new BrevoConfigError("BREVO_API_KEY is not configured.");

  const body = {
    sender: cleanAddress(payload.sender),
    to: payload.to.map(cleanAddress),
    ...(payload.replyTo ? { replyTo: cleanAddress(payload.replyTo) } : {}),
    subject: sanitizeHeaderText(payload.subject, 200),
    htmlContent: payload.htmlContent,
    textContent: payload.textContent,
    ...(payload.tags?.length ? { tags: payload.tags } : {}),
  };

  let response: Response;
  try {
    response = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    throw new BrevoDeliveryError(timedOut ? "Brevo request timed out." : "Brevo could not be reached.", 0, timedOut ? "timeout" : "network-error");
  }

  const result = (await response.json().catch(() => null)) as { code?: unknown; messageId?: unknown } | null;

  if (!response.ok) {
    const code = typeof result?.code === "string" ? result.code : undefined;
    throw new BrevoDeliveryError(`Brevo responded with status ${response.status}.`, response.status, code);
  }

  return { messageId: typeof result?.messageId === "string" ? result.messageId : undefined };
}

/** A log-safe one-line description of a send failure: no key, no addresses. */
export function describeEmailError(error: unknown): string {
  if (error instanceof BrevoConfigError) return "Brevo not configured (BREVO_API_KEY missing)";
  if (error instanceof BrevoDeliveryError) return `status=${error.status}${error.code ? ` code=${error.code}` : ""}`;
  return error instanceof Error ? error.name : "unknown error";
}
