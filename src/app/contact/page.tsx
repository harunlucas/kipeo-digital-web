import type { Metadata } from "next";
import { ArrowUpRight, BadgeCheck, Mail, MapPin, Phone } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Headline } from "@/components/ui/headline";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { Reveal } from "@/components/motion/reveal";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { ENQUIRY_FORM_ANCHOR } from "@/components/enquiry/project-enquiry-link";
import { ContactFaq } from "@/components/sections/contact/contact-faq";
import { ContactNextSteps } from "@/components/sections/contact/contact-next-steps";
import { siteConfig } from "@/content/site-config";
import { contactFaq, contactHero, whatsappHref } from "@/content/contact";
import { enquiryCopy } from "@/content/enquiry";
import { organizationSchema, contactPageSchema, faqSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/metadata";

const title = "Contact Kipeo Digital | Start a Software Project";
const description =
  "Contact Kipeo Digital to discuss custom software, business systems, web applications, websites, integrations or supported digital platforms.";

export const metadata: Metadata = buildMetadata({
  title: { absolute: title },
  description,
  keywords: ["contact software agency", "start a software project", "request a proposal", "Kipeo Digital contact"],
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact", title, description },
  twitter: { title, description },
});

type ContactDetail = {
  label: string;
  value: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  href?: string;
  /** Screen-reader note for a link that opens a new tab. */
  newTabNote?: string;
};

const contactDetails: ContactDetail[] = [
  { label: "Email", value: siteConfig.email, href: `mailto:${siteConfig.email}`, icon: Mail },
  { label: "Business phone", value: siteConfig.phone, href: siteConfig.phoneHref, icon: Phone },
  {
    label: "WhatsApp",
    value: "Chat with Kipeo on WhatsApp",
    href: whatsappHref,
    icon: WhatsAppIcon,
    newTabNote: "(opens WhatsApp in a new tab)",
  },
  { label: "Location", value: `${siteConfig.location} · Working worldwide`, icon: MapPin },
];

/**
 * General contact page: direct details on the left, the shared project
 * enquiry form inline on the right (stacked in that order on phones), then
 * what happens after an enquiry, then the FAQ. Project CTAs elsewhere open
 * the same form in the site-wide panel; here they scroll to this inline copy
 * instead (see `ProjectEnquiryLink`). `?service=…` preselects a service.
 *
 * Nothing sticks: the details column is close to the form's height, so a
 * sticky column would barely move.
 */
export default function ContactPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(contactFaq)) }} />

      <section aria-labelledby="contact-title" className="relative overflow-hidden bg-paper">
        <div aria-hidden className="bg-grid-paper absolute inset-0 opacity-40" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_45%_50%_at_85%_30%,var(--color-teal-tint),transparent)]"
        />
        <Container className="relative py-10 sm:py-14 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 xl:gap-20">
            <Reveal immediate className="lg:pt-4">
              <Eyebrow>Contact</Eyebrow>
              <h1 id="contact-title" className="hero-headline mt-4">
                <Headline lead={contactHero.lead} accent={contactHero.accent} />
              </h1>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-slate">{contactHero.intro}</p>

              <dl className="mt-8 max-w-md divide-y divide-neutral-200 border-y border-neutral-200">
                {contactDetails.map((detail) => {
                  const Icon = detail.icon;
                  return (
                    <div key={detail.label} className="flex items-center gap-4 py-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-paper-elevated/60 text-teal-strong">
                        <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-slate-muted">
                          {detail.label}
                        </dt>
                        <dd className="mt-0.5">
                          {detail.href ? (
                            <a
                              href={detail.href}
                              {...(detail.newTabNote ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              className="inline-flex min-h-6 items-center gap-1 rounded-sm text-base font-medium text-paper-foreground underline decoration-neutral-300 underline-offset-4 transition-colors [overflow-wrap:anywhere] hover:text-teal-strong hover:decoration-teal-strong"
                            >
                              {detail.value}
                              {detail.newTabNote && (
                                <>
                                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                  <span className="sr-only">{detail.newTabNote}</span>
                                </>
                              )}
                            </a>
                          ) : (
                            <span className="text-base text-paper-foreground">{detail.value}</span>
                          )}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>

              <p className="mt-6 flex max-w-md items-start gap-2.5 text-sm leading-relaxed text-slate sm:text-base">
                <BadgeCheck className="mt-0.5 h-[1.125rem] w-[1.125rem] shrink-0 text-teal-strong" aria-hidden strokeWidth={1.75} />
                {contactHero.consultation}
              </p>
            </Reveal>

            <Reveal immediate delay={0.05}>
              <div className="rounded-2xl border border-neutral-300/80 bg-ivory p-5 shadow-card sm:p-8 lg:p-9">
                <h2
                  id={ENQUIRY_FORM_ANCHOR}
                  tabIndex={-1}
                  className="scroll-mt-28 font-display text-[1.625rem] font-semibold leading-tight tracking-[-0.015em] text-paper-foreground focus:outline-none sm:text-[1.875rem]"
                >
                  {enquiryCopy.heading}
                </h2>
                <p className="mt-2 text-base leading-relaxed text-slate">{enquiryCopy.intro}</p>
                <div className="mt-6 border-t border-neutral-200 pt-6">
                  <EnquiryForm context="page" />
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <ContactNextSteps />
      <ContactFaq />
    </>
  );
}
