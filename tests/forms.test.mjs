// Tests for the enquiry and Impact Build form pipeline: Turnstile
// verification, the API routes, Brevo delivery and the email templates.
// Every network call (Cloudflare Siteverify and Brevo) is mocked: no real
// email is ever sent and no real key is used. Run with `npm test`.
import "./support/alias-hooks.mjs";
import { test, beforeEach, afterEach, describe } from "node:test";
import assert from "node:assert/strict";

const { POST: contactPOST } = await import("../src/app/api/contact/route.ts");
const { POST: impactPOST } = await import("../src/app/api/impact-build/route.ts");
const { verifyTurnstileToken } = await import("../src/lib/turnstile.ts");
const { sendBrevoEmail, BrevoDeliveryError, BrevoConfigError } = await import("../src/lib/email/brevo-client.ts");
const { sanitizeHeaderText } = await import("../src/lib/email/header-safety.ts");
const contactTemplates = await import("../src/lib/email/contact-email-templates.ts");
const impactTemplates = await import("../src/lib/email/impact-build-email-templates.ts");
const { resetSubmissionGuard } = await import("../src/lib/submission-guard.ts");
const { buildProjectEnquiryRecord, buildImpactBuildRecord } = await import("../src/lib/submission-record.ts");
const { contactFormSchema } = await import("../src/lib/contact-schema.ts");
const { greetingName } = await import("../src/lib/email/greeting-name.ts");

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const BREVO = "https://api.brevo.com/v3/smtp/email";

// Placeholder values only. The secret is Cloudflare's published "always
// passes" testing secret; Siteverify is mocked here anyway.
const TEST_ENV = {
  BREVO_API_KEY: "test-brevo-key-not-real",
  CONTACT_FROM_EMAIL: "hello@kipeodigital.com",
  CONTACT_TO_EMAIL: "hello@kipeodigital.com",
  CONTACT_FROM_NAME: "Kipeo Digital",
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
};

const realFetch = globalThis.fetch;
const savedEnv = { ...process.env };
let calls;
let siteverify; // (params) => Response-like behaviour
let brevo; // (body, index) => Response-like behaviour
let ipCounter = 0;

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

