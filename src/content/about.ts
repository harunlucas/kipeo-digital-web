import type { LucideIcon } from "lucide-react";
import { Braces, ChartLine, DraftingCompass, PenTool } from "lucide-react";
import type { ServiceGroupId } from "@/content/service-groups";

/**
 * /about content: Kipeo Digital as a company — why it exists, what it is
 * working towards, the expertise it brings, the principles it works by and
 * what a client can expect.
 *
 * Sources and limits (checked 2026-11-29, revised 2026-12-19):
 * - Mission, vision, the location statement and the "Maintainable
 *   software" line: the site owner's wording, 2026-11-29. Use verbatim.
 * - Hero heading, intro and location line; the expertise section's heading,
 *   intro, four disciplines and closing line: the site owner's wording,
 *   2026-12-19. Use verbatim.
 * - The name's meaning: `siteConfig.originStory` (approved brand messaging).
 * - Services: rendered from `serviceGroups`, labelled as on the homepage.
 * - The process: the homepage's four stages (`homeProcess`), not restated.
 * - Practices referred to below (direct contact with the people building,
 *   accessibility and edge-case testing, milestones, scope changes quoted
 *   before they're built, support as agreed, the free first consultation
 *   and written proposal) are all published commitments in `studio.ts` and
 *   the homepage. Don't add one here that isn't offered there.
 * - Each idea appears once: values are principles, reasons are what a
 *   client can expect, the process is the sequence of steps.
 * - No founding date, client counts, team size, awards or certifications
 *   are documented, so none are stated. The expertise section describes
 *   the disciplines Kipeo brings together, not departments or named staff.
 *   Project credits for individual team members stay on the /work pages.
 */

export const aboutHero = {
  lead: "Technology with",
  accent: "purpose.",
  intro:
    "Kipeo Digital is a Nairobi-based software and digital engineering company bringing together design, technology and business understanding to solve real-world problems.",
  location: "Based in Kenya. Working worldwide.",
  /**
   * Illustrative photograph supplied by the Kipeo team (1448×1086, 4:3). It
   * is not Kipeo's office or a member of staff, so the alt text doesn't say
   * it is. Source recorded in `docs/image-assets.md`.
   */
  image: {
    src: "/images/about/workstation-dual-monitors.webp",
    width: 1448,
    height: 1086,
    alt: "Illustrative photo: a woman working at a desk with two monitors showing code and documents, beside tall windows in a bright, plant-filled office.",
  },
};

export const aboutStory = {
  paragraphs: [
    "A lot of important work still runs on spreadsheets, paper forms, email threads and group chats. An inspection is recorded in one place, the follow-up is tracked somewhere else, and whoever needs the full picture has to piece it together by hand.",
    "Kipeo exists to replace that patchwork with software that fits. Sometimes that means a website that finally explains what a business does. Sometimes it means an internal system that takes a request from submission to approval in one place.",
    "Good software takes more than code. It needs design that makes it easy to use, engineering that holds up in real working conditions, and an understanding of the business it serves. We bring those together with one aim: practical, reliable systems that mean less chasing, fewer gaps and a clearer picture of the work.",
  ],
};

export const aboutPurpose = {
  mission:
    "To help businesses and organisations solve real challenges through practical, reliable and thoughtfully developed digital solutions.",
  vision:
    "To build a trusted African technology company whose software and digital solutions create lasting value for organisations locally and internationally.",
};

export type AboutDiscipline = { title: string; text: string; icon: LucideIcon };

/** The disciplines behind Kipeo's work. Collective expertise, not departments. */
export const aboutExpertise = {
  lead: "The expertise",
  accent: "behind Kipeo.",
  intro:
    "We bring together software engineering, design, applied engineering and business understanding to develop digital solutions that work in real-world environments.",
  disciplines: [
    {
      title: "Software & Technology",
      text: "Application development, system architecture, automation and integrations.",
      icon: Braces,
    },
    {
      title: "Design & Digital Experience",
      text: "User experience, interface design and intuitive digital platforms.",
      icon: PenTool,
    },
    {
      title: "Engineering & Operations",
      text: "Applied engineering, technical workflows, safety and operational systems.",
      icon: DraftingCompass,
    },
    {
      title: "Digital Strategy & Growth",
      text: "Search visibility, analytics and digital solutions aligned with business objectives.",
      icon: ChartLine,
    },
  ] satisfies AboutDiscipline[],
  closing: { lead: "Different disciplines.", accent: "One integrated approach." },
};

/** Service names as the approved homepage gives them, in sentence case. */
export const aboutServiceLabels: Record<ServiceGroupId, string> = {
  "software-and-business-systems": "Software & business systems",
  "operational-and-technical-software": "Operational & technical software",
  "websites-and-commerce": "Websites & e-commerce",
  "seo-and-digital-growth": "SEO & digital growth",
  "integration-deployment-and-support": "Integration, deployment & support",
};

export type AboutPoint = { title: string; text: string };

/** The principles Kipeo works by. */
export const aboutValues: AboutPoint[] = [
  {
    title: "Innovation",
    text: "A new tool or technique earns its place when it makes the work easier for the people doing it. That's the test we apply, rather than novelty.",
  },
  {
    title: "Integrity",
    text: "We say what we think, including when a simpler option would serve you better or a project isn't right for us.",
  },
  {
    title: "Quality",
    text: "We'd rather do fewer things well than many things halfway, and we give the details people only notice when they're missing the same care as the ones they see first.",
  },
  {
    title: "Collaboration",
    text: "Your team knows the work better than anyone. We involve them early, because the people who use a system are the best judges of whether it fits.",
  },
  {
    title: "Continuous improvement",
    text: "Each project teaches us something we carry into the next. It's the idea behind our name.",
  },
];

/** What a client can expect in practice. Kept distinct from the values (principles) and the process (steps). */
export const aboutReasons: AboutPoint[] = [
  {
    title: "Business understanding",
    text: "We learn who's involved and what slows them down before suggesting what to build, so the solution addresses the real problem.",
  },
  {
    title: "Engineering quality",
    text: "Software tested against the awkward cases as well as the expected ones, with interfaces checked for accessibility, so there are fewer surprises after launch.",
  },
  {
    title: "Clear communication",
    text: "You speak directly with the people designing and building your project, so questions are answered by someone who knows the details.",
  },
  {
    title: "Reliable delivery",
    text: "Progress you can see at each milestone. Anything outside the agreed scope is quoted and approved before it's built.",
  },
  {
    title: "Maintainable software",
    text: "We structure projects with future updates, clear documentation and ongoing support in mind.",
  },
];

export const aboutLocation = {
  /** Site owner's wording, 2026-11-29. Don't imply past international clients. */
  statement: "Based in Nairobi, Kenya, and available to collaborate remotely with organisations worldwide.",
  detail: "Projects can run entirely through calls, shared documents and test versions you open in a browser.",
};

export const aboutCta = {
  lead: "Have a project",
  accent: "in mind?",
  text: "Tell us what you'd like to fix or build. The first consultation is free, and if the project is a good fit, a written proposal follows.",
};
