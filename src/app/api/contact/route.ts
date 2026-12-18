import { contactFormSchema } from "@/lib/contact-schema";
import { handleFormSubmission } from "@/lib/form-route";
import { sendContactEmails } from "@/lib/email/send-contact-emails";

export const runtime = "nodejs";

/** Project enquiries from /contact and the site-wide Start a Project panel. */
export async function POST(request: Request) {
  return handleFormSubmission(request, {
    label: "Contact form",
    formId: "contact",
    noun: "enquiry",
    schema: contactFormSchema,
    maxBodyBytes: 20_000,
    deliver: async (data) => {
      const { acknowledgementSent } = await sendContactEmails(data, new Date());
      return { acknowledgementSent };
    },
  });
}
