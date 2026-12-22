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
  linkHtml,
  longAnswerHtml,
  noteHtml,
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
import { submissionSourceLabels, type ImpactBuildRecord } from "@/lib/submission-record";
import { siteConfig } from "@/content/site-config";
import { impactBuildConfig } from "@/content/impact-build";

export type { EmailContent };

type Section = { title: string; rows?: DetailRow[]; answers?: [string, string][] };

const yesNo = (value: boolean) => (value ? "Yes" : "No");

/** A tel: link for a phone number with enough digits to dial; otherwise none. */
function telHref(phone: string): string | undefined {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.replace(/\D/g, "").length >= 7 ? `tel:${digits}` : undefined;
}

/** The application in reading order, grouped the same way as the form's steps. */
function applicationSections(record: ImpactBuildRecord): Section[] {
  const a = record.application;
  return [
    {
      title: "Applicant",
      rows: [
        { label: "Full name", value: a.fullName },
        { label: "Email", value: a.email, href: `mailto:${a.email}` },
        { label: "Phone / WhatsApp", value: a.phone, href: telHref(a.phone) },
        { label: "Country", value: a.country },
        { label: "Preferred contact", value: a.preferredContact },
      ],
    },
    {
      title: "Organisation or initiative",
      rows: [
        { label: "Name", value: a.organisationName },
        { label: "Type", value: a.organisationType },
        { label: "Existing website", value: a.existingWebsite || "" },
        { label: "Primary area of work", value: a.primaryAreaOfWork },
      ],
      answers: [["Description", a.organisationDescription]],
    },
    {
      title: "Project",
      rows: [
        { label: "Requested project type", value: a.requestedProjectType },
        { label: "Content currently available", value: a.contentAvailable },
        { label: "Preferred timeline", value: a.preferredTimeline },
      ],
      answers: [
        ["Problem to be solved", a.problemToSolve],
        ["Who will use or benefit", a.intendedUsers],
        ["Why the project matters", a.whyItMatters],
        ["What currently exists", a.whatCurrentlyExists || ""],
        ["Desired result", a.desiredResult],
        ["Essential features", a.essentialFeatures],
      ],
    },
    {
      title: "Readiness",
      rows: [
        { label: "Decision-maker", value: a.decisionMakerRole },
        { label: "Can take part in discovery and reviews", value: a.canParticipateInDiscovery },
        { label: "Can provide content", value: a.canProvideContent },
        { label: "Can cover approved third-party costs", value: a.canCoverThirdPartyCosts },
        { label: "Can maintain after handover", value: a.canMaintainAfterHandover },
      ],
      answers: a.anythingElse ? [["Anything else", a.anythingElse]] : [],
    },
    {
      title: "Declarations",
      rows: [
        { label: "Privacy notice acknowledged", value: yesNo(a.privacyAcknowledged) },
        { label: "Programme terms accepted", value: yesNo(a.termsAccepted) },
        { label: "Information declared accurate", value: yesNo(a.accuracyDeclared) },
      ],
    },
  ];
}

/**
 * Sent to Kipeo. Never includes Turnstile tokens, IP addresses or other
 * secrets: the record never holds them. The outer email's Reply-To is the
 * applicant's validated address.
 */
