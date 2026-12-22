import { buildConfirmationEmail, buildInternalNotificationEmail } from "@/lib/email/impact-build-email-templates";
import { deliverFormEmails, readEmailConfig, type DeliveryResult } from "@/lib/email/deliver-form-emails";
import { buildImpactBuildRecord } from "@/lib/submission-record";
import type { ImpactBuildApplicationValues } from "@/lib/impact-build-schema";

/**
 * Impact Build applications: the full application to CONTACT_TO_EMAIL
 * (Reply-To: the applicant) and an acknowledgement to the applicant. Uses
 * the same sender, inbox and Brevo key as project enquiries.
 */
export async function sendImpactBuildEmails(
  data: ImpactBuildApplicationValues,
  reference: string,
  submittedAt: Date,
): Promise<DeliveryResult> {
  const config = readEmailConfig();
  const record = buildImpactBuildRecord(data, reference, submittedAt);
  return deliverFormEmails({
    logLabel: "Impact Build form",
    config,
    visitor: { email: data.email, name: data.fullName },
    internal: buildInternalNotificationEmail(record),
    acknowledgement: buildConfirmationEmail(record),
    tag: "impact-build",
  });
}
