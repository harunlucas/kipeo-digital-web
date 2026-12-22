import type { ContactFormValues, EnquirySourceId } from "@/lib/contact-schema";
import type { ImpactBuildApplicationValues } from "@/lib/impact-build-schema";
import { enquiryServiceLabels, type EnquiryServiceId } from "@/content/enquiry";

/**
 * A normalised, serialisable record of one form submission. The email
 * templates render from it today; a CRM, spreadsheet or dashboard can take
 * the same shape later without re-deriving anything from raw form values.
 *
 * Holds only what the visitor submitted plus server-made metadata
 * (reference, source, time). Never the Turnstile token, honeypot, submission
 * id or IP address. Plain JSON types throughout (`submittedAt` is an ISO
 * string), so a record can be stored or posted as it is.
 *
 * Bump `SUBMISSION_RECORD_VERSION` on any breaking change to the shape.
 */
export const SUBMISSION_RECORD_VERSION = 1;

export type SubmissionKind = "project-enquiry" | "impact-build-application";

export type SubmissionSource = EnquirySourceId | "impact-build-form" | "unknown";

/** How each source is named to the Kipeo team. */
export const submissionSourceLabels: Record<SubmissionSource, string> = {
  "contact-page": "Contact page",
  "start-project-panel": "Start a Project panel",
  "impact-build-form": "Impact Build application form",
  unknown: "Enquiry form (source not reported)",
};

type SubmissionMeta = {
  version: typeof SUBMISSION_RECORD_VERSION;
  /** Shared by the internal notification and the visitor's acknowledgement. */
  reference: string;
  kind: SubmissionKind;
  source: SubmissionSource;
  /** ISO 8601, UTC. */
  submittedAt: string;
};

export type ProjectEnquiryRecord = SubmissionMeta & {
  kind: "project-enquiry";
  contact: { fullName: string; email: string };
  /** `null` when the visitor didn't choose one. */
  service: { id: EnquiryServiceId; label: string } | null;
  /** The visitor's project details, exactly as typed (already trimmed by the schema). */
  message: string;
};

export type ImpactBuildApplication = Omit<ImpactBuildApplicationValues, "honeypot" | "turnstileToken" | "submissionId">;

export type ImpactBuildRecord = SubmissionMeta & {
  kind: "impact-build-application";
  source: "impact-build-form";
  contact: { fullName: string; email: string; phone: string; country: string; preferredContact: string };
  organisation: { name: string; type: string };
  /** Every answer on the form, keyed as in the schema. */
  application: ImpactBuildApplication;
};

export type SubmissionRecord = ProjectEnquiryRecord | ImpactBuildRecord;

export function buildProjectEnquiryRecord(data: ContactFormValues, reference: string, submittedAt: Date): ProjectEnquiryRecord {
  return {
    version: SUBMISSION_RECORD_VERSION,
    reference,
    kind: "project-enquiry",
    source: data.source ?? "unknown",
    submittedAt: submittedAt.toISOString(),
    contact: { fullName: data.fullName, email: data.email },
    service: data.service ? { id: data.service, label: enquiryServiceLabels[data.service] } : null,
    message: data.projectSummary,
  };
}

export function buildImpactBuildRecord(data: ImpactBuildApplicationValues, reference: string, submittedAt: Date): ImpactBuildRecord {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- dropped on purpose: never part of the record
  const { honeypot, turnstileToken, submissionId, ...application } = data;
  return {
    version: SUBMISSION_RECORD_VERSION,
    reference,
    kind: "impact-build-application",
    source: "impact-build-form",
    submittedAt: submittedAt.toISOString(),
    contact: {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      country: data.country,
      preferredContact: data.preferredContact,
    },
    organisation: { name: data.organisationName, type: data.organisationType },
    application,
  };
}
