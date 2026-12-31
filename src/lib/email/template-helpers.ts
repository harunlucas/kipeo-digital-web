import { escapeHtml } from "@/lib/escape-html";
import { siteConfig } from "@/content/site-config";
import { brandColors } from "@/lib/brand";

/**
 * The shared Kipeo email layout, used by every transactional template
 * (project enquiries and Impact Build applications). Table-based with
 * inline styles, because that is what email clients reliably render; one
 * small `<style>` block tightens spacing on phones where it's supported.
 *
 * Colours are the site's light-theme tokens (src/app/globals.css); the
 * logo and wordmark use the approved brand colours from src/lib/brand.ts.
 */
export const emailColors = {
  ivory: "#f8f3ea",
  paper: "#fffdf9",
  charcoal: "#14171a",
  secondary: "#3f4750",
  muted: "#6b7580",
  line: "#e3ddd1",
  teal: "#0f766e",
  tealTint: "#e3f3f0",
} as const;

export type EmailContent = { subject: string; html: string; text: string };

/**
 * Served by src/app/email/logo.png/route.tsx: the Kipeo peak on an ivory tile
 * (PNG, as most clients block SVG). Mail image proxies (Gmail, Outlook) cache
 * by URL, so bump `v` whenever the logo artwork or colours change.
 */
export const EMAIL_LOGO_URL = `${siteConfig.url}/email/logo.png?v=2`;

const FONT = "Helvetica,Arial,sans-serif";
const websiteLabel = siteConfig.url.replace(/^https?:\/\//, "");

/** One paragraph of body copy. `html` must already be escaped. */
export function paragraphHtml(html: string, options: { muted?: boolean; small?: boolean } = {}): string {
  const color = options.muted ? emailColors.muted : emailColors.charcoal;
  const size = options.small ? 13 : 15;
  return `<p style="margin:0 0 16px;font-family:${FONT};font-size:${size}px;line-height:1.6;color:${color};">${html}</p>`;
}

/** A labelled table of short answers. Empty values show as an em dash. */
export function detailsTableHtml(rows: readonly (readonly [string, string])[]): string {
  const body = rows
    .map(
      ([label, value]) =>
        `<tr>
          <td class="kd-label" valign="top" style="padding:8px 16px 8px 0;border-top:1px solid ${emailColors.line};font-family:${FONT};font-size:13px;line-height:1.5;color:${emailColors.muted};width:38%;">${escapeHtml(label)}</td>
          <td valign="top" style="padding:8px 0;border-top:1px solid ${emailColors.line};font-family:${FONT};font-size:14px;line-height:1.5;color:${emailColors.charcoal};word-break:break-word;">${escapeHtml(value) || "—"}</td>
        </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 8px;">${body}</table>`;
}

/** A section heading inside the card. */
export function sectionHeadingHtml(title: string): string {
  return `<h2 style="margin:28px 0 10px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${emailColors.teal};">${escapeHtml(title)}</h2>`;
}

/** A long free-text answer, line breaks kept, behind a teal rule. */
export function longAnswerHtml(label: string, value: string): string {
  return `<p style="margin:16px 0 6px;font-family:${FONT};font-size:13px;line-height:1.5;color:${emailColors.muted};">${escapeHtml(label)}</p>
    <div style="margin:0 0 8px;padding:2px 0 2px 14px;border-left:3px solid ${emailColors.teal};font-family:${FONT};font-size:14px;line-height:1.6;color:${emailColors.charcoal};white-space:pre-wrap;word-break:break-word;">${escapeHtml(value) || "—"}</div>`;
}

/** A highlighted box, e.g. for a reference number or an important note. */
export function calloutHtml(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;">
    <tr><td style="padding:14px 16px;background:${emailColors.tealTint};border-radius:8px;font-family:${FONT};font-size:14px;line-height:1.6;color:${emailColors.charcoal};">${html}</td></tr>
  </table>`;
}

/** A mailto/https link in brand teal. `href` and `label` are escaped here. */
export function linkHtml(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="color:${emailColors.teal};text-decoration:underline;">${escapeHtml(label)}</a>`;
}

/**
 * Wraps body HTML in the full branded document: logo and wordmark, an ivory
 * page, a paper card, and a footer with Kipeo's contact details.
 * `preheader` is the inbox preview line (hidden in the opened email).
 */
export function emailLayout({ title, preheader, bodyHtml }: { title: string; preheader: string; bodyHtml: string }): string {
  const c = emailColors;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>
  @media only screen and (max-width:620px){
    .kd-card{padding:24px 20px !important;}
    .kd-outer{padding:16px 8px !important;}
    .kd-label{width:auto !important;display:block !important;padding-bottom:0 !important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background:${c.ivory};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.ivory};">
  <tr>
    <td class="kd-outer" align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
        <tr>
          <td style="padding:0 4px 20px;">
            <a href="${escapeHtml(siteConfig.url)}" style="text-decoration:none;">
              <img src="${escapeHtml(EMAIL_LOGO_URL)}" width="36" height="36" alt="" style="display:inline-block;vertical-align:middle;border:0;">
              <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:-0.01em;color:${brandColors.light.name};">Kipeo <span style="color:${brandColors.light.mark};">Digital</span></span>
            </a>
          </td>
        </tr>
        <tr>
          <td class="kd-card" style="background:${c.paper};border:1px solid ${c.line};border-radius:12px;padding:32px;">
            <h1 style="margin:0 0 20px;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${c.charcoal};">${escapeHtml(title)}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 4px 0;font-family:${FONT};font-size:12px;line-height:1.7;color:${c.muted};">
            <strong style="color:${c.secondary};">${escapeHtml(siteConfig.name)}</strong> · ${escapeHtml(siteConfig.location)}<br>
            ${linkHtml(`mailto:${siteConfig.email}`, siteConfig.email)} · ${linkHtml(siteConfig.phoneHref, siteConfig.phone)}<br>
            ${linkHtml(siteConfig.url, websiteLabel)}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** Plain-text counterpart of a details table. */
export function detailsText(rows: readonly (readonly [string, string])[]): string {
  return rows.map(([label, value]) => `${label}: ${value || "—"}`).join("\n");
}

/** Plain-text section heading. */
export function sectionText(title: string): string {
  return `\n${title.toUpperCase()}\n${"-".repeat(title.length)}`;
}

/** Plain-text footer, matching the HTML one. */
export function footerText(): string {
  return ["--", `${siteConfig.name} · ${siteConfig.location}`, `${siteConfig.email} · ${siteConfig.phone}`, siteConfig.url].join("\n");
}

/** Readable UTC timestamp, e.g. "17 Dec 2026, 14:05 UTC". */
export function formatSubmittedAt(date: Date): string {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
  return `${formatted} UTC`;
}
