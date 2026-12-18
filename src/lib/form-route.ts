import type { z } from "zod";
import { isRateLimited } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { clientIp, isAllowedOrigin } from "@/lib/request-guards";
import { checkSubmission, claimSubmission, completeSubmission, releaseSubmission } from "@/lib/submission-guard";
import { EmailNotConfiguredError, InternalNotificationError } from "@/lib/email/deliver-form-emails";
import type { FormFailureBody, FormFailureKind, FormSuccessBody } from "@/lib/form-response";
import { siteConfig } from "@/content/site-config";

type BaseFields = { honeypot?: string; turnstileToken?: string; submissionId?: string };

type FormRouteOptions<S extends z.ZodType<BaseFields>> = {
  /** Prefix for server logs, e.g. "Contact form". */
  label: string;
  /** Namespaces the rate limit and duplicate guard, and is the Turnstile `action`. */
  formId: string;
  /** "enquiry" or "application", for visitor-facing messages. */
  noun: string;
  schema: S;
  maxBodyBytes: number;
  rateLimit?: { windowMs?: number; maxRequests?: number };
  /** Optional early refusal (e.g. applications closed). Return a log reason to block. */
  refuse?: () => string | null;
  /** Sends the emails. Throws on internal-notification failure. */
  deliver: (data: z.infer<S>) => Promise<Omit<FormSuccessBody, "ok">>;
};

function failure(status: number, kind: FormFailureKind, message: string, extra?: Partial<FormFailureBody>) {
  return Response.json({ ok: false, kind, message, ...extra } satisfies FormFailureBody, { status });
}

/**
 * The shared pipeline behind /api/contact and /api/impact-build:
 *
 *   origin → open-check → rate limit → size → JSON → honeypot → schema
 *   → duplicate guard → Turnstile (Siteverify) → email delivery
 *
 * Only a delivered internal notification produces `ok: true`. No secret,
 * token or submitted content is ever logged.
 */
export async function handleFormSubmission<S extends z.ZodType<BaseFields>>(
  request: Request,
  options: FormRouteOptions<S>,
): Promise<Response> {
  const { label, formId, noun } = options;
  const fallback = `Please try again, or email us at ${siteConfig.email}.`;
  const blocked = (status: number, log: string) => {
    console.warn(`${label}: request blocked (${log})`);
    return failure(status, "blocked", `We couldn't send your ${noun}. ${fallback}`);
  };

  if (!isAllowedOrigin(request)) return blocked(403, "origin mismatch");

  const refusal = options.refuse?.();
  if (refusal) return blocked(403, refusal);

  const ip = clientIp(request);
  if (isRateLimited(`${formId}:${ip}`, options.rateLimit)) {
    console.warn(`${label}: request blocked (rate limited)`);
    return failure(
      429,
      "rate-limited",
      `Too many attempts in a short time. Please wait a few minutes, or email us at ${siteConfig.email}.`,
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > options.maxBodyBytes) return blocked(413, "payload too large");

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > options.maxBodyBytes) return blocked(413, "payload too large");
    raw = JSON.parse(text);
  } catch {
    return blocked(400, "invalid JSON");
  }

  if (typeof raw === "object" && raw !== null && "honeypot" in raw && (raw as { honeypot?: unknown }).honeypot) {
    return blocked(400, "honeypot triggered");
  }

  const parsed = options.schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !(key in fieldErrors)) fieldErrors[key] = issue.message;
    }
    return failure(422, "validation", "Please check the highlighted fields.", { fieldErrors });
  }

  const data = parsed.data;

  // Checked before Turnstile: a repeat of a delivered submission carries a
  // token Cloudflare has already consumed, and should still get its success.
  const guardKey = data.submissionId ? `${formId}:${data.submissionId}` : null;
  if (guardKey) {
    const previous = checkSubmission<Omit<FormSuccessBody, "ok">>(guardKey);
    if (previous.state === "done") {
      return Response.json({ ok: true, ...previous.result, duplicate: true } satisfies FormSuccessBody);
    }
    if (previous.state === "in-flight") {
      return failure(409, "in-progress", `Your ${noun} is already being sent. Please wait a moment.`);
    }
  }

  const turnstile = await verifyTurnstileToken(data.turnstileToken ?? "", ip, { expectedAction: formId });
  if (!turnstile.passed) {
    const codes = turnstile.errorCodes?.length ? ` [${turnstile.errorCodes.join(",")}]` : "";
    if (turnstile.reason === "not-configured") {
      console.error(`${label}: TURNSTILE_SECRET_KEY is not set; submissions are refused until it is configured`);
      return failure(
        503,
        "verification-unavailable",
        `Our security check is temporarily unavailable. Please email your ${noun} to ${siteConfig.email}.`,
      );
    }
    if (turnstile.reason === "unavailable") {
      console.error(`${label}: Turnstile Siteverify unavailable${codes}`);
      return failure(
        503,
        "verification-unavailable",
        `We couldn't complete the security check just now. Please try again, or email us at ${siteConfig.email}.`,
      );
    }
    console.warn(`${label}: Turnstile verification failed (${turnstile.reason})${codes}`);
    return failure(
      400,
      "verification",
      "The security check has expired or couldn't be confirmed. Please complete it again and resend.",
    );
  }

  if (guardKey && !claimSubmission(guardKey)) {
    return failure(409, "in-progress", `Your ${noun} is already being sent. Please wait a moment.`);
  }

  try {
    const result = await options.deliver(data);
    if (guardKey) completeSubmission(guardKey, result);
    return Response.json({ ok: true, ...result } satisfies FormSuccessBody);
  } catch (error) {
    if (guardKey) releaseSubmission(guardKey);
    if (error instanceof EmailNotConfiguredError) {
      console.error(`${label}: email delivery is not configured (check ${error.missing.join(", ")})`);
    } else if (error instanceof InternalNotificationError) {
      console.error(`${label}: internal notification failed (${error.detail})`);
    } else {
      console.error(`${label}: unexpected delivery error (${error instanceof Error ? error.name : "unknown"})`);
    }
    return failure(502, "delivery", `We couldn't send your ${noun}. ${fallback}`);
  }
}