beforeEach(() => {
  for (const [key, value] of Object.entries(TEST_ENV)) process.env[key] = value;
  process.env.NODE_ENV = "test";
  calls = { siteverify: [], brevo: [] };
  siteverify = () => json(200, { success: true, action: "", hostname: "example.com" });
  brevo = () => json(201, { messageId: "<test@brevo>" });
  resetSubmissionGuard();
  globalThis.fetch = async (url, init = {}) => {
    const href = String(url);
    if (href === SITEVERIFY) {
      const params = new URLSearchParams(String(init.body));
      calls.siteverify.push(params);
      return siteverify(params);
    }
    if (href === BREVO) {
      const body = JSON.parse(String(init.body));
      calls.brevo.push({ body, headers: init.headers });
      return brevo(body, calls.brevo.length - 1);
    }
    throw new Error(`Unexpected fetch in test: ${href}`);
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
  Object.assign(process.env, savedEnv);
});

/** A request from a fresh IP, so the per-IP rate limiter never interferes unless a test wants it. */
function request(path, body, { ip, origin } = {}) {
  const headers = { "Content-Type": "application/json", "x-forwarded-for": ip ?? `203.0.113.${++ipCounter % 250}` };
  if (origin) headers.origin = origin;
  return new Request(`http://localhost${path}`, { method: "POST", headers, body: JSON.stringify(body) });
}

const enquiry = (overrides = {}) => ({
  fullName: "Amina Otieno",
  email: "amina@example.org",
  service: "",
  projectSummary: "We need a new website for our clinic with online booking.",
  honeypot: "",
  turnstileToken: "XXXX.DUMMY.TOKEN.XXXX",
  ...overrides,
});

const application = (overrides = {}) => ({
  fullName: "Baraka Mwangi",
  email: "baraka@example.org",
  phone: "+254 700 000 000",
  country: "Kenya",
  preferredContact: "Email",
  organisationName: "Mtaa Literacy Trust",
  organisationType: "Community-based organisation",
  existingWebsite: "",
  organisationDescription: "A volunteer group running reading clubs for children in Nairobi.",
  primaryAreaOfWork: "Education",
  requestedProjectType: "A focused organisational website",
  problemToSolve: "Parents and volunteers cannot find our club schedules or sign-up forms anywhere.",
  intendedUsers: "Parents, volunteers and partner schools.",
  whyItMatters: "More children could join the reading clubs.",
  whatCurrentlyExists: "",
  desiredResult: "A simple site with schedules and sign-up.",
  essentialFeatures: "Schedules, volunteer sign-up, contact page.",
  contentAvailable: "Yes",
  preferredTimeline: "Within 3 months",
  decisionMakerRole: "Programme coordinator",
  canParticipateInDiscovery: "Yes",
  canProvideContent: "Yes",
  canCoverThirdPartyCosts: "Need to discuss",
  canMaintainAfterHandover: "Yes",
  anythingElse: "",
  privacyAcknowledged: true,
  termsAccepted: true,
  accuracyDeclared: true,
  honeypot: "",
  turnstileToken: "XXXX.DUMMY.TOKEN.XXXX",
  ...overrides,
});

// Fill option values from the real content so the fixture follows the site.
{
  const content = await import("../src/content/impact-build.ts");
  const contact = await import("../src/content/contact.ts");
  application.defaults = {
    organisationType: content.organisationTypeOptions[0],
    requestedProjectType: content.requestedProjectTypeOptions[0],
    preferredTimeline: contact.timelineOptions[0],
  };
}
const validApplication = (overrides = {}) => application({ ...application.defaults, ...overrides });

// ---------------------------------------------------------------------------

describe("Turnstile Siteverify", () => {
  test("passes a valid token and sends secret, token and remote IP", async () => {
    const result = await verifyTurnstileToken("token-1", "198.51.100.7", { expectedAction: "contact" });
    assert.deepEqual(result, { passed: true });
    assert.equal(calls.siteverify.length, 1);
    assert.equal(calls.siteverify[0].get("secret"), TEST_ENV.TURNSTILE_SECRET_KEY);
    assert.equal(calls.siteverify[0].get("response"), "token-1");
    assert.equal(calls.siteverify[0].get("remoteip"), "198.51.100.7");
  });

  test("rejects a missing token without calling Cloudflare", async () => {
    const result = await verifyTurnstileToken("", "198.51.100.7");
    assert.equal(result.passed, false);
    assert.equal(result.reason, "missing-token");
    assert.equal(calls.siteverify.length, 0);
  });

  test("rejects an expired or already-used token", async () => {
    siteverify = () => json(200, { success: false, "error-codes": ["timeout-or-duplicate"] });
    const result = await verifyTurnstileToken("used", "198.51.100.7");
    assert.equal(result.reason, "rejected");
    assert.deepEqual(result.errorCodes, ["timeout-or-duplicate"]);
  });

  test("rejects a token issued for another form's action", async () => {
    siteverify = () => json(200, { success: true, action: "impact-build" });
    const result = await verifyTurnstileToken("t", "198.51.100.7", { expectedAction: "contact" });
    assert.equal(result.reason, "rejected");
  });

  test("reports Cloudflare outages and network errors as unavailable", async () => {
    siteverify = () => json(500, {});
    assert.equal((await verifyTurnstileToken("t", "x")).reason, "unavailable");
    siteverify = () => json(200, { success: false, "error-codes": ["internal-error"] });
    assert.equal((await verifyTurnstileToken("t", "x")).reason, "unavailable");
    siteverify = () => {
      throw new TypeError("fetch failed");
    };
    assert.equal((await verifyTurnstileToken("t", "x")).reason, "unavailable");
  });

  test("skips verification only in development without a secret", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    process.env.NODE_ENV = "development";
    assert.deepEqual(await verifyTurnstileToken("", "x"), { passed: true, skipped: true });
  });

  test("fails closed in production without a secret", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    process.env.NODE_ENV = "production";
    const result = await verifyTurnstileToken("anything", "x");
    assert.equal(result.passed, false);
    assert.equal(result.reason, "not-configured");
  });
});

