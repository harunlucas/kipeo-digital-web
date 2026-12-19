"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";
import { LinkedInIcon, WhatsAppIcon } from "@/components/ui/brand-icons";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/analytics";

/**
 * Quiet share controls: copy link, LinkedIn, WhatsApp, email, and the
 * device's own share sheet where the browser offers one (shown only after
 * hydration, so the server HTML never promises a button that can't work).
 * The three network links are plain anchors and work without JavaScript.
 * Labels are text, not brand logos.
 */
export function ArticleShare({
  url,
  title,
  articleId,
  layout = "row",
  size = "regular",
}: {
  url: string;
  title: string;
  articleId: string;
  layout?: "row" | "stack";
  /** `compact` for the desktop sidebar (still ≥36px targets). */
  size?: "regular" | "compact";
}) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must wait for the browser
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const encodedUrl = encodeURIComponent(url);
  const links = [
    {
      method: "linkedin" as const,
      label: "LinkedIn",
      icon: LinkedInIcon,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      method: "whatsapp" as const,
      label: "WhatsApp",
      icon: WhatsAppIcon,
      href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      trackEvent("share_click", { article_id: articleId, method: "copy" });
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  const item = cn(
    "inline-flex items-center rounded-full border border-neutral-300 font-medium text-paper-foreground transition-colors hover:border-teal-strong hover:text-teal-strong motion-reduce:transition-none",
    size === "compact" ? "min-h-9 gap-1.5 px-3 text-xs" : "min-h-10 gap-2 px-3.5 text-[0.8125rem]",
  );

  return (
    <div className={cn("flex flex-wrap gap-2", layout === "stack" && "flex-col items-start")}>
      <button type="button" onClick={copy} className={item}>
        {copied ? <Check aria-hidden className="h-3.5 w-3.5" /> : <Link2 aria-hidden className="h-3.5 w-3.5" />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      {links.map((link) => (
        <a
          key={link.method}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("share_click", { article_id: articleId, method: link.method })}
          className={item}
        >
          <link.icon className="h-3.5 w-3.5" />
          {link.label}
          <span className="sr-only"> (share, opens in a new tab)</span>
        </a>
      ))}
      <a
        href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\n\n${url}`)}`}
        onClick={() => trackEvent("share_click", { article_id: articleId, method: "email" })}
        className={item}
      >
        <Mail aria-hidden className="h-3.5 w-3.5" />
        Email
      </a>
      {canShare ? (
        <button
          type="button"
          onClick={() => {
            trackEvent("share_click", { article_id: articleId, method: "native" });
            navigator.share({ title, url }).catch(() => {});
          }}
          className={cn(item, "lg:hidden")}
        >
          <Share2 aria-hidden className="h-3.5 w-3.5" />
          More options
        </button>
      ) : null}
      <span role="status" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}
