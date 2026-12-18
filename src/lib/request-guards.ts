import { siteConfig } from "@/content/site-config";

/** Shared by every API route that accepts a public form submission (`/api/contact`, `/api/impact-build`, ...). */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/**
 * The origins a form may be posted from in a production build: the
 * canonical domain and its www form, plus, on a Vercel Preview deployment
 * only, that deployment's own generated hostnames (so previews can be
 * tested end to end without opening production to other origins).
 */
export function allowedOrigins(): string[] {
  const canonical = new URL(siteConfig.url);
  const origins = [canonical.origin, `${canonical.protocol}//www.${canonical.host}`];

  if (process.env.VERCEL_ENV === "preview") {
    for (const host of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]) {
      if (host) origins.push(`https://${host}`);
    }
  }
  return origins;
}

export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // not every legitimate same-site request sends one
  if (process.env.NODE_ENV !== "production") return true;

  try {
    return allowedOrigins().includes(new URL(origin).origin);
  } catch {
    return false;
  }
}
