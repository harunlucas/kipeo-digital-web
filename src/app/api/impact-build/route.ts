import { impactBuildApplicationSchema } from "@/lib/impact-build-schema";
import { handleFormSubmission } from "@/lib/form-route";
import { generateImpactBuildReference } from "@/lib/generate-reference";
import { sendImpactBuildEmails } from "@/lib/email/send-impact-build-emails";
import { impactBuildConfig } from "@/content/impact-build";

export const runtime = "nodejs";

/** Kipeo Impact Build applications from /impact-build/apply. */
export async function POST(request: Request) {
  return handleFormSubmission(request, {
    label: "Impact Build form",
    formId: "impact-build",
    noun: "application",
    schema: impactBuildApplicationSchema,
    // Larger than /api/contact's cap since this form carries more fields.
    maxBodyBytes: 40_000,
    // Stricter than the contact form (5 per 10 min), and namespaced so the
    // two forms never share one budget.
    rateLimit: { windowMs: 10 * 60 * 1000, maxRequests: 2 },
    // The apply page only renders the form while status is "open", but this
    // route is directly POST-reachable, so it refuses submissions on its own.
    refuse: () => (impactBuildConfig.status !== "open" ? "applications not open" : null),
    deliver: async (data) => {
      const reference = generateImpactBuildReference();
      const { acknowledgementSent } = await sendImpactBuildEmails(data, reference, new Date());
      return { reference, acknowledgementSent };
    },
  });
}
