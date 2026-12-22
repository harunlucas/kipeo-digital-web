import { escapeHtml } from "@/lib/escape-html";
import { siteConfig } from "@/content/site-config";

/**
 * The shared Kipeo email building blocks, used by every transactional
 * template (project enquiries and Impact Build applications).
 *
 * Table-based with inline styles, because that is what email clients
 * reliably render. One small `<style>` block stacks columns on phones where
 * it's supported (Apple Mail, iOS, Gmail apps); everywhere else the layout
 * still reads at 600px or narrower. Outlook on Windows gets a fixed-width
 * ghost table, as it ignores `max-width`.
 *
 * Colours are the site's light-theme tokens (src/app/globals.css).
 */
export const emailColors = {
  ivory: "#f8f3ea",
  paper: "#fffdf9",
  charcoal: "#14171a",
  secondary: "#3f4750",
  muted: "#6b7580",
  line: "#e3ddd1",
  teal: "#0f766e",
  tealDark: "#0b5650",
  tealTint: "#e3f3f0",
} as const;

export type EmailContent = { subject: string; html: string; text: string };

/** Served by src/app/email/logo.png/route.tsx: the Kipeo peak on an ivory tile (PNG, as most clients block SVG). */
export const EMAIL_LOGO_URL = `${siteConfig.url}/email/logo.png`;

export const WORK_URL = `${siteConfig.url}/work`;

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const websiteLabel = siteConfig.url.replace(/^https?:\/\//, "");
const c = emailColors;

/* -------------------------------------------------------------------------- */
/* Text blocks                                                                */
/* -------------------------------------------------------------------------- */

/** One paragraph of body copy. `html` must already be escaped. */
export function paragraphHtml(html: string, options: { muted?: boolean; small?: boolean; spacing?: number } = {}): string {
  const color = options.muted ? c.muted : c.secondary;
  const size = options.small ? 14 : 16;
  return `<p style="margin:0 0 ${options.spacing ?? 16}px;font-family:${FONT};font-size:${size}px;line-height:1.65;color:${color};">${html}</p>`;
}

/** A small uppercase section label. */
export function sectionHeadingHtml(title: string, options: { first?: boolean } = {}): string {
  return `<h2 style="margin:${options.first ? 0 : 28}px 0 10px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${c.teal};">${escapeHtml(title)}</h2>`;
}

/**
 * Visitor-written free text, shown exactly as typed: escaped, line breaks
 * kept as `<br>` (more widely honoured than `white-space:pre-wrap`) and
 * leading indentation kept as non-breaking spaces.
 */
export function messageHtml(value: string): string {
  const body = value
    ? value
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => escapeHtml(line).replace(/^ +/, (spaces) => "&nbsp;".repeat(spaces.length)))
        .join("<br>")
    : "—";
  return `<div style="margin:0;padding:16px 18px;background:${c.ivory};border-left:3px solid ${c.teal};border-radius:0 8px 8px 0;font-family:${FONT};font-size:15px;line-height:1.65;color:${c.charcoal};word-break:break-word;">${body}</div>`;
}

/** A small label above a free-text answer. */
export function fieldLabelHtml(label: string): string {
  return `<p style="margin:18px 0 6px;font-family:${FONT};font-size:13px;line-height:1.5;font-weight:600;color:${c.secondary};">${escapeHtml(label)}</p>`;
}

/** A labelled free-text answer, formatting kept. */
export function longAnswerHtml(label: string, value: string): string {
  return `${fieldLabelHtml(label)}${messageHtml(value)}`;
}

/** Vertical space that survives clients which drop margins. */
export function spacerHtml(height: number): string {
  return `<div style="height:${height}px;line-height:${height}px;font-size:0;">&nbsp;</div>`;
}

/** A note with a teal edge, e.g. Impact Build's "no guarantee of selection". */
export function noteHtml(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;">
    <tr><td style="padding:16px 18px;background:${c.tealTint};border-radius:8px;font-family:${FONT};font-size:15px;line-height:1.6;color:${c.charcoal};">${html}</td></tr>
  </table>`;
}

/** A teal link. `href` and `label` are escaped here. */
export function linkHtml(href: string, label: string, options: { underline?: boolean } = {}): string {
  return `<a href="${escapeHtml(href)}" style="color:${c.teal};text-decoration:${options.underline === false ? "none" : "underline"};">${escapeHtml(label)}</a>`;
}

/** A reference shown as a quiet monospace chip. */
export function referenceChipHtml(reference: string): string {
  return `<span style="display:inline-block;padding:3px 9px;border:1px solid ${c.line};border-radius:6px;background:${c.ivory};font-family:${MONO};font-size:13px;line-height:1.5;letter-spacing:0.04em;color:${c.charcoal};white-space:nowrap;">${escapeHtml(reference)}</span>`;
}

/** A bulletproof teal button (a padded table cell, which Outlook renders). */
export function buttonHtml(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0;">
    <tr><td align="center" bgcolor="${c.teal}" style="border-radius:8px;background:${c.teal};">
      <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:15px;line-height:1.2;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">${escapeHtml(label)}</a>
    </td></tr>
  </table>`;
}

