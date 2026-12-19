import { buildConfirmationEmail, buildInternalNotificationEmail } from "@/lib/email/contact-email-templates";
import { deliverFormEmails, readEmailConfig, type DeliveryResult } from "@/lib/email/deliver-form-emails";
import type { ContactFormValues } from "@/lib/contact-schema";

/**
 * Project enquiries, from both the /contact form and the Start a Project
 * panel: an internal notification to CONTACT_TO_EMAIL (Reply-To: the
 * enquirer) and an acknowledgement to the enquirer. See
 * `deliverFormEmails` for how the two failures are told apart.
 */
export async function sendContactEmails(data: ContactFormValues, submittedAt: Date): Promise<DeliveryResult> {
  const config = readEmailConfig();
  return deliverFormEmails({
    logLabel: "Contact form",
    config,
    visitor: { email: data.email, name: data.fullName },
    internal: buildInternalNotificationEmail(data, submittedAt),
    acknowledgement: buildConfirmationEmail(data),
    tag: "project-enquiry",
  });
}
