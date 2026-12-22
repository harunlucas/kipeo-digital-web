import { escapeHtml } from "@/lib/escape-html";
import {
  buttonHtml,
  contactOptionsHtml,
  contactOptionsText,
  detailsTableHtml,
  detailsText,
  emailColors,
  emailLayout,
  footerText,
  formatSubmissionTimes,
  longAnswerHtml,
  messageHtml,
  panelHtml,
  paragraphHtml,
  referenceChipHtml,
  sectionHeadingHtml,
  sectionText,
  signOffHtml,
  signOffText,
  spacerHtml,
  type DetailRow,
  type EmailContent,
} from "@/lib/email/template-helpers";
import { greetingLine } from "@/lib/email/greeting-name";
import { sanitizeHeaderText } from "@/lib/email/header-safety";
import { submissionSourceLabels, type ProjectEnquiryRecord } from "@/lib/submission-record";
import { siteConfig } from "@/content/site-config";

export type { EmailContent };

/** Short source tag for the internal subject line, so the inbox tells the forms apart. */
const subjectSourceTag: Record<ProjectEnquiryRecord["source"], string> = {
  "contact-page": " (Contact page)",
  "start-project-panel": " (Start a Project)",
  "impact-build-form": "",
  unknown: "",
};

/**
 * Sent to Kipeo, laid out for reviewing a lead quickly: the service first,
 * then who, when and where from, then the message exactly as written. The
 * outer email's Reply-To is the enquirer's validated address (see
 * deliver-form-emails.ts), so replying goes straight to them; the button
 * does the same with the reference in the subject.
 */
export function buildInternalNotificationEmail(record: ProjectEnquiryRecord): EmailContent {
  const { reference, contact } = record;
  const service = record.service?.label ?? "Service not selected";
  const source = submissionSourceLabels[record.source];
  const times = formatSubmissionTimes(record.submittedAt);

  const subject = sanitizeHeaderText(
    `New Project Enquiry${subjectSourceTag[record.source]} | ${service} | ${contact.fullName} | ${reference}`,
  );
  const replyHref = `mailto:${contact.email}?subject=${encodeURIComponent(`Re: Your enquiry to ${siteConfig.name} (Ref. ${reference})`)}`;

  const rows: DetailRow[] = [
    { label: "Client", value: contact.fullName },
    { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { label: "Service", value: service },
    { label: "Reference", value: reference, mono: true },
    { label: "Form", value: source },
    { label: "Date", value: times.date },
    { label: "Nairobi time", value: times.nairobi },
    { label: "UTC", value: times.utc },
  ];

  const html = emailLayout({
    variant: "internal",
    eyebrow: `New enquiry · ${source}`,
    title: service,
    preheader: `${contact.fullName} · ${source} · ${reference}`,
    bodyHtml: [
      paragraphHtml(
        `from <strong style="color:${emailColors.charcoal};">${escapeHtml(contact.fullName)}</strong>&nbsp;&nbsp;${referenceChipHtml(reference)}`,
        { spacing: 20 },
      ),
      buttonHtml(replyHref, "Reply to client"),
      spacerHtml(24),
      panelHtml(detailsTableHtml(rows, { compact: true })),
      sectionHeadingHtml("Message"),
      messageHtml(record.message),
      spacerHtml(20),
      paragraphHtml(`Replying to this email also reaches ${escapeHtml(contact.fullName)} directly.`, { muted: true, small: true, spacing: 0 }),
    ].join(""),
  });

  const text = [
    `NEW ENQUIRY · ${source.toUpperCase()}`,
    service,
    `from ${contact.fullName} · ${reference}`,
    "",
    `Reply to client: ${contact.email}`,
    sectionText("Details"),
    detailsText(rows),
    sectionText("Message"),
    record.message,
    "",
    `Replying to this email also reaches ${contact.fullName} directly.`,
    "",
    footerText("internal"),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Sent to the enquirer. Warm and brief: a thank-you, the reference, what they
 * sent, and how to add to it. No promised response time and no marketing.
 */
export function buildConfirmationEmail(record: ProjectEnquiryRecord): EmailContent {
  const { reference } = record;
  const service = record.service?.label ?? "Not selected";
  const greeting = greetingLine(record.contact.fullName);
  const subject = `We've received your enquiry (Ref. ${reference})`;

  const intro = "Thank you for telling us about your project. It's now with our team, and we'll read it properly before replying to this email address.";
  const nextStep = "The first conversation is free. If the project looks like a good fit, we'll follow up with a written proposal, also without obligation.";
  const optionsIntro = "Want to add something?";

  const rows: DetailRow[] = [
    { label: "Reference", value: reference, mono: true },
    { label: "Service", value: service },
  ];

  const html = emailLayout({
    eyebrow: "Project enquiry",
    title: "Thanks for getting in touch",
    preheader: `Your enquiry is with our team. Your reference is ${reference}.`,
    bodyHtml: [
      paragraphHtml(escapeHtml(greeting)),
      paragraphHtml(escapeHtml(intro)),
      paragraphHtml(escapeHtml(nextStep), { spacing: 8 }),
      sectionHeadingHtml("Your enquiry"),
      panelHtml(detailsTableHtml(rows, { compact: true })),
      longAnswerHtml("Project details", record.message),
      contactOptionsHtml(reference, optionsIntro),
      spacerHtml(24),
      signOffHtml(),
    ].join(""),
  });

  const text = [
    greeting,
    "",
    intro,
    "",
    nextStep,
    sectionText("Your enquiry"),
    detailsText(rows),
    "",
    "Project details:",
    record.message,
    "",
    contactOptionsText(optionsIntro),
    "",
    signOffText(),
    "",
    footerText(),
  ].join("\n");

  return { subject, html, text };
}
