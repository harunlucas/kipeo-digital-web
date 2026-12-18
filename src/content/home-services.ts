import { serviceGroups, type ServiceGroupId } from "@/content/service-groups";

/**
 * Homepage "What we build" copy and imagery, one entry per service group.
 *
 * Identity (id, number, order, link to the matching `/services` section) is
 * not repeated here: it comes from `serviceGroups`, the canonical list. This
 * file only adds what the homepage showcase needs on top of it: a display
 * title, a one-sentence summary and an illustrative image. Typed as a
 * `Record<ServiceGroupId, …>` so a new service group can't be added without
 * homepage copy for it.
 *
 * The images are illustrative service concepts (1448×1086, 4:3), not client
 * projects or staff photographs, and their alt text describes them as such.
 * Sources are recorded in `docs/image-assets.md`.
 */
type HomeServiceCopy = {
  title: string;
  summary: string;
  image: { src: string; alt: string };
};

const homeServiceCopy: Record<ServiceGroupId, HomeServiceCopy> = {
  "software-and-business-systems": {
    title: "Software & Business Systems",
    summary:
      "Custom applications and business management systems that simplify workflows, connect information and support everyday operations.",
    image: {
      src: "/images/services/software-business-systems-purchase-approvals.webp",
      alt: "Illustrative concept: a laptop showing a purchase approvals system, with open requests, their status and an approval workflow for the selected request.",
    },
  },
  "operational-and-technical-software": {
    title: "Operational & Technical Software",
    summary:
      "Purpose-built software for safety, compliance, engineering, maintenance and technical operations.",
    image: {
      src: "/images/services/operational-software-pump-inspection.webp",
      alt: "Illustrative concept: a rugged tablet held beside an industrial transfer pump, showing the pump's inspection checklist and a planned maintenance action.",
    },
  },
  "websites-and-commerce": {
    title: "Websites & E-commerce",
    summary:
      "Professional websites, content platforms and online stores designed around your business and customers.",
    image: {
      src: "/images/services/websites-ecommerce-furniture-store.webp",
      alt: "Illustrative concept: a furniture online store shown on a desktop monitor and a phone, with the same accent chair product page on both.",
    },
  },
  "seo-and-digital-growth": {
    title: "SEO & Digital Growth",
    summary:
      "Technical SEO, content optimization and analytics to improve search visibility and digital measurement.",
    image: {
      src: "/images/services/seo-search-performance-review.webp",
      alt: "Illustrative concept: an analyst reviewing a search performance report on a laptop, with weekly clicks, top search queries and a printed content audit beside it.",
    },
  },
  "integration-deployment-and-support": {
    title: "Integration, Deployment & Support",
    summary:
      "Connect your applications, deploy reliably and keep your digital systems running through ongoing technical support.",
    image: {
      src: "/images/services/integration-deployment-workspace.webp",
      alt: "Illustrative concept: a hand sketching an app, API, database and email integration diagram in a notebook, beside technical documents and a laptop reporting a completed deployment.",
    },
  },
};

export type HomeService = HomeServiceCopy & {
  id: ServiceGroupId;
  number: string;
  href: string;
};

/** The five services in canonical order, ready for the homepage showcase. */
export const homeServices: HomeService[] = serviceGroups
  .filter((group) => group.published)
  .map(({ id, number, href }) => ({ id, number, href, ...homeServiceCopy[id] }));