/* -------------------------------------------------------------------------- */
/* Details                                                                    */
/* -------------------------------------------------------------------------- */

/** One labelled value. `href` makes it a link; `mono` sets it as a reference. */
export type DetailRow = { label: string; value: string; href?: string; mono?: boolean };

function detailValueHtml(row: DetailRow): string {
  if (!row.value) return `<span style="color:${c.muted};">—</span>`;
  if (row.mono) return `<span style="font-family:${MONO};letter-spacing:0.03em;">${escapeHtml(row.value)}</span>`;
  if (row.href) return linkHtml(row.href, row.value);
  return escapeHtml(row.value);
}

/** A two-column table of short answers; labels stack above values on phones. */
export function detailsTableHtml(rows: readonly DetailRow[], options: { compact?: boolean } = {}): string {
  const pad = options.compact ? 7 : 9;
  const body = rows
    .map(
      (row, index) =>
        `<tr>
          <td class="kd-label" valign="top" style="padding:${pad}px 16px ${pad}px 0;${index ? `border-top:1px solid ${c.line};` : ""}font-family:${FONT};font-size:13px;line-height:1.5;color:${c.muted};width:34%;">${escapeHtml(row.label)}</td>
          <td class="kd-value" valign="top" style="padding:${pad}px 0;${index ? `border-top:1px solid ${c.line};` : ""}font-family:${FONT};font-size:14px;line-height:1.5;color:${c.charcoal};word-break:break-word;">${detailValueHtml(row)}</td>
        </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0;">${body}</table>`;
}

/** A panel (ivory, rounded) around a details table and optional extra HTML. */
export function panelHtml(innerHtml: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">
    <tr><td class="kd-panel" style="padding:6px 20px;background:${c.ivory};border:1px solid ${c.line};border-radius:10px;">${innerHtml}</td></tr>
  </table>`;
}

/* -------------------------------------------------------------------------- */
/* Customer-facing blocks                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Reply, WhatsApp and phone, all from `siteConfig`. The WhatsApp link opens
 * with a short message quoting the reference, which the visitor can edit.
 */
export function contactOptionsHtml(reference: string, intro: string): string {
  const whatsapp = `${siteConfig.whatsappHref}?text=${encodeURIComponent(`Hello Kipeo Digital, this is about my reference ${reference}.`)}`;
  return [
    sectionHeadingHtml(intro),
    detailsTableHtml(
      [
        { label: "Email", value: "Reply to this email" },
        { label: "WhatsApp", value: siteConfig.phone, href: whatsapp },
        { label: "Phone", value: siteConfig.phone, href: siteConfig.phoneHref },
      ],
      { compact: true },
    ),
  ].join("");
}

export function contactOptionsText(intro: string): string {
  return [
    /[?:]$/.test(intro) ? intro : `${intro}:`,
    "- Email: reply to this email",
    `- WhatsApp: ${siteConfig.phone} (${siteConfig.whatsappHref})`,
    `- Phone: ${siteConfig.phone}`,
  ].join("\n");
}

/** Sign-off, with a quiet "Explore our work" link under a rule. */
export function signOffHtml(): string {
  return `${paragraphHtml(`Warm regards,<br><span style="color:${c.charcoal};font-weight:600;">The ${escapeHtml(siteConfig.name)} team</span>`, { spacing: 0 })}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;">
      <tr><td style="padding:16px 0 0;border-top:1px solid ${c.line};font-family:${FONT};font-size:14px;line-height:1.6;color:${c.muted};">
        <a href="${escapeHtml(WORK_URL)}" style="color:${c.teal};text-decoration:none;font-weight:600;">Explore our work&nbsp;&rarr;</a>
      </td></tr>
    </table>`;
}

export function signOffText(): string {
  return ["Warm regards,", `The ${siteConfig.name} team`, "", `Explore our work: ${WORK_URL}`].join("\n");
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

type LayoutOptions = {
  /** The `<title>` and the card's heading. */
  title: string;
  /** Small teal label above the heading, e.g. "Project enquiry". */
  eyebrow: string;
  /** Inbox preview line (hidden in the opened email). */
  preheader: string;
  bodyHtml: string;
  /** "customer" (default): roomy, full contact footer. "internal": compact, for reviewing leads. */
  variant?: "customer" | "internal";
  /** A teal band across the top of the card: marks Impact Build emails. */
  accent?: boolean;
};

/**
 * Wraps body HTML in the full branded document: logo and wordmark, an ivory
 * page, a paper card, and a footer.
 */
export function emailLayout({ title, eyebrow, preheader, bodyHtml, variant = "customer", accent = false }: LayoutOptions): string {
  const internal = variant === "internal";
  const cardPad = internal ? 28 : 36;
  // Pads the preview text so clients don't fill it with the start of the body.
  const previewPad = "&#847;&zwnj;&nbsp;".repeat(60);
  const footer = internal
    ? `Internal notification from the ${escapeHtml(websiteLabel)} website forms.`
    : `<strong style="color:${c.secondary};">${escapeHtml(siteConfig.name)}</strong> · ${escapeHtml(siteConfig.location)} · ${escapeHtml(siteConfig.serviceArea)}<br>
            ${linkHtml(`mailto:${siteConfig.email}`, siteConfig.email)} · ${linkHtml(siteConfig.phoneHref, siteConfig.phone)} · ${linkHtml(siteConfig.url, websiteLabel)}<br>
            <span style="color:${c.muted};">You're receiving this because you sent us a form on ${escapeHtml(websiteLabel)}.</span>`;

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  body{margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
  a[x-apple-data-detectors]{color:inherit !important;text-decoration:none !important;}
  @media only screen and (max-width:620px){
    .kd-outer{padding:16px 10px 24px !important;}
    .kd-card{padding:24px 20px !important;}
    .kd-panel{padding:4px 14px !important;}
    .kd-h1{font-size:21px !important;}
    .kd-label{display:block !important;width:auto !important;padding-bottom:0 !important;}
    .kd-value{display:block !important;border-top:0 !important;padding-top:2px !important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background:${c.ivory};">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}${previewPad}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.ivory}" style="background:${c.ivory};">
  <tr>
    <td class="kd-outer" align="center" style="padding:${internal ? 24 : 36}px 16px 40px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
        <tr>
          <td style="padding:0 4px ${internal ? 14 : 20}px;">
            <a href="${escapeHtml(siteConfig.url)}" style="text-decoration:none;">
              <img src="${escapeHtml(EMAIL_LOGO_URL)}" width="${internal ? 28 : 34}" height="${internal ? 28 : 34}" alt="" style="display:inline-block;vertical-align:middle;border:0;outline:none;">
              <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-family:${FONT};font-size:${internal ? 16 : 18}px;font-weight:700;letter-spacing:-0.01em;color:${c.charcoal};">Kipeo <span style="color:${c.teal};">Digital</span></span>
            </a>
          </td>
        </tr>
        <tr>
          <td style="background:${c.paper};border:1px solid ${c.line};border-radius:12px;${accent ? `border-top:4px solid ${c.teal};` : ""}">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="kd-card" style="padding:${cardPad}px;">
                  <p style="margin:0 0 8px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${c.teal};">${escapeHtml(eyebrow)}</p>
                  <h1 class="kd-h1" style="margin:0 0 ${internal ? 6 : 20}px;font-family:${FONT};font-size:${internal ? 22 : 24}px;line-height:1.25;font-weight:700;letter-spacing:-0.01em;color:${c.charcoal};">${escapeHtml(title)}</h1>
                  ${bodyHtml}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 4px 0;font-family:${FONT};font-size:12px;line-height:1.7;color:${c.muted};">
            ${footer}
          </td>
        </tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>
</body>
</html>`;
}

/* -------------------------------------------------------------------------- */
/* Plain text                                                                 */
/* -------------------------------------------------------------------------- */

/** Plain-text counterpart of a details table. */
export function detailsText(rows: readonly DetailRow[]): string {
  return rows.map((row) => `${row.label}: ${row.value || "—"}`).join("\n");
}

/** Plain-text section heading. */
export function sectionText(title: string): string {
  return `\n${title.toUpperCase()}\n${"-".repeat(title.length)}`;
}

/** Plain-text footer, matching the HTML one. */
export function footerText(variant: "customer" | "internal" = "customer"): string {
  if (variant === "internal") return ["--", `Internal notification from the ${websiteLabel} website forms.`].join("\n");
  return [
    "--",
    `${siteConfig.name} · ${siteConfig.location} · ${siteConfig.serviceArea}`,
    `${siteConfig.email} · ${siteConfig.phone}`,
    siteConfig.url,
  ].join("\n");
}

/* -------------------------------------------------------------------------- */
/* Dates                                                                      */
/* -------------------------------------------------------------------------- */

const NAIROBI = "Africa/Nairobi";

function dateIn(timeZone: string, date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone }).format(date);
}

function timeIn(timeZone: string, date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(date);
}

/**
 * The submission time for the Kipeo team, e.g.
 * `{ date: "Tue, 22 Dec 2026", nairobi: "14:05 EAT", utc: "11:05 UTC" }`.
 * `date` is the Nairobi date; `utc` names its own date when it differs
 * (submissions between 00:00 and 03:00 EAT).
 */
export function formatSubmissionTimes(iso: string): { date: string; nairobi: string; utc: string } {
  const date = new Date(iso);
  const nairobiDate = dateIn(NAIROBI, date);
  const utcDate = dateIn("UTC", date);
  return {
    date: nairobiDate,
    nairobi: `${timeIn(NAIROBI, date)} EAT`,
    utc: `${timeIn("UTC", date)} UTC${utcDate === nairobiDate ? "" : `, ${utcDate}`}`,
  };
}
