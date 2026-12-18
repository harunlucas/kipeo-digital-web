import type { ContactFormValues } from "@/lib/contact-schema";
import { enquiryServiceLabels } from "@/content/enquiry";
import { escapeHtml } from "@/lib/escape-html";
import {
  calloutHtml,
  detailsTableHtml,
  detailsText,
  emailLayout,
  footerText,
  formatSubmittedAt,
  linkHtml,
  longAnswerHtml,
  paragraphHtml,
  sectionHeadingHtml,
  sectionText,
  type EmailContent,
} from "@/lib/email/template-helpers";
import { sanitizeHeaderText } from "@/lib/email/header-safety";
import { siteConfig } from "@/content/site-config";

export type { EmailContent };

function serviceLabel(data: ContactFormValues): string {
  return data.service ? enquiryServiceLabels[data.service] : "";
}

/**
 * Sent to Kipeo. The outer email's Reply-To is the enquirer's validated
 * address, so replying goes straight to them.
 */
export function buildInternalNotificationEmail(data: ContactFormValues, submittedAt: Date): EmailContent {
  const service = serviceLabel(data);
  const subject = sanitizeHeaderText(
    `New Project Enquiry | ${service || "Service not selected"} | ${data.fullName}`,
  );

  const rows: [string, string][] = [
    ["Name", data.fullName],
    ["Email", data.email],
    ["Service of interest", service || "Not selected"],
    ["Submitted", formatSubmittedAt(submittedAt)],
  ];

  const html = emailLayout({
    title: "New project enquiry",
    preheader: `${data.fullName}${service ? ` · ${service}` : ""}`,
    bodyHtml: [
      paragraphHtml(`Reply to this email to respond to ${escapeHtml(data.fullName)} directly.`, { muted: true, small: true }),
      sectionHeadingHtml("Contact"),
      detailsTableHtml(rows),
      sectionHeadingHtml("Project details"),
      longAnswerHtml("In their words", data.projectSummary),
    ].join(""),
  });

  const text = [
    "New project enquiry",
    "Reply to this email to respond to the enquirer directly.",
    sectionText("Contact"),
    detailsText(rows),
    sectionText("Project details"),
    data.projectSummary,
    "",
    footerText(),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Sent to the enquirer. Warm and plain; no promised response time and no
 * marketing-subscription language.
 */
export function buildConfirmationEmail(data: ContactFormValues): EmailContent {
  const service = serviceLabel(data);
  const subject = `We've received your enquiry | ${siteConfig.name}`;
  const firstName = data.fullName.split(/\s+/)[0] || data.fullName;

  const html = emailLayout({
    title: "We've received your enquiry",
    preheader: `Thank you for getting in touch with ${siteConfig.name}.`,
    bodyHtml: [
      paragraphHtml(`Hello ${escapeHtml(firstName)},`),
      paragraphHtml(
        `Thank you for getting in touch with ${escapeHtml(siteConfig.name)}. Your enquiry has reached our team, and we'll read it carefully and reply to this email address.`,
      ),
      paragraphHtml(
        "The first conversation is free. If the project is a good fit, we'll follow it with a written proposal, also without obligation.",
      ),
      sectionHeadingHtml("What you sent us"),
      detailsTableHtml([["Service of interest", service || "Not selected"]]),
      longAnswerHtml("Project details", data.projectSummary),
      calloutHtml(
        `Want to add something? Simply reply to this email, call ${linkHtml(siteConfig.phoneHref, siteConfig.phone)} or ${linkHtml(siteConfig.whatsappHref, "message us on WhatsApp")}.`,
      ),
      paragraphHtml(`Warm regards,<br>The ${escapeHtml(siteConfig.name)} team`),
    ].join(""),
  });

  const text = [
    `Hello ${firstName},`,
    "",
    `Thank you for getting in touch with ${siteConfig.name}. Your enquiry has reached our team, and we'll read it carefully and reply to this email address.`,
    "",
    "The first conversation is free. If the project is a good fit, we'll follow it with a written proposal, also without obligation.",
    sectionText("What you sent us"),
    `Service of interest: ${service || "Not selected"}`,
    "",
    "Project details:",
    data.projectSummary,
    "",
    `Want to add something? Simply reply to this email, call ${siteConfig.phone} or message us on WhatsApp: ${siteConfig.whatsappHref}`,
    "",
    "Warm regards,",
    `The ${siteConfig.name} team`,
    "",
    footerText(),
  ].join("\n");

  return { subject, html, text };
}
