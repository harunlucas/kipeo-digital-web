export const siteConfig = {
  name: "Kipeo Digital",
  tagline:
    "Websites, software and digital systems for businesses working and growing online.",
  description:
    "Kipeo Digital is a team-led software and digital-product studio in Nairobi, building websites, web apps and business systems for clients working and growing online worldwide.",
  /** Public canonical origin. Canonicals, social URLs, the sitemap and the
   *  form origin check all derive from this. */
  url: "https://kipeodigital.com",
  /** Public contact address only: shown and linked on the site, in JSON-LD
   *  and in auto-reply footers. Where enquiries are delivered is set
   *  separately (`CONTACT_TO_EMAIL` / `CONTACT_FROM_EMAIL`). */
  email: "hello@kipeodigital.com",
  /**
   * Official business number (replaced the earlier personal number on
   * 2026-12-19). The one place it is written: the header, mobile menu,
   * footer, /contact, /about, legal pages, email templates and JSON-LD all
   * read these. Keep the three formats in step if it ever changes.
   */
  phone: "+254 768 386 988",
  phoneE164: "+254768386988",
  phoneHref: "tel:+254768386988",
  /** wa.me takes the number without "+". The same business number. */
  whatsappNumber: "254768386988",
  whatsappHref: "https://wa.me/254768386988",
  whatsappLabel: "Message on WhatsApp",
  location: "Nairobi, Kenya",
  serviceArea: "Working remotely worldwide",
  originStory:
    "Kipeo draws from a Kiswahili word associated with a peak or apex — a reminder to keep improving the standard of every project.",
} as const;

export type SiteConfig = typeof siteConfig;
