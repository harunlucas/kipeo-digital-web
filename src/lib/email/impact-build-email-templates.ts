import type { ImpactBuildApplicationValues } from "@/lib/impact-build-schema";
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
import { impactBuildConfig } from "@/content/impact-build";

export type { EmailContent };

type Row = readonly [string, string];
type Section = { title: string; rows?: Row[]; answers?: Row[] };

const yesNo = (value: boolean) => (value ? "Yes" : "No");

/** The application in reading order, grouped the same way as the form's steps. */
function applicationSections(data: ImpactBuildApplicationValues, reference: string, submittedAt: Date): Section[] {
  return [
    {
      title: "Application",
      rows: [
        ["Reference", reference],
        ["Submitted", formatSubmittedAt(submittedAt)],
      ],
    },
    {
      title: "Applicant",
      rows: [
        ["Full name", data.fullName],
        ["Email", data.email],
        ["Phone / WhatsApp", data.phone],
        ["Country", data.country],
        ["Preferred contact", data.preferredContact],
      ],
    },
    {
      title: "Organisation or initiative",
      rows: [
        ["Name", data.organisationName],
        ["Type", data.organisationType],
        ["Existing website", data.existingWebsite || ""],
        ["Primary area of work", data.primaryAreaOfWork],
      ],
      answers: [["Description", data.organisationDescription]],
    },
    {
      title: "Project",
      rows: [
        ["Requested project type", data.requestedProjectType],
        ["Content currently available", data.contentAvailable],
        ["Preferred timeline", data.preferredTimeline],
      ],
      answers: [
        ["Problem to be solved", data.problemToSolve],
        ["Who will use or benefit", data.intendedUsers],
        ["Why the project matters", data.whyItMatters],
        ["What currently exists", data.whatCurrentlyExists || ""],
        ["Desired result", data.desiredResult],
        ["Essential features", data.essentialFeatures],
      ],
    },
    {
      title: "Readiness",
      rows: [
        ["Decision-maker", data.decisionMakerRole],
        ["Can take part in discovery and reviews", data.canParticipateInDiscovery],
        ["Can provide content", data.canProvideContent],
        ["Can cover approved third-party costs", data.canCoverThirdPartyCosts],
        ["Can maintain after handover", data.canMaintainAfterHandover],
      ],
      answers: [["Anything else", data.anythingElse || ""]],
    },
    {
      title: "Declarations",
      rows: [
        ["Privacy notice acknowledged", yesNo(data.privacyAcknowledged)],
        ["Programme terms accepted", yesNo(data.termsAccepted)],
        ["Information declared accurate", yesNo(data.accuracyDeclared)],
      ],
    },
  ];
}

/**
 * Sent to Kipeo. Never includes Turnstile tokens, IP addresses or other
 * secrets — those never reach this function. The outer email's Reply-To is
 * the applicant's validated address.
 */
export function buildInternalNotificationEmail(
  data: ImpactBuildApplicationValues,
  reference: string,
  submittedAt: Date,
): EmailContent {
  const subject = sanitizeHeaderText(`New Impact Build Application | ${data.organisationName}`);
  const sections = applicationSections(data, reference, submittedAt);

  const html = emailLayout({
    title: "New Impact Build application",
    preheader: `${data.organisationName} · ${reference}`,
    bodyHtml: [
      paragraphHtml(
        `${escapeHtml(data.fullName)} applied on behalf of <strong>${escapeHtml(data.organisationName)}</strong>. Reply to this email to respond to them directly.`,
        { small: true, muted: true },
      ),
      ...sections.map((section) =>
        [
          sectionHeadingHtml(section.title),
          section.rows ? detailsTableHtml(section.rows) : "",
          ...(section.answers ?? []).map(([label, value]) => longAnswerHtml(label, value)),
        ].join(""),
      ),
    ].join(""),
  });

  const text = [
    "New Impact Build application",
    `${data.fullName} applied on behalf of ${data.organisationName}. Reply to this email to respond to them directly.`,
    ...sections.flatMap((section) => [
      sectionText(section.title),
      ...(section.rows ? [detailsText(section.rows)] : []),
      ...(section.answers ?? []).flatMap(([label, value]) => ["", `${label}:`, value || "—"]),
    ]),
    "",
    footerText(),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Sent to the applicant. States plainly that an application does not
 * guarantee selection, and promises no decision date unless a review period
 * is configured in src/content/impact-build.ts.
 */
export function buildConfirmationEmail(data: ImpactBuildApplicationValues, reference: string): EmailContent {
  const subject = "Application received | Kipeo Impact Build";
  const firstName = data.fullName.split(/\s+/)[0] || data.fullName;
  const reviewNote = impactBuildConfig.reviewPeriod
    ? ` Applications are typically reviewed within ${impactBuildConfig.reviewPeriod}.`
    : "";
  const termsUrl = `${siteConfig.url}/impact-build/terms`;

  const html = emailLayout({
    title: "Your application has been received",
    preheader: `Thank you for applying to the Kipeo Impact Build. Your reference is ${reference}.`,
    bodyHtml: [
      paragraphHtml(`Hello ${escapeHtml(firstName)},`),
      paragraphHtml(
        `Thank you for applying to the Kipeo Impact Build, and for taking the time to explain the problem and the work behind ${escapeHtml(data.organisationName)}. We'll assess your application carefully against the published Impact Build criteria.${escapeHtml(reviewNote)}`,
      ),
      calloutHtml(`Your application reference is <strong style="font-family:Menlo,Consolas,monospace;">${escapeHtml(reference)}</strong>. Please quote it if you contact us about your application.`),
      sectionHeadingHtml("What happens next"),
      paragraphHtml(
        "Receiving your application does not guarantee selection. Shortlisted applicants may be contacted for further information. No project exists, and development does not begin, until a written Impact Build agreement has been accepted.",
      ),
      paragraphHtml(`The full programme terms are at ${linkHtml(termsUrl, "kipeodigital.com/impact-build/terms")}.`),
      paragraphHtml(
        `If anything essential changes before a decision is made, reply to this email quoting reference ${escapeHtml(reference)}.`,
      ),
      paragraphHtml(`Warm regards,<br>The ${escapeHtml(siteConfig.name)} team`),
    ].join(""),
  });

  const text = [
    `Hello ${firstName},`,
    "",
    `Thank you for applying to the Kipeo Impact Build, and for taking the time to explain the problem and the work behind ${data.organisationName}. We'll assess your application carefully against the published Impact Build criteria.${reviewNote}`,
    "",
    `Your application reference: ${reference}`,
    "Please quote it if you contact us about your application.",
    sectionText("What happens next"),
    "Receiving your application does not guarantee selection. Shortlisted applicants may be contacted for further information. No project exists, and development does not begin, until a written Impact Build agreement has been accepted.",
    "",
    `The full programme terms: ${termsUrl}`,
    "",
    `If anything essential changes before a decision is made, reply to this email quoting reference ${reference}.`,
    "",
    "Warm regards,",
    `The ${siteConfig.name} team`,
    "",
    footerText(),
  ].join("\n");

  return { subject, html, text };
}
