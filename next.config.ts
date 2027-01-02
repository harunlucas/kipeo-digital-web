import type { NextConfig } from "next";
import path from "node:path";
import createMDX from "@next/mdx";
import { DEVICE_SIZES, IMAGE_SIZES } from "./scripts/lib/images.mjs";

const nextConfig: NextConfig = {
  images: {
    // Images are resized by our own build step (scripts/optimise-images.mjs)
    // and picked by this loader. Vercel's image optimiser is not used: it
    // answers 402 once the plan's allowance runs out, which left images blank
    // on the live site on 2027-01-02.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    imageSizes: IMAGE_SIZES,
    deviceSizes: DEVICE_SIZES,
    // The `quality` values components may ask for. The build step sets the real
    // one: higher for interface screenshots, where fine lettering must stay sharp.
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
      // File names carry a content hash, so a changed image gets a new URL.
      {
        source: "/optimised/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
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
