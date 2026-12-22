"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, CircleAlert, LoaderCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Turnstile, turnstileRequired, type TurnstileHandle } from "@/components/ui/turnstile";
import { enquiryCopy, enquiryServiceOptions, isEnquiryServiceId, type EnquiryServiceId } from "@/content/enquiry";
import { siteConfig } from "@/content/site-config";
import { contactFormSchema, enquiryFieldOrder, type EnquiryDraft } from "@/lib/contact-schema";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/analytics";
import { newSubmissionId, parseFormResponse, type FormFailureKind } from "@/lib/form-response";
import { useEnquiry } from "./enquiry-provider";

type FieldKey = (typeof enquiryFieldOrder)[number];
type FieldErrors = Partial<Record<FieldKey, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "failed"; reason: FormFailureKind | "network" }
  | { kind: "success"; acknowledgementSent: boolean };

/** What the visitor sees for each failure. Their message always stays in the form. */
const failureCopy: Record<FormFailureKind | "network", { title: string; body: string }> = {
  verification: {
    title: "The security check needs to be completed again.",
    body: "It expired or couldn’t be confirmed, so nothing was sent. It’s refreshing now: once it shows complete, send your enquiry again.",
  },
  "verification-unavailable": {
    title: "We couldn’t complete the security check just now.",
    body: "Nothing was sent. Your message is still here. Try again in a moment, or email it to",
  },
  "rate-limited": {
    title: "Too many attempts in a short time.",
    body: "Nothing was sent. Your message is still here. Please wait a few minutes and try again, or email it to",
  },
  "in-progress": {
    title: "Your enquiry is already being sent.",
    body: "Please wait a moment before trying again. If you don’t see a confirmation, email us at",
  },
  delivery: {
    title: "We couldn’t send your enquiry.",
    body: "Nothing was sent. Your message is still here. Try again, or email it to",
  },
  blocked: {
    title: "We couldn’t send your enquiry.",
    body: "Your message is still here. Try again, or email it to",
  },
  validation: {
    title: "Please check the highlighted fields.",
    body: "Your message is still here. If the problem continues, email it to",
  },
  network: {
    title: "We couldn’t reach our server.",
    body: "Check your connection and try again. Your message is still here, or you can email it to",
  },
};

const inputClasses =
  "mt-1.5 block min-h-11 w-full rounded-lg border bg-field px-3.5 py-2.5 text-base text-fg transition-colors placeholder:text-fg-muted hover:border-slate-muted/60 focus-visible:border-focus aria-[invalid=true]:bg-error-surface/40 disabled:cursor-not-allowed disabled:border-line-subtle disabled:bg-surface disabled:text-fg-muted sm:text-sm";
const labelClasses = "flex items-baseline gap-1.5 text-sm font-medium text-paper-foreground";

/** A field's error, linked by `aria-describedby`; the icon is decorative. */
function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-error-fg">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

function RequiredMark() {
  return (
    <>
      <span aria-hidden className="text-teal-strong">
        *
      </span>
      <span className="sr-only">(required)</span>
    </>
  );
}

function collectErrors(issues: readonly { path: readonly PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && (enquiryFieldOrder as readonly string[]).includes(key)) {
      const field = key as FieldKey;
      if (!errors[field]) errors[field] = issue.message;
    }
  }
  return errors;
}

type EnquiryFormProps = {
  /** "panel" is the site-wide dialog; "page" is the inline form on /contact. */
  context: "panel" | "page";
  /** Panel only — the success view's close action. */
  onClose?: () => void;
};

/**
 * The one project enquiry form, shared by the right-side panel and /contact.
 * Values live in the site-wide draft (`useEnquiry`), so they survive closing
 * the panel, navigating, and a failed send; only a successful send clears
 * them. Submits to the existing `/api/contact` route.
 */
