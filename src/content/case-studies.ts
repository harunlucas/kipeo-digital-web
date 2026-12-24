/**
 * `/work` and `/work/[slug]` share this one list. Every entry is a real
 * project; see `docs/asset-sources.md` for image provenance and
 * `docs/work-page-sources.md` for where each claim on the Work page comes
 * from. Nothing here is a fabricated client, metric, testimonial or logo.
 *
 * Entries with `listing` appear on the /work index, in array order (the first
 * is the feature). Entries without it keep their published `/work/[slug]`
 * page and sitemap entry but are not promoted on the index, because their
 * contributor credit is not documented well enough to state on the page.
 *
 * `group: "growth"` entries are digital-marketing and SEO engagements for
 * clients. They use the `client`, `engagement` and `growth` fields instead of
 * `listing`/`story`, and only ever credit Kipeo with the marketing and SEO
 * work: never with a client's website design or build. Every optional field
 * (dates, gallery, metrics, testimonial…) renders only when it is filled in
 * with confirmed, client-approved material. `publication: "draft"` keeps an
 * entry off every public surface until the client has approved it
 * (`src/lib/work-visibility.ts`). The shape is deliberately flat and
 * serialisable so a future content dashboard can read and write it.
 */

import type { ServiceGroupId } from "@/content/service-groups";

export type WorkStatus = "live" | "in-development" | "maintained" | "completed";

/** A genuine product screenshot. `width`/`height` are the file's own pixels. */
export type ScreenshotMedia = {
  kind: "screenshot";
  src: string;
  width: number;
  height: number;
  alt: string;
};

/** A workflow typeset from the project's own source code and requirements. */
export type WorkflowMedia = {
  kind: "workflow";
  title: string;
  source: string;
  steps: { stage: string; owner: string; action: string }[];
  rule: string;
};

/** A genuine input → calculation → output example produced by the project's own code. */
export type ComputationMedia = {
  kind: "computation";
  title: string;
  source: string;
  inputs: { label: string; value: string }[];
  calculations: { label: string; formula: string; result: string }[];
  outputLabel: string;
  output: string[];
  note: string;
};

export type ProjectMedia = ScreenshotMedia | WorkflowMedia | ComputationMedia;

/** One image in a Work-index image pair. Files are lossless WebP, served as-is. */
export type PairImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

/**
 * Two related interface concepts shown as one composition on the Work index:
 * a large main image and a smaller companion pinned over its lower edge.
 * Placement values are read by `.work-pair` (globals.css) as custom
 * properties; the desktop values apply from `lg`, the mobile ones below it.
 */
export type ImagePair = {
  main: PairImage;
  pinned: PairImage;
  /** Names what the images are; defaults to "Interface concepts" (`pairLabelFor`). */
  label?: string;
  /** The story the two images tell together; follows the label. */
  caption: string;
  /**
   * Below `sm` (phones), show only the main image: for companions whose
   * interface would be too small to read at half a phone's width.
   */
  mainOnlyOnPhones?: boolean;
  pin: {
    side: "left" | "right";
    /** Horizontal inset of the companion from that side, % of the main width. */
    inset: number;
    /** Companion width, % of the main width. */
    width: number;
    /** Share of the companion's height that overlaps the main image (0–1). */
    overlap: number;
    /** Angle the companion settles at after its rock, in degrees. */
    rest: number;
    mobile: { inset: number; width: number; overlap: number };
  };
};

export type CaseStudyLink = { label: string; href: string; host: string };

/* ------------------------------------------------------------------ */
/* Portfolio grouping, publication and engagement                      */
/* ------------------------------------------------------------------ */

/** The two sections of the Work index. Entries without `group` are software. */
export type PortfolioGroup = "software" | "growth";

export const portfolioGroupLabels: Record<PortfolioGroup, string> = {
  software: "Software & Digital Products",
  growth: "SEO & Digital Growth",
};

/**
 * `draft` entries are hidden everywhere public (Work index, homepage,
 * Services, sitemap, their own URL) unless work preview is on; see
 * `src/lib/work-visibility.ts`. Entries without it are published.
 */
