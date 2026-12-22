/**
 * The JSON contract between the form API routes and the forms. Shared by
 * both sides so each failure `kind` maps to one clear message in the UI.
 */
export type FormSuccessBody = {
  ok: true;
  /** Whether the visitor's acknowledgement email was accepted for delivery. */
  acknowledgementSent: boolean;
  /** The submission reference (`KD-…` enquiry, `KIB-…` application), as quoted in both emails. */
  reference?: string;
  /** True when this repeats a submission that had already been delivered. */
  duplicate?: boolean;
};

export type FormFailureKind =
  /** Field errors: `fieldErrors` names each field. */
  | "validation"
  /** The Turnstile token was missing, expired, used or rejected: get a new one and resend. */
  | "verification"
  /** Turnstile could not be checked (Cloudflare unreachable or not configured). */
  | "verification-unavailable"
  /** Too many attempts from this address. */
  | "rate-limited"
  /** The same submission is already being processed. */
  | "in-progress"
  /** The internal notification email could not be sent: nothing was received. */
  | "delivery"
  /** Rejected outright (origin, size, honeypot, malformed request, form closed). */
  | "blocked";

export type FormFailureBody = {
  ok: false;
  kind: FormFailureKind;
  message: string;
  fieldErrors?: Record<string, string>;
};

export type FormResponseBody = FormSuccessBody | FormFailureBody;

/** Pattern for the browser-generated `submissionId` (a UUID). */
export const SUBMISSION_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

/** A fresh id for one attempt-until-success of a form. */
export function newSubmissionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Reads a response body defensively: anything unexpected becomes `null`. */
export function parseFormResponse(value: unknown): FormResponseBody | null {
  if (typeof value !== "object" || value === null || !("ok" in value)) return null;
  return value as FormResponseBody;
}
