import { sendBrevoEmail, describeEmailError, type EmailAddress } from "@/lib/email/brevo-client";
import type { EmailContent } from "@/lib/email/template-helpers";
import { siteConfig } from "@/content/site-config";

/** Missing or malformed BREVO_API_KEY / CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL. */
export class EmailNotConfiguredError extends Error {
  readonly missing: string[];

  constructor(missing: string[]) {
    super(`Email delivery is not configured: ${missing.join(", ")}.`);
    this.name = "EmailNotConfiguredError";
    this.missing = missing;
  }
}

/** The internal notification failed, so the submission did not reach Kipeo. */
export class InternalNotificationError extends Error {
  readonly detail: string;

  constructor(detail: string) {
    super(`Internal notification failed (${detail}).`);
    this.name = "InternalNotificationError";
    this.detail = detail;
  }
}

export type EmailConfig = { fromEmail: string; fromName: string; toEmail: string };

const SIMPLE_EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;

/**
 * Reads the delivery settings from the environment. Names, never values,
 * are reported when something is missing or malformed.
 *
 *   BREVO_API_KEY       server-only Brevo key
 *   CONTACT_FROM_EMAIL  verified Brevo sender (hello@kipeodigital.com)
 *   CONTACT_TO_EMAIL    inbox for notifications (hello@kipeodigital.com)
 *   CONTACT_FROM_NAME   sender display name (defaults to "Kipeo Digital")
 */
export function readEmailConfig(): EmailConfig {
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() ?? "";
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() ?? "";
  const missing: string[] = [];
  if (!process.env.BREVO_API_KEY?.trim()) missing.push("BREVO_API_KEY");
  if (!SIMPLE_EMAIL.test(fromEmail)) missing.push("CONTACT_FROM_EMAIL");
  if (!SIMPLE_EMAIL.test(toEmail)) missing.push("CONTACT_TO_EMAIL");
  if (missing.length > 0) throw new EmailNotConfiguredError(missing);

  return { fromEmail, toEmail, fromName: process.env.CONTACT_FROM_NAME?.trim() || siteConfig.name };
}

export type DeliveryResult = {
  /** Always true when this resolves: the internal notification was accepted by Brevo. */
  internalSent: true;
  /** Whether the visitor's acknowledgement was accepted by Brevo. */
  acknowledgementSent: boolean;
};

/**
 * Sends the internal notification first, then the visitor's acknowledgement.
 *
 * The internal notification is what delivers the submission to Kipeo, so its
 * failure throws `InternalNotificationError` and the route reports failure.
 * Once it has been accepted the submission counts as received: an
 * acknowledgement failure is logged and reported as `acknowledgementSent:
 * false`, never as a failed submission, so the visitor isn't asked to send
 * something Kipeo already has.
 */
export async function deliverFormEmails({
  logLabel,
  config,
  visitor,
  internal,
  acknowledgement,
  tag,
}: {
  logLabel: string;
  config: EmailConfig;
  visitor: EmailAddress;
  internal: EmailContent;
  acknowledgement: EmailContent;
  tag: string;
}): Promise<DeliveryResult> {
  const sender = { email: config.fromEmail, name: config.fromName };

  try {
    await sendBrevoEmail({
      sender,
      to: [{ email: config.toEmail, name: config.fromName }],
      replyTo: visitor,
      subject: internal.subject,
      htmlContent: internal.html,
      textContent: internal.text,
      tags: [tag, "internal"],
    });
  } catch (error) {
    throw new InternalNotificationError(describeEmailError(error));
  }

  try {
    await sendBrevoEmail({
      sender,
      to: [visitor],
      replyTo: { email: config.toEmail, name: config.fromName },
      subject: acknowledgement.subject,
      htmlContent: acknowledgement.html,
      textContent: acknowledgement.text,
      tags: [tag, "acknowledgement"],
    });
    return { internalSent: true, acknowledgementSent: true };
  } catch (error) {
    console.error(`${logLabel}: internal notification sent, acknowledgement failed (${describeEmailError(error)})`);
    return { internalSent: true, acknowledgementSent: false };
  }
}
