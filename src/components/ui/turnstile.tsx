"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { AlertCircle, Check, LoaderCircle, RotateCw } from "lucide-react";
import { siteConfig } from "@/content/site-config";
import { cn } from "@/lib/cn";

type TurnstileRenderOptions = {
  sitekey: string;
  action?: string;
  theme?: "light" | "dark" | "auto";
  size?: "normal" | "flexible" | "compact";
  appearance?: "always" | "execute" | "interaction-only";
  retry?: "auto" | "never";
  "retry-interval"?: number;
  "refresh-expired"?: "auto" | "manual" | "never";
  "refresh-timeout"?: "auto" | "manual" | "never";
  language?: string;
  callback?: (token: string) => void;
  "error-callback"?: (code: string) => boolean | void;
  "expired-callback"?: () => void;
  "timeout-callback"?: () => void;
  "before-interactive-callback"?: () => void;
  "unsupported-callback"?: () => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string | undefined;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Public site key; inlined at build time. */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

/**
 * Whether forms must collect a Turnstile token before sending. Mirrors
 * `isTurnstileRequired` on the server (src/lib/turnstile.ts): always in a
 * production build, and in development whenever a site key is configured.
 */
export const turnstileRequired = Boolean(SITE_KEY) || process.env.NODE_ENV === "production";

// `render=explicit` stops api.js scanning the page for implicit widgets:
// every widget here is created by `turnstile.render`.
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SCRIPT_TIMEOUT_MS = 15_000;
const AUTO_RETRY_DELAYS_MS = [3_000, 8_000];

let scriptPromise: Promise<TurnstileApi> | null = null;

/**
 * Loads api.js once for the whole page; every widget shares it. A failed
 * or timed-out load is forgotten (and its tag removed), so a later retry
 * starts from scratch instead of reusing the failure.
 */
function loadTurnstileScript(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.dataset.kipeoTurnstile = "";

    const fail = () => {
      window.clearTimeout(timer);
      script.remove();
      scriptPromise = null;
      reject(new Error("Turnstile script failed to load"));
    };
    const timer = window.setTimeout(fail, SCRIPT_TIMEOUT_MS);

    script.onload = () => {
      window.clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return scriptPromise;
}

type Status =
  | "loading" // fetching api.js or rendering the widget
  | "ready" // widget shown, waiting for the visitor (or running its check)
  | "verified" // a valid token is held
  | "expired" // token expired; the widget is refreshing itself
  | "error" // the widget reported an error; `message` explains
  | "unavailable"; // api.js couldn't load, or no site key in a production build

type Problem = { message: string; detail?: string };

/**
 * Error codes (https://developers.cloudflare.com/turnstile/troubleshooting/client-side-errors/error-codes/)
 * that no retry will fix: they mean the widget's configuration doesn't
 * match this page. The visitor gets the email fallback; the code goes to
 * the console for whoever is diagnosing it.
 */
function describeError(code: string): Problem {
  if (/^110(100|110|200|420|430)/.test(code) || /^4000(20|70)/.test(code)) {
    return {
      message: "Our security check can’t run on this page at the moment.",
      detail: "configuration",
    };
  }
  if (/^1105(00|10)/.test(code)) {
    return { message: "Your browser isn’t supported by our security check. Please update it, or try another browser." };
  }
  if (code.startsWith("200100")) {
    return { message: "Your device’s clock looks incorrect, which stops the security check. Please correct it and retry." };
  }
  return { message: "The security check didn’t complete." };
}

function currentTheme(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export type TurnstileHandle = {
  /** Discards the current token and fetches a fresh one (tokens are single-use). */
  reset: () => void;
};

type TurnstileProps = {
  /** Sent to Cloudflare and checked by the server, so a token only works for its own form. */
  action: string;
  /** Called with the token, or "" when there's no valid token. */
  onTokenChange: (token: string) => void;
  /** Set when the visitor tried to send without a token: shows a prompt. */
  attention?: boolean;
  ref?: Ref<TurnstileHandle>;
  className?: string;
};

/**
 * Cloudflare Turnstile, rendered explicitly so several forms (the /contact
 * form and the Start a Project panel) can each own a widget on the same
 * page, mounting and unmounting cleanly as the panel opens and closes.
 *
 * Renders nothing in development without a site key (the server skips
 * verification there too). In a production build without a site key it
 * shows the email fallback instead, because the server will refuse
 * unverified submissions.
 */
export function Turnstile({ action, onTokenChange, attention = false, ref, className }: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const statusRef = useRef<Status>("loading");
  const autoRetriesRef = useRef(0);
  const [status, setStatusState] = useState<Status>(SITE_KEY ? "loading" : "unavailable");
  const [problem, setProblem] = useState<Problem | null>(null);
  // Bumping this tears the widget down and renders a new one.
  const [renderKey, setRenderKey] = useState(0);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  });

  const setStatus = useCallback((next: Status, nextProblem: Problem | null = null) => {
    statusRef.current = next;
    setStatusState(next);
    setProblem(nextProblem);
  }, []);

  const rerender = useCallback(() => {
    onTokenChangeRef.current("");
    setStatus("loading");
    setRenderKey((key) => key + 1);
  }, [setStatus]);

  const reset = useCallback(() => {
    onTokenChangeRef.current("");
    const widgetId = widgetIdRef.current;
    if (widgetId && window.turnstile) {
      try {
        window.turnstile.reset(widgetId);
        setStatus("ready");
        return;
      } catch {
        // Widget is gone (e.g. its iframe was removed): render a new one.
      }
    }
    rerender();
  }, [rerender, setStatus]);

  useImperativeHandle(ref, () => ({ reset }), [reset]);

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return;
    const node = containerRef.current;
    let cancelled = false;
    let retryTimer: number | undefined;

    loadTurnstileScript()
      .then((api) => {
        if (cancelled) return;
        autoRetriesRef.current = 0;
        const widgetId = api.render(node, {
          sitekey: SITE_KEY,
          action,
          theme: currentTheme(),
          size: "flexible",
          appearance: "always",
          retry: "auto",
          "retry-interval": 8_000,
          "refresh-expired": "auto",
          "refresh-timeout": "auto",
          language: "auto",
          callback: (token) => {
            onTokenChangeRef.current(token);
            setStatus("verified");
          },
          "expired-callback": () => {
            // `refresh-expired: auto` fetches a new token on its own.
            onTokenChangeRef.current("");
            setStatus("expired");
          },
          "timeout-callback": () => {
            // The interactive check wasn't completed in time; it refreshes itself.
            onTokenChangeRef.current("");
            setStatus("ready");
          },
          "before-interactive-callback": () => setStatus("ready"),
          "unsupported-callback": () => {
            onTokenChangeRef.current("");
            setStatus("error", describeError("110500"));
          },
          "error-callback": (code) => {
            onTokenChangeRef.current("");
            const described = describeError(String(code));
            if (described.detail === "configuration") {
              console.warn(
                `Turnstile error ${code}: the widget’s configuration doesn’t match this page (check the site key and the hostnames allowed for it in Cloudflare).`,
              );
            } else {
              console.warn(`Turnstile error ${code}`);
            }
            setStatus("error", described);
            // Handled: `retry: auto` keeps trying in the background for
            // recoverable errors, and the Retry button resets on demand.
            return true;
          },
        });
        widgetIdRef.current = widgetId ?? null;
        if (statusRef.current === "loading") setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        // Network trouble or a blocker stopped api.js: try again quietly a
        // couple of times before asking the visitor.
        const attempt = autoRetriesRef.current;
        if (attempt < AUTO_RETRY_DELAYS_MS.length) {
          autoRetriesRef.current = attempt + 1;
          retryTimer = window.setTimeout(() => setRenderKey((key) => key + 1), AUTO_RETRY_DELAYS_MS[attempt]);
          return;
        }
        setStatus("unavailable", {
          message: "We couldn’t load our security check. Please check your connection or any content blockers, then retry.",
        });
      });

    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      // The token belonged to this widget: never let a form keep a stale one.
      onTokenChangeRef.current("");
      const widgetId = widgetIdRef.current;
      widgetIdRef.current = null;
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // Already gone.
        }
      }
    };
  }, [action, renderKey, setStatus]);

  // Recover automatically when the connection comes back.
  useEffect(() => {
    if (status !== "unavailable" || !SITE_KEY) return;
    const onOnline = () => {
      autoRetriesRef.current = 0;
      rerender();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [status, rerender]);

  // Follow the site theme. A verified widget is left alone: re-rendering
  // it would throw away a completed check for a cosmetic change.
  useEffect(() => {
    if (!SITE_KEY) return;
    let theme = currentTheme();
    const observer = new MutationObserver(() => {
      const next = currentTheme();
      if (next === theme) return;
      theme = next;
      if (statusRef.current !== "verified") rerender();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [rerender]);

  if (!turnstileRequired) return null;

  const canRetry = Boolean(SITE_KEY) && (status === "error" || status === "unavailable");

  return (
    <div className={cn("flex flex-col gap-2", className)} data-turnstile-status={status}>
      {SITE_KEY && (
        <div
          ref={containerRef}
          // Reserves the widget's height while it loads (no layout jump), and
          // collapses when api.js couldn't load so no empty box is left.
          className={cn("w-full max-w-full", status === "unavailable" ? "hidden" : "min-h-[65px]")}
        />
      )}

      <div aria-live="polite" className="text-sm leading-relaxed">
        {status === "loading" && (
          <p className="flex items-center gap-2 text-slate-muted">
            <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
            Loading security check…
          </p>
        )}
        {status === "verified" && (
          <p className="flex items-center gap-2 font-medium text-teal-strong">
            <Check className="h-4 w-4" aria-hidden />
            Security check complete.
          </p>
        )}
        {status === "expired" && (
          <p className="flex items-center gap-2 text-slate-muted">
            <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
            Your security check expired. Refreshing it…
          </p>
        )}
        {status === "ready" && attention && (
          <p className="font-medium text-error-fg">Please complete the security check above before sending.</p>
        )}
        {(status === "error" || status === "unavailable") && (
          <div className="rounded-lg border border-error/40 bg-error-surface p-3 text-error-fg">
            <p className="flex items-start gap-2 font-medium">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                {SITE_KEY ? problem?.message : "Our security check is temporarily unavailable."} Your details are
                kept here. You can also email us at{" "}
                <a href={`mailto:${siteConfig.email}`} className="underline underline-offset-2">
                  {siteConfig.email}
                </a>
                .
              </span>
            </p>
            {canRetry && (
              <button
                type="button"
                onClick={() => {
                  autoRetriesRef.current = 0;
                  if (status === "unavailable") rerender();
                  else reset();
                }}
                className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-error/50 px-4 text-sm font-medium transition-colors hover:bg-page/60"
              >
                <RotateCw className="h-4 w-4" aria-hidden />
                Retry security check
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