// ---------------------------------------------------------------------------

for (const form of [
  { name: "Project enquiry (/contact and the Start a Project panel)", POST: contactPOST, path: "/api/contact", valid: enquiry, action: "contact" },
  { name: "Impact Build application", POST: impactPOST, path: "/api/impact-build", valid: validApplication, action: "impact-build" },
]) {
  describe(`${form.name} route`, () => {
    test("valid submission: verifies, sends internal notification then acknowledgement", async () => {
      const response = await form.POST(request(form.path, form.valid()));
      const body = await response.json();
      assert.equal(response.status, 200);
      assert.equal(body.ok, true);
      assert.equal(body.acknowledgementSent, true);
      assert.equal(calls.siteverify.length, 1);
      assert.equal(calls.brevo.length, 2);

      const [internal, ack] = calls.brevo.map((c) => c.body);
      assert.deepEqual(internal.sender, { email: "hello@kipeodigital.com", name: "Kipeo Digital" });
      assert.equal(internal.to[0].email, "hello@kipeodigital.com");
      assert.equal(internal.replyTo.email, form.valid().email);
      assert.ok(internal.htmlContent.length > 0 && internal.textContent.length > 0);

      assert.deepEqual(ack.sender, { email: "hello@kipeodigital.com", name: "Kipeo Digital" });
      assert.equal(ack.to[0].email, form.valid().email);
      assert.equal(ack.replyTo.email, "hello@kipeodigital.com");
      assert.ok(ack.textContent.length > 0);
      // The Brevo key is sent only as the api-key header, never in content.
      assert.equal(calls.brevo[0].headers["api-key"], TEST_ENV.BREVO_API_KEY);
      assert.ok(!JSON.stringify(calls.brevo.map((c) => c.body)).includes(TEST_ENV.BREVO_API_KEY));
      assert.ok(!JSON.stringify(body).includes(TEST_ENV.BREVO_API_KEY));
      // One reference, returned to the form and quoted in both emails.
      assert.match(body.reference, form.action === "contact" ? /^KD-[A-HJ-NP-Z2-9]{6}$/ : /^KIB-[A-HJ-NP-Z2-9]{6}$/);
      for (const email of [internal, ack]) {
        assert.ok(email.subject.includes(body.reference) && email.htmlContent.includes(body.reference) && email.textContent.includes(body.reference));
      }
    });

    if (form.action === "contact") {
      test("the form's source reaches the internal notification", async () => {
        await form.POST(request(form.path, form.valid({ source: "start-project-panel" })));
        assert.match(calls.brevo[0].body.subject, /^New Project Enquiry \(Start a Project\)/);
        const rejected = await form.POST(request(form.path, form.valid({ source: "elsewhere" })));
        assert.equal(rejected.status, 422);
      });
    }

    test("failed verification: no email, a `verification` failure the form can recover from", async () => {
      siteverify = () => json(200, { success: false, "error-codes": ["invalid-input-response"] });
      const response = await form.POST(request(form.path, form.valid()));
      const body = await response.json();
      assert.equal(response.status, 400);
      assert.equal(body.ok, false);
      assert.equal(body.kind, "verification");
      assert.equal(calls.brevo.length, 0);
    });

    test("expired verification token is rejected the same way", async () => {
      siteverify = () => json(200, { success: false, "error-codes": ["timeout-or-duplicate"] });
      const body = await (await form.POST(request(form.path, form.valid()))).json();
      assert.equal(body.kind, "verification");
      assert.equal(calls.brevo.length, 0);
    });

    test("missing verification token is refused when Turnstile is configured", async () => {
      const body = await (await form.POST(request(form.path, form.valid({ turnstileToken: "" })))).json();
      assert.equal(body.kind, "verification");
      assert.equal(calls.siteverify.length, 0);
      assert.equal(calls.brevo.length, 0);
    });

    test("Cloudflare unavailable: `verification-unavailable` with the email fallback", async () => {
      siteverify = () => json(503, {});
      const response = await form.POST(request(form.path, form.valid()));
      const body = await response.json();
      assert.equal(response.status, 503);
      assert.equal(body.kind, "verification-unavailable");
      assert.match(body.message, /hello@kipeodigital\.com/);
      assert.equal(calls.brevo.length, 0);
    });

    test("production without TURNSTILE_SECRET_KEY cannot bypass verification", async () => {
      delete process.env.TURNSTILE_SECRET_KEY;
      process.env.NODE_ENV = "production";
      const body = await (await form.POST(request(form.path, form.valid({ turnstileToken: "" })))).json();
      assert.equal(body.ok, false);
      assert.equal(body.kind, "verification-unavailable");
      assert.equal(calls.brevo.length, 0);
    });

    test("invalid submission: field errors, nothing verified or sent", async () => {
      const response = await form.POST(request(form.path, form.valid({ email: "not-an-email", fullName: "" })));
      const body = await response.json();
      assert.equal(response.status, 422);
      assert.equal(body.kind, "validation");
      assert.ok(body.fieldErrors.email);
      assert.ok(body.fieldErrors.fullName);
      assert.equal(calls.siteverify.length, 0);
      assert.equal(calls.brevo.length, 0);
    });

    test("unknown fields are rejected (strict schema)", async () => {
      const body = await (await form.POST(request(form.path, { ...form.valid(), extra: "x" }))).json();
      assert.equal(body.kind, "validation");
    });

    test("honeypot submissions are blocked without sending", async () => {
      const body = await (await form.POST(request(form.path, form.valid({ honeypot: "spam" })))).json();
      assert.equal(body.kind, "blocked");
      assert.equal(calls.brevo.length, 0);
    });

    test("internal notification failure: `delivery` failure, no acknowledgement, no false success", async () => {
      brevo = () => json(401, { code: "unauthorized", message: "Key not found" });
      const response = await form.POST(request(form.path, form.valid()));
      const body = await response.json();
      assert.equal(response.status, 502);
      assert.equal(body.ok, false);
      assert.equal(body.kind, "delivery");
      assert.match(body.message, /hello@kipeodigital\.com/);
      assert.equal(calls.brevo.length, 1, "the acknowledgement must not be sent if Kipeo never got the submission");
    });

    test("Brevo timeout on the internal notification is a delivery failure", async () => {
      brevo = () => {
        const error = new Error("The operation was aborted due to timeout");
        error.name = "TimeoutError";
        throw error;
      };
      const body = await (await form.POST(request(form.path, form.valid()))).json();
      assert.equal(body.kind, "delivery");
    });

    test("acknowledgement failure: still a success, flagged so the visitor isn't asked to resend", async () => {
      brevo = (_body, index) => (index === 0 ? json(201, {}) : json(400, { code: "invalid_parameter" }));
      const response = await form.POST(request(form.path, form.valid()));
      const body = await response.json();
      assert.equal(response.status, 200);
      assert.equal(body.ok, true);
      assert.equal(body.acknowledgementSent, false);
    });

    test("email not configured: `delivery` failure, nothing sent", async () => {
      delete process.env.BREVO_API_KEY;
      const body = await (await form.POST(request(form.path, form.valid()))).json();
      assert.equal(body.kind, "delivery");
      assert.equal(calls.brevo.length, 0);
    });

    test("duplicate submission returns the original success without sending again", async () => {
      const submissionId = "6f1c2b8a-1111-4222-8333-944455556666";
      const first = await (await form.POST(request(form.path, form.valid({ submissionId })))).json();
      assert.equal(first.ok, true);
      // The retry carries the same, now-spent, token: Cloudflare would reject it.
      siteverify = () => json(200, { success: false, "error-codes": ["timeout-or-duplicate"] });
      const second = await (await form.POST(request(form.path, form.valid({ submissionId })))).json();
      assert.equal(second.ok, true);
      assert.equal(second.duplicate, true);
      assert.equal(second.reference, first.reference);
      assert.equal(calls.brevo.length, 2, "emails are sent once");
    });

    test("concurrent duplicate is refused as in progress", async () => {
      const submissionId = "7f1c2b8a-1111-4222-8333-944455556666";
      let release;
      brevo = () => new Promise((resolve) => (release = () => resolve(json(201, {}))));
      const firstPromise = form.POST(request(form.path, form.valid({ submissionId })));
      await new Promise((r) => setTimeout(r, 10));
      const second = await (await form.POST(request(form.path, form.valid({ submissionId })))).json();
      assert.equal(second.kind, "in-progress");
      brevo = () => json(201, {});
      release();
      assert.equal((await (await firstPromise).json()).ok, true);
    });

    test("a failed delivery releases the id so the visitor can retry", async () => {
      const submissionId = "8f1c2b8a-1111-4222-8333-944455556666";
      brevo = () => json(500, {});
      assert.equal((await (await form.POST(request(form.path, form.valid({ submissionId })))).json()).kind, "delivery");
      brevo = () => json(201, {});
      assert.equal((await (await form.POST(request(form.path, form.valid({ submissionId })))).json()).ok, true);
    });

    test("cross-origin posts are refused in production", async () => {
      process.env.NODE_ENV = "production";
      const response = await form.POST(request(form.path, form.valid(), { origin: "https://evil.example" }));
      assert.equal(response.status, 403);
      const allowed = await form.POST(request(form.path, form.valid(), { origin: "https://www.kipeodigital.com" }));
      assert.equal(allowed.status, 200);
    });

    test("rate limiting still applies", async () => {
      const ip = `192.0.2.${form.action === "contact" ? 10 : 11}`;
      let last;
      for (let i = 0; i < 6; i += 1) last = await form.POST(request(form.path, form.valid(), { ip }));
      assert.equal(last.status, 429);
      assert.equal((await last.json()).kind, "rate-limited");
    });
  });
}