export type PublicationStatus = "draft" | "published";

export type EngagementStatus = "ongoing" | "completed" | "paused";

export const engagementStatusLabels: Record<EngagementStatus, string> = {
  ongoing: "Ongoing",
  completed: "Completed",
  paused: "Paused",
};

/** The client a piece of work was done for. Only facts the client states publicly or has approved. */
export type ClientDetails = {
  /** Display name, e.g. "Lorex Enterprises". */
  name: string;
  /** Registered name as the client writes it, e.g. "Lorex Enterprises Limited". */
  legalName: string;
  website?: { href: string; host: string };
  industry?: string;
  location?: string;
  /** Approved client logo; only with written permission. */
  logo?: { src: string; width: number; height: number; alt: string };
};

export type Engagement = {
  status: EngagementStatus;
  /** ISO dates (YYYY-MM-DD). Shown only when set; never estimated. */
  startDate?: string;
  endDate?: string;
  /** What Kipeo provides, in the client-facing words agreed with the client. */
  services: string[];
  /** Services-page families this work belongs to (anchors on /services). */
  serviceGroups: ServiceGroupId[];
};

/** An authentic creative or screenshot supplied by the client or produced by Kipeo for them. */
export type GalleryItem = {
  kind: "campaign" | "social" | "website" | "analytics" | "branded";
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

/** One measured result. Rendered only when `verified` is true. */
export type PerformanceMetric = {
  label: string;
  value: string;
  /** e.g. "+38% vs previous period". */
  change?: string;
  /** Where the number comes from, e.g. "Google Search Console". */
  source: string;
  verified: boolean;
};

export type MeasurementPeriod = { start: string; end: string; label?: string };

/** Rendered only when the client has approved the exact wording (`approved: true`). */
export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  approved: boolean;
};

export type SeoOverrides = {
  /** Full `<title>`; defaults to "<title> | Kipeo Digital". */
  title?: string;
  description?: string;
  /** 1200×630 PNG/JPG under /images/projects/. */
  ogImage?: string;
};

/**
 * The account on a marketing/SEO case-study page. Every field is optional
 * except the overview: a section renders only when its field has content,
 * so unconfirmed sections simply do not appear.
 */
export type GrowthStory = {
  /** One line for the homepage Selected Work card, like a software project's `listing.teaser`. */
  teaser?: string;
  /** Who the client is, from their own public website. */
  overview: string;
  /** Source of the overview, so the claim can be checked. */
  overviewSource: CaseStudyLink;
  objectives?: string[];
  approach?: string[];
  delivered?: string[];
  gallery?: GalleryItem[];
  results?: { metrics: PerformanceMetric[]; period: MeasurementPeriod; note?: string };
  testimonial?: Testimonial;
  /** Insights article slugs; only published articles are shown. */
  relatedInsights?: string[];
};

export type CaseStudy = {
  slug: string;
  title: string;
  category: string;
  /** Work-index section; defaults to "software". */
  group?: PortfolioGroup;
  /** Defaults to "published". */
  publication?: PublicationStatus;
  /** Candidate for the homepage Selected Work section (selection itself lives in `home-work.ts`). */
  featured?: boolean;
  client?: ClientDetails;
  engagement?: Engagement;
  seo?: SeoOverrides;
  /** The marketing/SEO account; present for `group: "growth"` entries. */
  growth?: GrowthStory;
  outcomeHeadline: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  tags: string[];
  status: WorkStatus;
  /** Overrides the generic status label where the source states something more precise. */
  statusLabel?: string;
  disclosure: string;
  externalHref?: string;
  externalLabel?: string;

  /** Present only for projects shown on the /work index. */
  listing?: {
    /** Plain-language: who uses it and for what. */
    purpose: string;
    /** One line for the homepage Selected Work section (`src/content/home-work.ts`). */
    teaser: string;
    /** Who contributed what, as documented. */
    contribution: string;
    /** Genuine evidence, shown on the case-study page. */
    media: ProjectMedia;
    caption: string;
    /** Interface-concept image pair, shown on the Work index. */
    pair: ImagePair;
    /** Desktop side for the image pair on the Work index (default "left"). */
    mediaSide?: "left" | "right";
    /** Descriptive label for the link to the local case study. */
    linkLabel: string;
  };

  /** The longer account on `/work/[slug]`, for indexed projects. */
  story?: {
    /** Short "Used by" fact for the case-study summary panel. */
    audience: string;
    /** Label for the documented-evidence figure on the case-study page. */
    evidenceLabel: string;
    users: string;
    contribution: string[];
    workflowHeading: string;
    workflow: string;
    state: string;
    stateDetail?: string;
    source: CaseStudyLink;
    builtWith: string[];
  };
};

