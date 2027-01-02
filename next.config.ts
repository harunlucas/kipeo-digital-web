import type { NextConfig } from "next";
import path from "node:path";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  images: {
    // Serve the files in public/ directly. Vercel's image optimiser answers
    // 402 (OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED) once the plan's allowance
    // is used up, which left new images blank on the live site (2027-01-02).
    // Images are therefore sent at the size they are saved: keep them
    // compressed WebP. Remove this line only with enough allowance on the plan.
    unoptimized: true,
    // 75 is the Next.js default. 90 is used by the detailed interface images
    // on /services and /work (`service-figure.tsx`, `project-image-pair.tsx`),
    // where fine lettering must stay sharp.
    qualities: [75, 90],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Permanently send the old production Vercel alias to the canonical
      // domain. Scoped to that exact hostname via `has: [{ type: "host" }]`
      // so it never matches preview deployments (each gets its own
      // generated hostname) or the canonical domain itself — no loop risk.
      {
        source: "/:path*",
        has: [{ type: "host", value: "kipeo-digital-web.vercel.app" }],
        destination: "https://kipeodigital.com/:path*",
        permanent: true,
      },
      // Page 1 of the Insights archive lives at /insights itself.
      { source: "/insights/page/1", destination: "/insights", permanent: true },
    ];
  },
};

/*
  Plugins are given as strings so Turbopack can load them (functions can't
  cross into Rust). The local plugin is given as an absolute path (still a
  string): under Turbopack the loader does not resolve relative paths from
  the project directory.
  - remark-gfm: tables, task lists, strikethrough and autolinks in articles.
  - rehype-insight-outline: heading ids plus the `toc`, `wordCount` and
    `usedComponents` exports each Insights article carries.
*/
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: [path.join(process.cwd(), "src/lib/mdx/rehype-insight-outline.mjs")],
  },
});

export default withMDX(nextConfig);