// ---------------------------------------------------------------------------

describe("Brevo client", () => {
  test("strips line breaks from subject and names (header injection)", async () => {
    await sendBrevoEmail({
      sender: { email: "hello@kipeodigital.com", name: "Kipeo\r\nBcc: x@evil.example" },
      to: [{ email: "a@example.org", name: "Amina\nBcc: y@evil.example" }],
      subject: "Hello\r\nBcc: z@evil.example",
      htmlContent: "<p>x</p>",
      textContent: "x",
    });
    const sent = calls.brevo[0].body;
    for (const value of [sent.subject, sent.sender.name, sent.to[0].name]) assert.doesNotMatch(value, /[\r\n]/);
  });

  test("surfaces Brevo's status and error code, not the key", async () => {
    brevo = () => json(400, { code: "invalid_parameter", message: "sender is invalid" });
    await assert.rejects(
      sendBrevoEmail({ sender: { email: "a@b.co" }, to: [{ email: "c@d.co" }], subject: "s", htmlContent: "h", textContent: "t" }),
      (error) => error instanceof BrevoDeliveryError && error.status === 400 && error.code === "invalid_parameter" && !error.message.includes(TEST_ENV.BREVO_API_KEY),
    );
  });

  test("refuses to send without an API key", async () => {
    delete process.env.BREVO_API_KEY;
    await assert.rejects(
      sendBrevoEmail({ sender: { email: "a@b.co" }, to: [{ email: "c@d.co" }], subject: "s", htmlContent: "h", textContent: "t" }),
      BrevoConfigError,
    );
  });

  test("sanitizeHeaderText flattens control characters and caps length", () => {
    assert.equal(sanitizeHeaderText("a\r\nb\tc d"), "a b c d");
    assert.equal(sanitizeHeaderText("x".repeat(300), 50).length, 50);
  });
});

