import type { LucideIcon } from "lucide-react";
import { FileText, MessagesSquare, ScanSearch } from "lucide-react";
import { siteConfig } from "@/content/site-config";

/**
 * /contact content: the hero, the WhatsApp link, the three "What happens
 * next?" stages and a short four-question FAQ
 * (deliberately not a repeat of `servicesFaq`). The project enquiry form's
 * own options live in `enquiry.ts`. `timelineOptions` and
 * `preferredContactOptions` are used by the Impact Build application form.
 */

export const timelineOptions = [
  "As soon as practical",
  "Within 1–2 months",
  "Within 3–6 months",
  "More than 6 months",
  "Flexible or not sure",
] as const;

export const preferredContactOptions = ["Email", "Phone call", "WhatsApp"] as const;

const whatsappMessage = "Hello Kipeo Digital, I would like to discuss a project.";

export const whatsappHref = `${siteConfig.whatsappHref}?text=${encodeURIComponent(whatsappMessage)}`;

/** Site owner's wording, 2026-12-19. */
export const contactHero = {
  lead: "Contact",
  accent: "Kipeo.",
  intro: "Have a project in mind, an existing system to improve, or a question about our services?",
  /** Matches the first FAQ answer; no response-time promise. */
  consultation: "The initial consultation is free, with no obligation.",
};

export type ContactNextStep = { number: string; title: string; text: string; icon: LucideIcon };

/**
 * Site owner's wording, 2026-12-19. Deliberately no response times: none
 * is published, so none is promised.
 */
export const contactNextSteps = {
  heading: { lead: "What happens", accent: "next?" },
  steps: [
    { number: "01", title: "Review", text: "We review your enquiry.", icon: ScanSearch },
    { number: "02", title: "Discuss", text: "We understand your requirements and objectives.", icon: MessagesSquare },
    {
      number: "03",
      title: "Propose",
      text: "Where appropriate, we prepare a tailored project proposal.",
      icon: FileText,
    },
  ] satisfies ContactNextStep[],
};

export type ContactFaqItem = { question: string; answer: string };

export const contactFaq: ContactFaqItem[] = [
  {
    question: "Is the initial consultation free?",
    answer:
      "The initial consultation is free. Where the project is a suitable fit, the written proposal is also provided without obligation.",
  },
  {
    question: "Do I need complete requirements before contacting Kipeo?",
    answer:
      "No. You can contact us with an early idea or an existing problem. Discovery helps define what needs to be built.",
  },
  {
    question: "Can Kipeo improve an existing system?",
    answer:
      "Yes. We can review an existing website, application or workflow before recommending improvements, integration or rebuilding.",
  },
  {
    question: "Can Kipeo work with clients outside Kenya?",
    answer: "Yes. Kipeo is based in Nairobi and works remotely with clients worldwide.",
  },
];