export function EnquiryForm({ context, onClose }: EnquiryFormProps) {
  const idPrefix = useId();
  const { draft, updateField, clearDraft, applyCtaService } = useEnquiry();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileAttention, setTurnstileAttention] = useState(false);
  const turnstileRef = useRef<TurnstileHandle>(null);
  const turnstileAreaRef = useRef<HTMLDivElement>(null);
  // One id per enquiry until it's delivered, so a retry of an enquiry the
  // server already sent returns the original success instead of a duplicate.
  const submissionIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);

  const id = (key: string) => `${idPrefix}-${key}`;

  // /contact?service=… — carries a service-specific CTA's choice into the
  // full-page form (new tab, no-JS-then-hydrate, or a shared link). Applied
  // only while the draft is untouched, like any other CTA.
  useEffect(() => {
    if (context !== "page") return;
    const service = new URLSearchParams(window.location.search).get("service");
    if (isEnquiryServiceId(service)) applyCtaService(service);
  }, [context, applyCtaService]);

  function setField<K extends keyof EnquiryDraft>(key: K, value: EnquiryDraft[K]) {
    updateField(key, value);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function focusFirstInvalid(fieldErrors: FieldErrors) {
    const first = enquiryFieldOrder.find((key) => fieldErrors[key]);
    if (first) requestAnimationFrame(() => document.getElementById(id(first))?.focus());
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    submissionIdRef.current ??= newSubmissionId();
    const candidate = {
      ...draft,
      honeypot,
      turnstileToken,
      submissionId: submissionIdRef.current,
      source: context === "page" ? ("contact-page" as const) : ("start-project-panel" as const),
    };
    const local = contactFormSchema.safeParse(candidate);
    if (!local.success) {
      const fieldErrors = collectErrors(local.error.issues);
      setErrors(fieldErrors);
      setStatus({ kind: "idle" });
      focusFirstInvalid(fieldErrors);
      return;
    }

    if (turnstileRequired && !turnstileToken) {
      setErrors({});
      setStatus({ kind: "idle" });
      setTurnstileAttention(true);
      requestAnimationFrame(() => turnstileAreaRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }

    submittingRef.current = true;
    setErrors({});
    setTurnstileAttention(false);
    setStatus({ kind: "submitting" });

    const fail = (reason: FormFailureKind | "network") => {
      // A token is single-use and the server may have spent it: always get a
      // fresh one before the next attempt (not for field errors or an
      // in-progress duplicate, where the token was never checked).
      if (reason !== "validation" && reason !== "in-progress") turnstileRef.current?.reset();
      setStatus({ kind: "failed", reason });
      requestAnimationFrame(() => failureRef.current?.focus());
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidate),
      });
      const result = parseFormResponse(await response.json().catch(() => null));

      if (response.ok && result?.ok) {
        // Only a server-accepted submission counts; identifiers only, no form contents.
        trackEvent("enquiry_submitted", {
          service_id: candidate.service ? String(candidate.service) : undefined,
          page_path: window.location.pathname,
        });
        clearDraft();
        setTurnstileToken("");
        submissionIdRef.current = null;
        setStatus({ kind: "success", acknowledgementSent: result.acknowledgementSent });
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }

      if (result && !result.ok && result.kind === "validation" && result.fieldErrors) {
        const fieldErrors = collectErrors(
          Object.entries(result.fieldErrors).map(([key, message]) => ({ path: [key], message })),
        );
        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
          setStatus({ kind: "idle" });
          focusFirstInvalid(fieldErrors);
          return;
        }
      }

      fail(result && !result.ok ? result.kind : "delivery");
    } catch {
      fail("network");
    } finally {
      submittingRef.current = false;
    }
  }

  if (status.kind === "success") {
    return (
      <div ref={successRef} role="status" tabIndex={-1} className="focus:outline-none">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-tint text-teal-strong">
          <Check className="h-5 w-5" aria-hidden />
        </span>
        <p className="mt-5 font-display text-2xl leading-tight tracking-[-0.01em] text-paper-foreground">
          {enquiryCopy.success}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate sm:text-base">
          {status.acknowledgementSent
            ? "We’ve sent a confirmation to your email address. "
            : "Your enquiry has reached us, so there’s no need to send it again. We couldn’t send you a confirmation email this time. "}
          We’ll review it and reply to the email address you gave us.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          {context === "panel" ? (
            <Button type="button" variant="primary" onClick={onClose}>
              Close
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => setStatus({ kind: "idle" })}>
              Send another enquiry
            </Button>
          )}
          <Button href="/work" variant={context === "panel" ? "outline" : "primary"}>
            Explore our work
          </Button>
        </div>
      </div>
    );
  }

  const isSubmitting = status.kind === "submitting";

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <p className="text-xs text-slate-muted">
        <span aria-hidden className="text-teal-strong">
          *
        </span>{" "}
        Required
      </p>

      <div className={cn("mt-4 grid gap-5", context === "page" && "sm:grid-cols-2")}>
        <div>
          <label htmlFor={id("fullName")} className={labelClasses}>
            Name <RequiredMark />
          </label>
          <input
            id={id("fullName")}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={draft.fullName}
            onChange={(e) => setField("fullName", e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? id("fullName-error") : undefined}
            className={cn(inputClasses, errors.fullName ? "border-error" : "border-neutral-300")}
          />
          {errors.fullName && <FieldError id={id("fullName-error")}>{errors.fullName}</FieldError>}
        </div>

        <div>
          <label htmlFor={id("email")} className={labelClasses}>
            Email <RequiredMark />
          </label>
          <input
            id={id("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            spellCheck={false}
            required
            maxLength={254}
            value={draft.email}
            onChange={(e) => setField("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? id("email-error") : undefined}
            className={cn(inputClasses, errors.email ? "border-error" : "border-neutral-300")}
          />
          {errors.email && <FieldError id={id("email-error")}>{errors.email}</FieldError>}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={id("service")} className={labelClasses}>
          Service of interest <span className="text-xs font-normal text-slate-muted">Optional</span>
        </label>
        <select
          id={id("service")}
          name="service"
          value={draft.service}
          onChange={(e) => setField("service", (e.target.value as EnquiryServiceId | "") ?? "")}
          aria-invalid={Boolean(errors.service)}
          aria-describedby={errors.service ? id("service-error") : undefined}
          className={cn(inputClasses, "cursor-pointer", errors.service ? "border-error" : "border-neutral-300")}
        >
          <option value="">Choose a service</option>
          {enquiryServiceOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.service && <FieldError id={id("service-error")}>{errors.service}</FieldError>}
      </div>

      <div className="mt-5">
        <label htmlFor={id("projectSummary")} className={labelClasses}>
          Project details <RequiredMark />
        </label>
        <p id={id("projectSummary-hint")} className="mt-1 text-xs leading-relaxed text-slate-muted">
          An early idea is fine. You don’t need technical requirements, a budget or a timeline. Please leave out passwords
          and sensitive personal information.
        </p>
        <textarea
          id={id("projectSummary")}
          name="projectSummary"
          required
          rows={context === "page" ? 6 : 5}
          maxLength={4000}
          value={draft.projectSummary}
          onChange={(e) => setField("projectSummary", e.target.value)}
          aria-invalid={Boolean(errors.projectSummary)}
          aria-describedby={`${id("projectSummary-hint")}${errors.projectSummary ? ` ${id("projectSummary-error")}` : ""}`}
          className={cn(
            inputClasses,
            "min-h-32 resize-y py-3 leading-relaxed",
            errors.projectSummary ? "border-error" : "border-neutral-300",
          )}
        />
        {errors.projectSummary && <FieldError id={id("projectSummary-error")}>{errors.projectSummary}</FieldError>}
      </div>

      {/* Honeypot — hidden from sighted and assistive-tech users, left open for scripted bots. */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={id("companyRole")}>Leave this field blank</label>
        <input
          id={id("companyRole")}
          name="honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div ref={turnstileAreaRef} className="mt-5 empty:hidden">
        <Turnstile
          ref={turnstileRef}
          action="contact"
          attention={turnstileAttention}
          onTokenChange={(token) => {
            setTurnstileToken(token);
            if (token) setTurnstileAttention(false);
          }}
        />
      </div>

      {status.kind === "failed" && (
        <div
          ref={failureRef}
          role="alert"
          tabIndex={-1}
          className="mt-6 rounded-lg border border-error/40 bg-error-surface p-4 focus:outline-none"
        >
          <p className="text-sm font-medium text-error-fg">{failureCopy[status.reason].title}</p>
          <p className="mt-1 text-sm leading-relaxed text-error-fg">
            {failureCopy[status.reason].body}
            {status.reason !== "verification" && (
              <>
                {" "}
                <a href={`mailto:${siteConfig.email}`} className="font-medium underline underline-offset-2">
                  {siteConfig.email}
                </a>
                .
              </>
            )}
          </p>
          {status.reason !== "verification" && status.reason !== "in-progress" && (
            <button
              type="submit"
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-error/50 px-4 text-sm font-medium text-error-fg transition-colors hover:bg-page/60"
            >
              <RotateCw className="h-4 w-4" aria-hidden />
              Try again
            </button>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          aria-disabled={isSubmitting}
          className={cn(
            "w-full shadow-sm sm:w-auto sm:self-start sm:px-8",
            isSubmitting && "pointer-events-none opacity-80",
          )}
        >
          {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />}
          {isSubmitting ? enquiryCopy.submitting : enquiryCopy.submit}
          {!isSubmitting && <ArrowUpRight className="h-4 w-4" aria-hidden />}
        </Button>
        <p className="text-xs leading-relaxed text-slate-muted">
          We’ll use these details only to respond to your enquiry. See our{" "}
          <Link href="/privacy-policy" className="font-medium text-teal-strong underline underline-offset-2 hover:text-link-hover">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
