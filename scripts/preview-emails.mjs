// Renders every transactional email from fictional submissions into
// .email-previews/ (gitignored) so the designs can be checked in a browser
// before deploying. Sends nothing and needs no environment variables.
//
//   node scripts/preview-emails.mjs
//
// Then open .email-previews/index.html. Each email is shown at desktop and
// phone widths, with its subject line and plain-text part.
import "../tests/support/alias-hooks.mjs";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const contact = await import("../src/lib/email/contact-email-templates.ts");
const impact = await import("../src/lib/email/impact-build-email-templates.ts");
const { buildProjectEnquiryRecord, buildImpactBuildRecord } = await import("../src/lib/submission-record.ts");
const { contactFormSchema } = await import("../src/lib/contact-schema.ts");
const { impactBuildApplicationSchema } = await import("../src/lib/impact-build-schema.ts");
const impactContent = await import("../src/content/impact-build.ts");
const contactContent = await import("../src/content/contact.ts");
const { escapeHtml } = await import("../src/lib/escape-html.ts");

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.email-previews");

// Fictional people and organisations. Any resemblance is coincidental.
const contactPageEnquiry = contactFormSchema.parse({
  fullName: "Lucía Fernández",
  email: "lucia@ceramicasol.example",
  service: "websites-and-commerce",
  projectSummary:
    "Hello! We run a small ceramics studio in Valencia and sell through Etsy and Instagram, but the fees and the lack of control are starting to hurt.\n\nWe'd like our own online shop that:\n  - handles shipping to the EU and the UK\n  - shows each piece as one-of-a-kind (most items are unique)\n  - lets us take commissions with a deposit\n\nWe have good product photos already. Budget is flexible for the right partner.",
  source: "contact-page",
});

const panelEnquiry = contactFormSchema.parse({
  fullName: "daniel okafor",
  email: "daniel.okafor@swiftroute.example",
  service: "operational-and-technical-software",
  projectSummary:
    "we manage around 40 delivery vans across lagos and abuja and dispatch is still done on whatsapp groups and a shared spreadsheet. looking for a simple system for job assignment, proof of delivery photos and a daily summary for management. open to ideas.",
  source: "start-project-panel",
});

const application = impactBuildApplicationSchema.parse({
  fullName: "Grace Achieng",
  email: "grace@kisumuyouthcode.example",
  phone: "+254 711 000 123",
  country: "Kenya",
  preferredContact: "WhatsApp",
  organisationName: "Kisumu Youth Coding Collective",
  organisationType: impactContent.organisationTypeOptions[0],
  existingWebsite: "",
  organisationDescription:
    "A volunteer-run collective offering free weekend coding classes to secondary school students in Kisumu. We have trained 180 students since 2023.",
  primaryAreaOfWork: "Education",
  requestedProjectType: impactContent.requestedProjectTypeOptions[0],
  problemToSolve:
    "Parents and schools can't find our class schedules, and sign-ups happen on paper at the venue, so we regularly lose students who can't attend the first session.",
  intendedUsers: "Students aged 14-18, their parents, partner schools and our volunteer mentors.",
  whyItMatters: "Every lost sign-up is a student who misses a free route into tech skills.",
  whatCurrentlyExists: "A Facebook page and a Google Form we share by WhatsApp.",
  desiredResult: "A simple website with schedules, online sign-up and a page for volunteer mentors.",
  essentialFeatures: "Class schedule\nOnline student sign-up\nVolunteer mentor application\nContact page",
  contentAvailable: "Yes",
  preferredTimeline: contactContent.timelineOptions[0],
  decisionMakerRole: "Founder and programme lead",
  canParticipateInDiscovery: "Yes",
  canProvideContent: "Yes",
  canCoverThirdPartyCosts: "Need to discuss",
  canMaintainAfterHandover: "Yes",
  anythingElse: "",
  privacyAcknowledged: true,
  termsAccepted: true,
  accuracyDeclared: true,
});

const records = {
  contactPage: buildProjectEnquiryRecord(contactPageEnquiry, "KD-7F3K9Q", new Date("2026-12-22T11:42:00Z")),
  panel: buildProjectEnquiryRecord(panelEnquiry, "KD-M4XP2W", new Date("2026-12-22T22:15:00Z")),
  impact: buildImpactBuildRecord(application, "KIB-R8T2NC", new Date("2026-12-22T07:05:00Z")),
};

