import { siteConfig } from "@/content/site-config";

type FaqItem = { question: string; answer: string };

/** Stable node id, so other JSON-LD (articles, the blog) can reference the organisation. */
export const ORGANIZATION_ID = `${siteConfig.url}/#organization`;

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    telephone: siteConfig.phoneE164,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    areaServed: "Worldwide",
  };
}

export function professionalServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    telephone: siteConfig.phoneE164,
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    areaServed: "Worldwide",
  };
}

export function contactPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${siteConfig.name}`,
    url: `${siteConfig.url}/contact`,
    about: organizationSchema(),
  };
}

export function webPageSchema({ name, url, description }: { name: string; url: string; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    url,
    description,
    about: organizationSchema(),
  };
}

export function aboutPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${siteConfig.name}`,
    url: `${siteConfig.url}/about`,
    about: organizationSchema(),
  };
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

const BLOG_ID = `${siteConfig.url}/insights#blog`;

const publisherRef = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: siteConfig.name,
  url: siteConfig.url,
  logo: { "@type": "ImageObject", url: `${siteConfig.url}/apple-icon`, width: 180, height: 180 },
};

type PersonOrOrg = { type: "Organization" | "Person"; name: string; url: string };

function personOrOrg(entity: PersonOrOrg) {
  if (entity.type === "Organization" && entity.name === siteConfig.name) {
    return { "@type": "Organization", "@id": ORGANIZATION_ID, name: entity.name, url: `${siteConfig.url}${entity.url}` };
  }
  return { "@type": entity.type, name: entity.name, url: `${siteConfig.url}${entity.url}` };
}

type BlogPostingInput = {
  url: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  category: { label: string };
  tags: string[];
  wordCount: number;
  author: PersonOrOrg;
  reviewer?: PersonOrOrg;
  image?: { src: string; width: number; height: number };
  /** Absolute URL of the 1200×630 share image. */
  shareImage: string;
};

/**
 * BlogPosting for one article. Every value is visible on the page: the H1,
 * the introduction, the dates, the byline, the category. Dates are the
 * calendar days shown (ISO 8601 date form; no invented time of day).
 */
export function blogPostingSchema(insight: BlogPostingInput) {
  const url = `${siteConfig.url}${insight.url}`;
  const images = [
    ...(insight.image
      ? [{ "@type": "ImageObject", url: `${siteConfig.url}${insight.image.src}`, width: insight.image.width, height: insight.image.height }]
      : []),
    { "@type": "ImageObject", url: insight.shareImage, width: 1200, height: 630 },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: insight.title,
    description: insight.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: images,
    datePublished: insight.publishedAt,
    dateModified: insight.updatedAt ?? insight.publishedAt,
    articleSection: insight.category.label,
    keywords: insight.tags.join(", "),
    wordCount: insight.wordCount,
    inLanguage: "en",
    author: personOrOrg(insight.author),
    ...(insight.reviewer ? { reviewedBy: personOrOrg(insight.reviewer) } : {}),
    publisher: publisherRef,
    isPartOf: { "@type": "Blog", "@id": BLOG_ID },
  };
}

/** The Insights publication, listing the articles shown on this archive page. */
export function blogSchema({
  url,
  description,
  posts,
}: {
  url: string;
  description: string;
  posts: { url: string; title: string; publishedAt: string; updatedAt?: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": BLOG_ID,
    name: `${siteConfig.name} Insights`,
    url,
    description,
    inLanguage: "en",
    publisher: publisherRef,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      "@id": `${siteConfig.url}${post.url}#article`,
      headline: post.title,
      url: `${siteConfig.url}${post.url}`,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt ?? post.publishedAt,
    })),
  };
}

export function breadcrumbListSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * A client case-study page: a WebPage published by Kipeo Digital, about the
 * client organisation, naming only the services Kipeo provides. No ratings,
 * reviews or figures are added here; those would have to be visible on the
 * page and approved by the client first.
 */
export function caseStudyPageSchema({
  url,
  title,
  description,
  client,
  services,
}: {
  url: string;
  title: string;
  description: string;
  client: { legalName: string; website?: string };
  services: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: "en",
    publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: siteConfig.name, url: siteConfig.url },
    about: {
      "@type": "Organization",
      name: client.legalName,
      ...(client.website ? { url: client.website } : {}),
    },
    mentions: services.map((service) => ({
      "@type": "Service",
      name: service,
      provider: { "@type": "Organization", "@id": ORGANIZATION_ID },
    })),
  };
}
