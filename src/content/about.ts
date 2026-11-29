/**
 * /about content: Kipeo Digital as a company — why it exists, what it is
 * working towards, the principles it works by and how a project runs.
 *
 * Sources and limits (checked 2026-11-29):
 * - Mission, vision, the location statement and the "Maintainable
 *   software" line: the site owner's wording, 2026-11-29. Use verbatim.
 * - The name's meaning: `siteConfig.originStory` (approved brand messaging).
 * - Services: rendered from `serviceGroups`, not restated here.
 * - Practices referred to below (direct contact with the people building,
 *   accessibility and edge-case testing, milestones, scope changes quoted
 *   before they're built, support as agreed, the free first consultation
 *   and written proposal) are all published commitments in `studio.ts` and
 *   the homepage. Don't add one here that isn't offered there.
 * - Each idea appears once: values are principles, reasons are what a
 *   client can expect, the process is the sequence of steps.
 * - No founding date, client counts, team size, awards or certifications
 *   are documented, so none are stated. Project credits for individual
 *   team members stay on the /work pages (`case-studies.ts`).
 */

export const aboutHero = {
  lead: "Software and digital systems,",
  accent: "built for the way you work.",
  intro:
    "Kipeo Digital is a software development and digital solutions company in Nairobi. We design and build websites, web applications and business systems, and we keep supporting them after launch.",
};

export const aboutStory = {
  paragraphs: [
    "A lot of important work still runs on spreadsheets, paper forms, email threads and group chats. An inspection is recorded in one place, the follow-up is tracked somewhere else, and whoever needs the full picture has to piece it together by hand.",
    "Kipeo exists to replace that patchwork with software that fits. Sometimes that means a website that finally explains what a business does. Sometimes it means an internal system that takes a request from submission to approval in one place. Either way, the aim is less chasing, fewer gaps and a clearer picture of the work.",
  ],
};

export const aboutPurpose = {
  mission:
    "To help businesses and organisations solve real challenges through practical, reliable and thoughtfully developed digital solutions.",
  vision:
    "To build a trusted African technology company whose software and digital solutions create lasting value for organisations locally and internationally.",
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
    text: "We'd rather do fewer things well than many things halfway, and give the details people only notice when they're missing the same care as the ones they see first.",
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
    text: "We learn who's involved, what slows them down and what a good result would change before suggesting what to build.",
  },
  {
    title: "Engineering quality",
    text: "Interfaces checked for accessibility, and software tested against the awkward cases as well as the expected ones.",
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

/** A four-step summary of the eight stages on /studio. */
export const aboutProcess: AboutPoint[] = [
  { title: "Discover and define", text: "Talk through the problem, then agree priorities and a written scope." },
  { title: "Design and build", text: "Shape the workflow and key screens, then build the software behind them." },
  { title: "Test", text: "Try it with your own everyday tasks before anything goes live." },
  { title: "Launch and support", text: "Go live and check the system together, with support continuing as agreed." },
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