// ---------------------------------------------------------------------------

describe("Email templates", () => {
  const hostile = '<script>alert("x")</script> & <b>bold</b>';
  const at = new Date("2026-12-17T10:00:00Z");
  const enquiryRecord = (overrides = {}, reference = "KD-ABC234") =>
    buildProjectEnquiryRecord(contactFormSchema.parse(enquiry(overrides)), reference, at);
  const applicationRecord = (overrides = {}, reference = "KIB-ABC234") =>
    buildImpactBuildRecord(validApplication(overrides), reference, at);

  test("enquiry: subjects, escaping, plain text and branding", () => {
    const record = enquiryRecord({ fullName: `Amina ${hostile}`, projectSummary: `Details ${hostile}`, service: "" });
    const internal = contactTemplates.buildInternalNotificationEmail(record);
    assert.match(internal.subject, /^New Project Enquiry \| Service not selected \| Amina .* \| KD-ABC234$/);
    assert.doesNotMatch(internal.html, /<script>/);
    assert.match(internal.html, /&lt;script&gt;/);
    assert.match(internal.html, /#f8f3ea/i, "warm ivory background");
    assert.match(internal.html, /https:\/\/kipeodigital\.com\/email\/logo\.png/);
    assert.match(internal.text, /Details <script>/, "plain text carries the raw text, not HTML");
    assert.doesNotMatch(internal.html, /In their words/);

    const ack = contactTemplates.buildConfirmationEmail(record);
    assert.equal(ack.subject, "We've received your enquiry (Ref. KD-ABC234)");
    assert.doesNotMatch(ack.html, /<script>/);
    assert.match(ack.html, /href="https:\/\/kipeodigital\.com"/);
    assert.match(ack.text, /hello@kipeodigital\.com/);
    assert.doesNotMatch(`${ack.text} ${ack.html}`, /within \d+ (hours|days|business)/i, "no response-time promise");
  });

  test("enquiry: internal notification is laid out for review", () => {
    const record = enquiryRecord({ service: "websites-and-commerce", source: "start-project-panel" });
    const internal = contactTemplates.buildInternalNotificationEmail(record);
    assert.equal(internal.subject, "New Project Enquiry (Start a Project) | Websites & e-commerce | Amina Otieno | KD-ABC234");
    assert.match(internal.html, /Start a Project panel/);
    assert.match(internal.html, /href="mailto:amina@example\.org\?subject=[^"]*KD-ABC234[^"]*"[^>]*>Reply to client</);
    assert.match(internal.html, /href="mailto:amina@example\.org"/, "clickable email");
    assert.match(internal.html, /13:00 EAT/);
    assert.match(internal.html, /10:00 UTC/);
    for (const part of [internal.text]) assert.match(part, /13:00 EAT[\s\S]*10:00 UTC/);

    const page = contactTemplates.buildInternalNotificationEmail(enquiryRecord({ source: "contact-page" }));
    assert.match(page.subject, /^New Project Enquiry \(Contact page\) \|/);
    const unknown = contactTemplates.buildInternalNotificationEmail(enquiryRecord());
    assert.match(unknown.subject, /^New Project Enquiry \| /, "older clients without a source still work");
  });

  test("enquiry: UTC names its own date when it differs from Nairobi's", () => {
    const record = buildProjectEnquiryRecord(contactFormSchema.parse(enquiry()), "KD-ABC234", new Date("2026-12-17T22:30:00Z"));
    const { text } = contactTemplates.buildInternalNotificationEmail(record);
    assert.match(text, /Date: Fri, 18 Dec 2026/);
    assert.match(text, /Nairobi time: 01:30 EAT/);
    assert.match(text, /UTC: 22:30 UTC, Thu, 17 Dec 2026/);
  });

  test("enquiry: message formatting is kept in HTML and plain text", () => {
    const message = "Line one\n\n  - indented point\r\nLast line";
    const record = enquiryRecord({ projectSummary: message });
    const internal = contactTemplates.buildInternalNotificationEmail(record);
    assert.match(internal.html, /Line one<br><br>&nbsp;&nbsp;- indented point<br>Last line/);
    assert.ok(internal.text.includes(message.trim()));
  });

  test("enquiry acknowledgement: reference, contact options and work link", () => {
    const ack = contactTemplates.buildConfirmationEmail(enquiryRecord());
    assert.match(ack.html, /KD-ABC234/);
    assert.match(ack.text, /KD-ABC234/);
    assert.match(ack.html, /href="https:\/\/kipeodigital\.com\/work"/);
    assert.match(ack.text, /https:\/\/kipeodigital\.com\/work/);
    assert.match(ack.html, /href="https:\/\/wa\.me\/254768386988\?text=[^"]*KD-ABC234/);
    assert.match(ack.html, /href="tel:\+254768386988"/);
  });

  test("greeting: lowercase names are capitalised, intentional formatting kept", () => {
    assert.equal(greetingName("amina otieno"), "Amina");
    assert.equal(greetingName("mary-jane o'brien"), "Mary-Jane");
    assert.equal(greetingName("o'brien"), "O'Brien");
    assert.equal(greetingName("McKenzie Ochieng"), "McKenzie");
    assert.equal(greetingName("DeShawn Lee"), "DeShawn");
    assert.equal(greetingName("AMINA"), "AMINA");
    assert.equal(greetingName("dr otieno"), "Dr Otieno");
    assert.equal(greetingName("Dr. Wanjiru Kamau"), "Dr. Kamau");
    assert.equal(greetingName("élodie martin"), "Élodie");
    assert.equal(greetingName("   "), "");
    const ack = contactTemplates.buildConfirmationEmail(enquiryRecord({ fullName: "amina otieno" }));
    assert.match(ack.text, /^Hello Amina,/);
  });

  test("enquiry subject names the chosen service", async () => {
    const { enquiryServiceIds, enquiryServiceLabels } = await import("../src/content/enquiry.ts");
    const id = enquiryServiceIds[0];
    const { subject } = contactTemplates.buildInternalNotificationEmail(enquiryRecord({ service: id }));
    assert.equal(subject, `New Project Enquiry | ${enquiryServiceLabels[id]} | Amina Otieno | KD-ABC234`);
  });

  test("Impact Build: sections, escaping, no-guarantee wording", () => {
    const record = applicationRecord({ organisationName: `Trust ${hostile}`, problemToSolve: `Problem ${hostile} long enough` });
    const internal = impactTemplates.buildInternalNotificationEmail(record);
    assert.match(internal.subject, /^New Impact Build Application \| Trust .* \| KIB-ABC234$/);
    assert.doesNotMatch(internal.html, /<script>/);
    assert.match(internal.html, /Reply to applicant/);
    for (const section of ["Applicant", "Organisation or initiative", "Project", "Readiness", "Declarations"]) {
      assert.ok(internal.html.includes(section) && internal.text.includes(section.toUpperCase()), section);
    }

    const ack = impactTemplates.buildConfirmationEmail(record);
    assert.equal(ack.subject, "Application received | Kipeo Impact Build (Ref. KIB-ABC234)");
    assert.match(ack.text, /does not guarantee selection/);
    assert.match(ack.html, /does not guarantee selection/);
    assert.match(ack.text, /KIB-ABC234/);
    assert.match(ack.html, /Kipeo Impact Build/);
    assert.match(ack.html, /href="https:\/\/kipeodigital\.com\/work"/);
    assert.doesNotMatch(ack.html, /<script>/);
  });

  test("Impact Build record never carries the token, honeypot or submission id", () => {
    const record = buildImpactBuildRecord(
      validApplication({ submissionId: "6f1c2b8a-1111-4222-8333-944455556666" }),
      "KIB-ABC234",
      at,
    );
    const json = JSON.stringify(record);
    assert.doesNotMatch(json, /DUMMY\.TOKEN|turnstileToken|honeypot|submissionId/);
    assert.equal(record.version, 1);
    assert.equal(record.submittedAt, "2026-12-17T10:00:00.000Z");
  });

  test("subjects cannot carry header line breaks", () => {
    const internal = contactTemplates.buildInternalNotificationEmail(enquiryRecord({ fullName: "Amina\r\nBcc: x@evil.example" }));
    assert.doesNotMatch(internal.subject, /[\r\n]/);
  });
});