const emails = [
  { file: "contact-page-internal", group: "Contact page enquiry", audience: "Internal · hello@kipeodigital.com", email: contact.buildInternalNotificationEmail(records.contactPage) },
  { file: "contact-page-customer", group: "Contact page enquiry", audience: "Customer acknowledgement", email: contact.buildConfirmationEmail(records.contactPage) },
  { file: "start-project-internal", group: "Start a Project panel enquiry", audience: "Internal · hello@kipeodigital.com", email: contact.buildInternalNotificationEmail(records.panel), note: "Submitted 01:15 EAT, so the UTC line names its own date." },
  { file: "start-project-customer", group: "Start a Project panel enquiry", audience: "Customer acknowledgement", email: contact.buildConfirmationEmail(records.panel), note: "Name typed in lowercase (“daniel okafor”), greeted as “Daniel”." },
  { file: "impact-build-internal", group: "Impact Build application", audience: "Internal · hello@kipeodigital.com", email: impact.buildInternalNotificationEmail(records.impact) },
  { file: "impact-build-customer", group: "Impact Build application", audience: "Applicant acknowledgement", email: impact.buildConfirmationEmail(records.impact) },
];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const { file, email } of emails) {
  writeFileSync(path.join(OUT, `${file}.html`), email.html);
  writeFileSync(path.join(OUT, `${file}.txt`), `Subject: ${email.subject}\n\n${email.text}`);
}
writeFileSync(path.join(OUT, "records.json"), `${JSON.stringify(records, null, 2)}\n`);

const cards = emails
  .map(
    ({ file, group, audience, email, note }) => `
  <section>
    <p class="group">${escapeHtml(group)}</p>
    <h2>${escapeHtml(audience)}</h2>
    <p class="subject"><span>Subject</span> ${escapeHtml(email.subject)}</p>
    ${note ? `<p class="note">${escapeHtml(note)}</p>` : ""}
    <div class="frames">
      <figure><figcaption>Desktop</figcaption><iframe src="${file}.html" title="${escapeHtml(audience)} – desktop" width="680" height="980"></iframe></figure>
      <figure><figcaption>Phone · 375px</figcaption><iframe src="${file}.html" title="${escapeHtml(audience)} – phone" width="375" height="980"></iframe></figure>
      <figure class="text"><figcaption>Plain text</figcaption><pre>${escapeHtml(email.text)}</pre></figure>
    </div>
  </section>`,
  )
  .join("");

writeFileSync(
  path.join(OUT, "index.html"),
  `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Kipeo email previews</title>
<style>
  body{margin:0;padding:32px;background:#ece6da;font:15px/1.5 -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#14171a;}
  h1{margin:0 0 4px;font-size:22px;} .lede{margin:0 0 32px;color:#3f4750;}
  section{margin:0 0 48px;padding:24px;background:#fffdf9;border:1px solid #e3ddd1;border-radius:12px;}
  .group{margin:0;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0f766e;}
  h2{margin:2px 0 8px;font-size:18px;} .subject{margin:0 0 6px;font-family:ui-monospace,Consolas,monospace;font-size:13px;}
  .subject span{display:inline-block;margin-right:6px;padding:1px 6px;border-radius:4px;background:#e3f3f0;color:#0b5650;font-family:inherit;}
  .note{margin:0 0 6px;color:#6b7580;font-size:13px;}
  .frames{display:flex;gap:20px;align-items:flex-start;overflow-x:auto;padding-top:12px;}
  figure{margin:0;flex:none;} figcaption{margin:0 0 6px;font-size:12px;color:#6b7580;}
  iframe{display:block;border:1px solid #e3ddd1;border-radius:8px;background:#f8f3ea;}
  .text pre{width:420px;height:956px;margin:0;padding:12px;overflow:auto;border:1px solid #e3ddd1;border-radius:8px;background:#fff;font-size:12px;white-space:pre-wrap;}
</style></head>
<body>
<h1>Kipeo transactional email previews</h1>
<p class="lede">Fictional submissions, rendered by the production templates. Generated by <code>node scripts/preview-emails.mjs</code>; nothing was sent. The normalised submission records are in <code>records.json</code>.</p>
${cards}
</body></html>
`,
);

console.log(`Wrote ${emails.length} email previews to ${path.relative(process.cwd(), OUT)}${path.sep}index.html`);