export const statusLabels: Record<WorkStatus, string> = {
  live: "Live",
  "in-development": "In development",
  maintained: "Maintained",
  completed: "Completed",
};

export function statusLabelFor(study: CaseStudy): string {
  return study.statusLabel ?? statusLabels[study.status];
}

export function pairLabelFor(pair: ImagePair): string {
  return pair.label ?? "Interface concepts";
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "bushlite-wifi",
    title: "BushLite WiFi",
    category: "Hotspot management system",
    outcomeHeadline:
      "Voucher sign-in, internet packages and live session monitoring for shared Wi-Fi, managed from one system.",
    summary:
      "A hotspot management system for shared Wi-Fi: voucher authentication, internet packages, active-session monitoring and shared bandwidth allocation across multiple access points.",
    image: "/images/projects/bushlite-wifi-portal-voucher.webp",
    imageAlt:
      "BushLite captive portal with the Voucher Login tab open, a voucher code field, a Connect Now button and four access points showing 8, 5, 3 and 6 users.",
    tags: ["Node.js", "Express.js", "JavaScript"],
    status: "completed",
    statusLabel: "Version 1.0",
    disclosure: "Systems work by the Kipeo Digital team. Not a Kipeo Digital client project.",
    externalHref: "https://harunlucas.com/projects/bushlite-wifi",
    externalLabel: "Read the full BushLite write-up on HarunLucas.com",
    listing: {
      purpose:
        "BushLite gives hotspot operators one place to manage vouchers and internet packages, and to monitor active sessions across their access points.",
      teaser: "Manage vouchers, internet packages and active hotspot sessions.",
      contribution:
        "Built by the Kipeo Digital team: the Node.js and Express backend, the voucher and package logic, and the guest portal and monitoring dashboard.",
      pair: {
        main: {
          src: "/images/projects/bushlite-wifi/bushlite-voucher-management.webp",
          width: 1536,
          height: 1024,
          alt: "Laptop showing BushLite’s voucher management screen for a hotspot operator: a list of voucher codes with Active, Redeemed and Expired statuses, and an Issue voucher panel set to a Day pass.",
        },
        pinned: {
          src: "/images/projects/bushlite-wifi/bushlite-customer-portal.webp",
          width: 1536,
          height: 1024,
          alt: "A customer’s phone on the BushLite Connect to WiFi screen, with a voucher code entered above the Connect button.",
        },
        caption: "An operator issues a voucher; a customer enters it on their phone to get online.",
        pin: {
          side: "left",
          inset: -3,
          width: 38,
          overlap: 0.5,
          rest: -1.4,
          mobile: { inset: -2, width: 50, overlap: 0.3 },
        },
      },
      media: {
        kind: "screenshot",
        src: "/images/projects/bushlite-wifi-portal-voucher.webp",
        width: 552,
        height: 590,
        alt: "BushLite captive portal with the Voucher Login tab open, a voucher code field, a Connect Now button and four access points showing 8, 5, 3 and 6 users.",
      },
      caption:
        "What a guest sees: enter a voucher code to connect, or open the packages to buy time. The panel below shows how many people are on each access point.",
      linkLabel: "Read the BushLite WiFi case study",
    },
    story: {
      audience: "Hotspot operators and the guests who connect",
      evidenceLabel: "Screenshot from the published case study",
      users:
        "Shared wireless access points in community and small-business settings often have no structured way to sign people in, sell time-limited access or see how bandwidth is being used. BushLite is for the operator running those access points, and for the guests who connect to them.",
      contribution: [
        "A Node.js and Express backend that handles authentication, package logic and session data.",
        "A voucher and package system: guests redeem a code or choose a package to get online.",
        "A responsive web dashboard for monitoring active sessions and usage across access points.",
      ],
      workflowHeading: "A guest gets online with a voucher",
      workflow:
        "On the captive portal, a guest types the voucher code they were given and presses Connect Now, or switches to Buy Package to choose time instead. Before connecting, they can see how many people are already on each access point.",
      state:
        "The published case study describes BushLite as a completed, working Version 1.0, tested with voucher redemption, concurrent sessions and bandwidth sharing across multiple access points.",
      stateDetail:
        "The portal screenshot shown here comes from a build labelled on screen as a simulation, with MikroTik router integration marked “coming soon”. Planned work includes expanded usage analytics, more package configurations and continued hardening of the MikroTik integration layer.",
      source: {
        label: "Read the full BushLite write-up on HarunLucas.com",
        href: "https://harunlucas.com/projects/bushlite-wifi",
        host: "harunlucas.com",
      },
      builtWith: ["Node.js", "Express.js", "JavaScript", "Responsive web design"],
    },
  },
  {
    slug: "hse-management-system",
    title: "SafetyOS",
    category: "Operational & technical software",
    outcomeHeadline:
      "Hazard reports, inspections, risk assessments and corrective actions managed in one role-based system, from first report to verified closure.",
    summary:
      "SafetyOS is a role-based occupational health and safety management platform, nearing completion, that brings hazard reporting, inspections, risk assessments and corrective-action tracking into one system.",
    image: "/images/projects/hse-management-system/safetyos-admin-dashboard.webp",
    imageAlt:
      "Illustrative preview of the SafetyOS administrator dashboard with demonstration data: recent hazard reports with risk and status, overdue corrective actions and inspections in progress.",
    tags: ["React", "TypeScript", "Node.js"],
    status: "in-development",
    statusLabel: "Nearing completion",
    disclosure: "Product development by the Kipeo Digital team. Not a Kipeo Digital client project.",
    externalHref: "https://cynthiamueni.com/projects/safety-management-system",
    externalLabel: "Read more about SafetyOS on CynthiaMueni.com",
    listing: {
      purpose:
        "SafetyOS brings hazard reporting, workplace inspections, risk assessments and corrective actions into one system, with what each person can do set by their role, so every finding can be followed through evidence and verification to closure.",
      teaser: "Manage hazards, inspections, risk assessments and corrective actions by role.",
      contribution:
        "Built by the Kipeo Digital team, with the workflow shaped around occupational safety and EHS practice.",
      mediaSide: "right",
      pair: {
        main: {
          src: "/images/projects/hse-management-system/safetyos-admin-dashboard.webp",
          width: 1448,
          height: 965,
          alt: "Monitor showing an illustrative SafetyOS administrator dashboard with demonstration data: recent hazard reports such as poor housekeeping and exposed electrical wiring with their risk and status, an overdue corrective action for an equipment malfunction, and no inspections in progress.",
        },
        pinned: {
          src: "/images/projects/hse-management-system/safetyos-user-dashboard.webp",
          width: 1672,
          height: 941,
          alt: "Illustrative SafetyOS user dashboard with demonstration data: counts of the user’s open and overdue actions and hazard reports, one action assigned to them, their two recent hazard reports and a Report hazard button.",
        },
        label: "Illustrative previews",
        caption:
          "An administrator’s dashboard and a user’s own dashboard, filled with demonstration data. What each person can see and do is set by their role.",
        mainOnlyOnPhones: true,
        pin: {
          side: "left",
          inset: 4,
          width: 44,
          overlap: 0.4,
          rest: -1.2,
          mobile: { inset: 3, width: 50, overlap: 0.3 },
        },
      },
      media: {
        kind: "workflow",
        title: "Corrective-action workflow",
        source: "Stages and owners from the SafetyOS source and requirements",
        steps: [
          { stage: "Identified", owner: "Safety officer", action: "Records a finding from an inspection or hazard report." },
          { stage: "Assigned", owner: "Safety officer", action: "Assigns a corrective action to a responsible person, with a due date and priority." },
          { stage: "In progress", owner: "Responsible person", action: "Works on the fix and responds in the record." },
          { stage: "Evidence", owner: "Responsible person", action: "Uploads a photo, document or note showing the work is done." },
          { stage: "Verification", owner: "Safety officer", action: "Checks the evidence, then verifies it or sends it back." },
          { stage: "Closure", owner: "System", action: "The finding closes once every corrective action on it is verified." },
        ],
        rule: "A corrective action cannot close without verification, and a finding cannot close while any of its actions is still open.",
      },
      caption:
        "One finding, six stages. Each stage has an owner, and the system enforces the order: nothing closes on a promise alone.",
      linkLabel: "Read how SafetyOS tracks a corrective action",
    },
    story: {
      audience: "Safety officers, supervisors and workers",
      evidenceLabel: "From the SafetyOS source",
      users:
        "SafetyOS is for organisations that need to show a workplace hazard was actually dealt with. Safety officers review reports and run inspections; supervisors, maintenance leads and other responsible people own the fixes; workers report what they see. Without one system, findings and follow-ups scatter across paper forms, spreadsheets and messages, and it is hard to prove anything was closed properly.",
      contribution: [
        "The Kipeo Digital team designed and built SafetyOS around occupational safety and EHS-systems practice.",
        "Role-based access for workers, supervisors, EHS officers, managers and administrators, each with their own permissions.",
        "Hazard reporting with photo evidence, inspections run from reusable templates, and findings raised from what an inspection turns up.",
        "Corrective actions with owners, due dates, evidence and verification.",
        "Review and approval steps: submitted inspections are reviewed, and risk assessments move through review to approval.",
        "An activity history on each record, in-app notifications, a dashboard that flags overdue actions, and reports on open items by workplace, overdue actions and risk assessments.",
      ],
      workflowHeading: "An inspection finding becomes a verified fix",
      workflow:
        "A safety officer records a finding, then raises one or more corrective actions against it, each assigned to a responsible person with a due date and priority. That person responds and uploads evidence. The safety officer verifies the evidence or sends it back. Only when every action is verified does the finding close.",
      state:
        "Nearing completion. Hazard reports, inspections, findings, corrective actions, risk assessments and reporting are built, and the project has been prepared for deployment.",
      stateDetail:
        "The dashboard images on this page are illustrative previews filled with demonstration data, not records from a real workplace, and some of their menu items show areas that are not part of the build described here. The corrective-action workflow is taken from the project’s own source.",
      source: {
        label: "Read more about SafetyOS on CynthiaMueni.com",
        href: "https://cynthiamueni.com/projects/safety-management-system",
        host: "cynthiamueni.com",
      },
      builtWith: ["React", "TypeScript", "Express", "PostgreSQL"],
    },
  },
  {
    slug: "cnc-learning-system",
    title: "CNC learning system",
    category: "Engineering education software",
    outcomeHeadline:
      "A transparent CNC planning tool that shows students every calculation between a part drawing and its G-code.",
    summary:
      "A Python-based CNC learning system for mechanical engineering students: it plans a simple milling job, calculates spindle speed and feed rate, and generates explained, educational G-code.",
    tags: ["Python", "FastAPI", "Next.js", "Research prototype"],
    status: "in-development",
    statusLabel: "Research prototype",
    disclosure: "Research and engineering by the Kipeo Digital team.",
    externalHref: "https://harunlucas.com/projects/python-cnc-automation",
    externalLabel: "Read more about the CNC project on HarunLucas.com",
    listing: {
      purpose:
        "Engineering students enter a simple milling task and see how each tool choice, spindle speed, feed rate and line of G-code is worked out, with the formula behind every number.",
      teaser: "Connect machining calculations, tool selection and CNC process planning.",
      contribution:
        "Research and engineering by the Kipeo Digital team: the Python planning engine, its API and the student and instructor interface.",
      pair: {
        main: {
          src: "/images/projects/cnc-learning-system/cnc-pocket-toolpath-simulation.webp",
          width: 1536,
          height: 1024,
          alt: "Monitor showing the CNC Learning System’s toolpath simulation: an end mill cutting a rounded rectangular pocket in an aluminium block, with the teal machining path spiralling inside the pocket and Pocket milling selected.",
        },
        pinned: {
          src: "/images/projects/cnc-learning-system/cnc-part-definition.webp",
          width: 1536,
          height: 1024,
          alt: "A learner holding a machined aluminium sample with a rectangular pocket beside a monitor showing the CNC Learning System’s Define the part screen, set to Aluminium and Rectangular pocket.",
        },
        caption: "A learner matches a real machined pocket to its drawing, then explores the toolpath that cuts it.",
        pin: {
          side: "right",
          inset: -3,
          width: 38,
          overlap: 0.42,
          rest: 1.4,
          mobile: { inset: -2, width: 50, overlap: 0.28 },
        },
      },
      media: {
        kind: "computation",
        title: "Drilling one hole",
        source: "Output of the system’s own engine, run on its documented demo task",
        inputs: [
          { label: "Hole", value: "Ø8 mm, 10 mm deep, at X75 Y45" },
          { label: "Tool", value: "T2 · 8 mm HSS twist drill" },
          { label: "Cutting speed", value: "25 m/min" },
          { label: "Feed per rev", value: "0.15 mm" },
        ],
        calculations: [
          { label: "Spindle speed", formula: "(25 × 1000) ÷ (π × 8)", result: "994.7 rpm → S995" },
          { label: "Feed rate", formula: "994.7 × 0.15", result: "149.2 mm/min → F149.2" },
        ],
        outputLabel: "Generated G-code",
        output: [
          "T2 M06",
          "S995 M03",
          "G00 Z25.000",
          "G00 X75.000 Y45.000",
          "G81 X75.000 Y45.000 Z-10.000 R3.000 F149.2",
          "G80",
          "G00 Z25.000",
          "M05",
        ],
        note: "Teaching values and educational G-code, not machine-ready output.",
      },
      caption:
        "Every S and F word in the program traces back to a formula the student can read, which is the point of the tool.",
      linkLabel: "Read the CNC learning system case study",
    },
    story: {
      audience: "Engineering students and instructors",
      evidenceLabel: "Output from the system’s engine",
      users:
        "CNC machining is usually taught in separate pieces: a lecture on cutting speeds, a CAM lab, a G-code handout. Commercial CAM software automates the whole chain but hides the reasoning. This system is for undergraduate mechanical engineering students, their instructors and self-learners who need to see how a G-code program is derived, step by step.",
      contribution: [
        "The Kipeo Digital team researched and built the system: the Python CNC engine, a FastAPI service and a Next.js interface.",
        "The engine validates the task, selects tools, calculates spindle speed and feed rate, sequences operations, generates toolpaths and FANUC-style G-code, and checks the program.",
        "Every result carries a plain-language explanation, and the engineering calculations are covered by automated tests.",
        "Student and instructor accounts, with an instructor workspace for reviewing students’ work, plus consent-based research participation for evaluating the tool.",
      ],
      workflowHeading: "From a drilled hole to G-code",
      workflow:
        "The documented demo task is a 100 × 60 × 20 mm aluminium block with one pocket and one 8 mm hole. For the hole, the engine selects an 8 mm twist drill, works out the spindle speed and feed rate from the teaching data, and writes a G81 drilling cycle. Each line of the program is explained to the student, including why the drill returns to a safe height before moving.",
      state:
        "Research prototype in active development. Version 1 covers three-axis milling of one pocket and one drilled hole, end to end, from task entry to verified, explained G-code.",
      stateDetail:
        "The cutting data is labelled illustrative teaching data, and the G-code is educational: it is not meant to be run on a physical machine without qualified review.",
      source: {
        label: "Read more about the CNC project on HarunLucas.com",
        href: "https://harunlucas.com/projects/python-cnc-automation",
        host: "harunlucas.com",
      },
      builtWith: ["Python", "FastAPI", "Next.js", "TypeScript", "SQLAlchemy"],
    },
  },
  {
    slug: "cynthiamueni",
    title: "CynthiaMueni.com",
    category: "Professional portfolio website",
    outcomeHeadline: "A clear, credential-led site for an HSE and EHS-systems professional.",
    summary:
      "A professional website for an occupational safety and EHS-systems specialist, built to present expertise and credentials clearly to an international audience.",
    image: "/images/projects/related-websites/cynthiamueni-home.webp",
    imageAlt: "CynthiaMueni.com homepage, an occupational safety and EHS-systems professional site",
    tags: ["Professional portfolio", "HSE & safety"],
    status: "live",
    disclosure: "Related website work associated with the Kipeo Digital team.",
    externalHref: "https://cynthiamueni.com",
    externalLabel: "Visit CynthiaMueni.com",
  },
  {
    slug: "harunlucas",
    title: "HarunLucas.com",
    category: "Engineering and systems-development portfolio",
    outcomeHeadline: "An engineering portfolio built to make technical project work easy to review.",
    summary:
      "A portfolio website for an engineering and systems-development practice, structured around clear project write-ups rather than a generic template.",
    image: "/images/projects/related-websites/harunlucas-home.webp",
    imageAlt: "HarunLucas.com homepage, an engineering and systems-development portfolio site",
    tags: ["Portfolio website", "Engineering"],
    status: "live",
    disclosure: "Related website work associated with the Kipeo Digital team.",
    externalHref: "https://harunlucas.com",
    externalLabel: "Visit HarunLucas.com",
  },
  {
    slug: "lorex-enterprises",
    title: "Digital Marketing and SEO for an Engineering and HSE Consultancy",
    category: "Digital marketing & SEO",
    group: "growth",
    publication: "published",
    outcomeHeadline:
      "Ongoing digital marketing and search engine optimisation for a Nairobi engineering, construction and HSE consultancy.",
    summary:
      "Kipeo Digital provides ongoing digital marketing and SEO for Lorex Enterprises Limited, a Nairobi-based engineering, construction and health, safety and environment consultancy.",
    tags: ["Digital marketing", "SEO"],
    status: "live",
    statusLabel: "Ongoing",
    disclosure:
      "Kipeo Digital’s role is digital marketing and SEO. The design and development of the Lorex Enterprises website are not credited to Kipeo Digital.",
    externalHref: "https://lorex.co.ke",
    externalLabel: "Visit the Lorex Enterprises website",
    client: {
      name: "Lorex Enterprises",
      legalName: "Lorex Enterprises Limited",
      website: { href: "https://lorex.co.ke", host: "lorex.co.ke" },
      industry: "Engineering, construction and HSE consultancy",
      location: "Nairobi, Kenya",
    },
    engagement: {
      status: "ongoing",
      services: ["Digital marketing", "Search engine optimisation (SEO)"],
      serviceGroups: ["seo-and-digital-growth"],
    },
    seo: {
      title: "Lorex Enterprises: Digital Marketing and SEO | Kipeo Digital",
      description:
        "How Kipeo Digital supports Lorex Enterprises Limited, a Nairobi engineering, construction and HSE consultancy, with ongoing digital marketing and SEO.",
    },
    growth: {
      teaser: "Ongoing SEO and digital marketing for a Nairobi engineering and HSE consultancy.",
      overview:
        "Lorex Enterprises Limited is a Kenyan company headquartered in Nairobi. Its work is primarily consultancy, complemented by construction: health, safety and environment services such as occupational health and safety training, risk assessments and compliance audits, alongside road works, civil and structural engineering, general construction and the supply of construction materials.",
      overviewSource: {
        label: "About Lorex Enterprises, on lorex.co.ke",
        href: "https://lorex.co.ke/about",
        host: "lorex.co.ke",
      },
      relatedInsights: [
        "local-seo-for-service-businesses",
        "website-traffic-but-no-enquiries",
        "which-marketing-channels-bring-paying-clients",
      ],
    },
  },
  {
    slug: "safetec-solutions",
    title: "Digital Marketing and SEO for a Safety and Environmental Consultancy",
    category: "Digital marketing & SEO",
    group: "growth",
    publication: "published",
    featured: true,
    outcomeHeadline:
      "Ongoing digital marketing and search engine optimisation for a Kenyan safety, health and environmental consultancy.",
    summary:
      "Kipeo Digital provides ongoing digital marketing and SEO for Safetec Solutions Limited, a Kenyan environment, health and safety consultancy.",
    tags: ["Digital marketing", "SEO"],
    status: "live",
    statusLabel: "Ongoing",
    disclosure:
      "Kipeo Digital’s role is digital marketing and SEO. The design and development of the Safetec Solutions website are not credited to Kipeo Digital.",
    externalHref: "https://safetec.co.ke",
    externalLabel: "Visit the Safetec Solutions website",
    client: {
      name: "Safetec Solutions",
      legalName: "Safetec Solutions Limited",
      website: { href: "https://safetec.co.ke", host: "safetec.co.ke" },
      industry: "Safety, health and environmental consultancy",
      location: "Kenya",
    },
    engagement: {
      status: "ongoing",
      services: ["Digital marketing", "Search engine optimisation (SEO)"],
      serviceGroups: ["seo-and-digital-growth"],
    },
    seo: {
      title: "Safetec Solutions: Digital Marketing and SEO | Kipeo Digital",
      description:
        "How Kipeo Digital supports Safetec Solutions Limited, a Kenyan safety, health and environmental consultancy, with ongoing digital marketing and SEO.",
    },
    growth: {
      teaser: "Ongoing SEO and digital marketing for a Kenyan safety, health and environmental consultancy.",
      overview:
        "Safetec Solutions Limited, incorporated in Kenya in 2008, is an environment, health and safety consultancy. Its services include occupational safety and health audits and risk assessments, fire safety audits and training, environmental audits and assessments, air-quality, noise and stack-emission measurement, statutory training and the examination of plant and equipment, for sectors ranging from manufacturing and construction to healthcare, education and government.",
      overviewSource: {
        label: "Safetec Solutions, on safetec.co.ke",
        href: "https://safetec.co.ke",
        host: "safetec.co.ke",
      },
      relatedInsights: [
        "local-seo-for-service-businesses",
        "website-redesign-seo-checklist",
        "website-traffic-but-no-enquiries",
      ],
    },
  },
];

export function groupFor(study: CaseStudy): PortfolioGroup {
  return study.group ?? "software";
}

/** The name to show on cards, breadcrumbs and links: the client for growth work, otherwise the project. */
export function displayNameFor(study: CaseStudy): string {
  return study.client?.name ?? study.title;
}

export const indexedCaseStudies = caseStudies.filter(
  (study): study is CaseStudy & { listing: NonNullable<CaseStudy["listing"]> } => Boolean(study.listing),
);

export type GrowthCaseStudy = CaseStudy & {
  group: "growth";
  client: ClientDetails;
  engagement: Engagement;
  growth: GrowthStory;
};

export function isGrowthStudy(study: CaseStudy): study is GrowthCaseStudy {
  return study.group === "growth" && Boolean(study.client && study.engagement && study.growth);
}

/** Marketing and SEO engagements, in array order (drafts included; filter with `work-visibility`). */
export const growthCaseStudies = caseStudies.filter(isGrowthStudy);