export function buildInternalNotificationEmail(record: ImpactBuildRecord): EmailContent {
  const { reference, contact, organisation } = record;
  const projectType = record.application.requestedProjectType;
  const source = submissionSourceLabels[record.source];
  const times = formatSubmissionTimes(record.submittedAt);
  const sections = applicationSections(record);

  const subject = sanitizeHeaderText(`New Impact Build Application | ${organisation.name} | ${reference}`);
  const replyHref = `mailto:${contact.email}?subject=${encodeURIComponent(`Re: Your Kipeo Impact Build application (Ref. ${reference})`)}`;

  const meta: DetailRow[] = [
    { label: "Reference", value: reference, mono: true },
    { label: "Form", value: source },
    { label: "Date", value: times.date },
    { label: "Nairobi time", value: times.nairobi },
    { label: "UTC", value: times.utc },
  ];

  const html = emailLayout({
    variant: "internal",
    accent: true,
    eyebrow: "Impact Build application",
    title: organisation.name,
    preheader: `${projectType} · ${contact.fullName} · ${reference}`,
    bodyHtml: [
      paragraphHtml(
        `${escapeHtml(projectType)} · from <strong style="color:${emailColors.charcoal};">${escapeHtml(contact.fullName)}</strong>&nbsp;&nbsp;${referenceChipHtml(reference)}`,
        { spacing: 20 },
      ),
      buttonHtml(replyHref, "Reply to applicant"),
      spacerHtml(24),
      panelHtml(detailsTableHtml(meta, { compact: true })),
      ...sections.map((section) =>
        [
          sectionHeadingHtml(section.title),
          section.rows ? detailsTableHtml(section.rows, { compact: true }) : "",
          ...(section.answers ?? []).map(([label, value]) => longAnswerHtml(label, value)),
        ].join(""),
      ),
      spacerHtml(20),
      paragraphHtml(`Replying to this email also reaches ${escapeHtml(contact.fullName)} directly.`, { muted: true, small: true, spacing: 0 }),
    ].join(""),
  });

  const text = [
    "NEW IMPACT BUILD APPLICATION",
    organisation.name,
    `${projectType} · from ${contact.fullName} · ${reference}`,
    "",
    `Reply to applicant: ${contact.email}`,
    sectionText("Submission"),
    detailsText(meta),
    ...sections.flatMap((section) => [
      sectionText(section.title),
      ...(section.rows ? [detailsText(section.rows)] : []),
      ...(section.answers ?? []).flatMap(([label, value]) => ["", `${label}:`, value || "—"]),
    ]),
    "",
    `Replying to this email also reaches ${contact.fullName} directly.`,
    "",
    footerText("internal"),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Sent to the applicant. Distinct from a project enquiry acknowledgement
 * (programme eyebrow, teal band), states plainly that applying does not
 * guarantee selection, and promises no decision date unless a review period
 * is configured in src/content/impact-build.ts.
 */
export function buildConfirmationEmail(record: ImpactBuildRecord): EmailContent {
  const { reference, organisation } = record;
  const greeting = greetingLine(record.contact.fullName);
  const subject = `Application received | Kipeo Impact Build (Ref. ${reference})`;
  const termsUrl = `${siteConfig.url}/impact-build/terms`;

  const thanks = `Thank you for applying to the Kipeo Impact Build on behalf of ${organisation.name}, and for the care you've taken in explaining your work.`;
  const review = `We'll assess your application against the published programme criteria.${
    impactBuildConfig.reviewPeriod ? ` Applications are typically reviewed within ${impactBuildConfig.reviewPeriod}.` : ""
  }`;
  /** Follows "Please note:". */
  const notice =
    "submitting an application does not guarantee selection. Shortlisted applicants may be contacted for more information, and no project begins until a written Impact Build agreement has been accepted.";
  const optionsIntro = "Need to update something?";

  const rows: DetailRow[] = [
    { label: "Reference", value: reference, mono: true },
    { label: "Organisation", value: organisation.name },
    { label: "Requested project", value: record.application.requestedProjectType },
  ];

  const html = emailLayout({
    accent: true,
    eyebrow: "Kipeo Impact Build",
    title: "Your application has been received",
    preheader: `Thank you for applying to the Kipeo Impact Build. Your reference is ${reference}.`,
    bodyHtml: [
      paragraphHtml(escapeHtml(greeting)),
      paragraphHtml(escapeHtml(thanks)),
      paragraphHtml(escapeHtml(review)),
      noteHtml(`<strong>Please note:</strong> ${escapeHtml(notice)}`),
      sectionHeadingHtml("Your application"),
      panelHtml(detailsTableHtml(rows, { compact: true })),
      spacerHtml(8),
      paragraphHtml(`The full programme terms are at ${linkHtml(termsUrl, "kipeodigital.com/impact-build/terms")}.`, {
        small: true,
        muted: true,
        spacing: 0,
      }),
      contactOptionsHtml(reference, optionsIntro),
      spacerHtml(24),
      signOffHtml(),
    ].join(""),
  });

  const text = [
    greeting,
    "",
    thanks,
    "",
    review,
    "",
    `Please note: ${notice}`,
    sectionText("Your application"),
    detailsText(rows),
    "",
    `The full programme terms: ${termsUrl}`,
    "",
    contactOptionsText(optionsIntro),
    "",
    signOffText(),
    "",
    footerText(),
  ].join("\n");

  return { subject, html, text };
}
