import { createHash, createHmac } from "node:crypto";
import { persistLead, recordReceipt, reserveRfq } from "@/lib/lead-store";
import { postSignedWebhook, sendOperationsEmail, sendCustomerAcknowledgement } from "@/lib/lead-notifications";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contact } from "@/lib/site";
import { parseContact, buildRfqEmail } from "@/lib/rfq";
import { IntakeError, MAX_REQUEST_BYTES, readSubmission } from "@/lib/rfq-uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fail(code: string, status: number, retryAfter?: number) {
  return Response.json({ error: code }, {
    status, headers: retryAfter ? { "Retry-After": String(retryAfter) } : undefined,
  });
}

function result(reference: string, requestType: string, notified: boolean, duplicate = false) {
  const receipt = { reference, requestType, stored: true, notified, duplicate };
  // Accepted by the configured notification provider, never an inbox delivery claim.
  return notified
    ? Response.json({ ...receipt, ok: true })
    : Response.json({
        ...receipt, error: `Enquiry saved. Contact ${contact.emails.operations} with the reference.`,
      }, { status: 503 });
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) return fail("size", 413);
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail("invalid", 403);
  const ip = getClientIp(request);
  try {
    const limit = await checkRateLimit(`contact:${ip}`, { windowMs: 60 * 60 * 1000, max: 5 });
    if (!limit.allowed) return fail(limit.unavailable ? "unavailable" : "rate", limit.unavailable ? 503 : 429, limit.retryAfterSeconds);
  } catch {
    return fail("unavailable", 503);
  }

  let submission;
  try {
    submission = await readSubmission(request);
  } catch (error) {
    return error instanceof IntakeError ? fail(error.code, error.status) : fail("invalid", 400);
  }
  const { raw, files } = submission;
  if (raw.website) return fail("invalid", 400);
  const key = raw.submissionId;
  if (key !== undefined && (typeof key !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(key))) {
    return fail("invalid", 400);
  }
  const parsed = parseContact(raw, files.length > 0);
  if (!parsed.fields) return fail("fields", 400);
  const fields = parsed.fields;
  const timestamp = new Date().toISOString();
  const [attachment, ...additionalAttachments] = files;
  // Keep the original single-file shape for integrations. Avoid duplicating
  // the first attachment in the stored or signed payload.
  const uploads = { attachment, additionalAttachments: additionalAttachments.length ? additionalAttachments : undefined };
  const assignment = { stage: "new", owner: null, queue: fields.queue };
  const entry = { timestamp, source: "daron-website:contact-form", ...fields, ...assignment, ...uploads, ip };
  const kind = fields.requestType === "quote" ? "contact" : "enquiry";
  let reference: string;
  try {
    if (typeof key === "string") {
      const digest = createHash("sha256").update(JSON.stringify([
        key, fields, files.map(({ name, sha256 }) => [name, sha256]),
      ])).digest("hex");
      const saved = await reserveRfq(kind, entry, digest);
      if (saved.duplicate) return result(saved.reference, fields.requestType, Boolean(saved.notified), true);
      reference = saved.reference;
    } else {
      // Existing direct JSON and multipart clients without a browser form key.
      reference = await persistLead(kind, entry);
    }
  } catch {
    console.error("[contact-lead] storage did not confirm the request");
    return fail("unavailable", 503);
  }

  const { text, html, subject } = buildRfqEmail(fields, reference, timestamp, attachment, additionalAttachments);
  const payload = JSON.stringify({ text, reference, timestamp, assignment, ...uploads, request: fields });
  const secret = process.env.CHAT_LEAD_WEBHOOK_SECRET;
  const signature = secret ? `sha256=${createHmac("sha256", secret).update(payload).digest("hex")}` : undefined;
  let providerMessageId: string | undefined;
  const [email, hook] = await Promise.allSettled([
    sendOperationsEmail({
      subject, text, html, replyTo: fields.email, ...uploads, reference,
      accepted: id => { providerMessageId = id; },
    }),
    postSignedWebhook({ url: process.env.CONTACT_WEBHOOK_URL || process.env.CHAT_LEAD_WEBHOOK_URL, payload, signature }),
  ]);
  const emailAccepted = email.status === "fulfilled" && email.value;
  const webhookAccepted = hook.status === "fulfilled" && hook.value;
  const enabled = process.env.RFQ_CUSTOMER_ACK_ENABLED === "true";
  let acknowledgement: "disabled" | "skipped" | "failed" | "accepted" = enabled ? "skipped" : "disabled";
  let acknowledgementId: string | undefined;
  if (enabled && (emailAccepted || webhookAccepted)) {
    // Limits per mailbox apply in addition to the IP quota, including where
    // multiple submitters try different names for the same address.
    try {
      const digest = createHash("sha256").update(fields.email.toLowerCase()).digest("hex");
      const quota = await checkRateLimit("rfq-ack:" + digest, { windowMs: 3600000, max: 3 });
      if (quota.allowed) {
        acknowledgementId = await sendCustomerAcknowledgement({
          recipient: fields.email, reference, locale: fields.locale,
        });
        acknowledgement = acknowledgementId ? "accepted" : "failed";
      }
    } catch {
      acknowledgement = "failed";
    }
  }
  try {
    await recordReceipt(reference, {
      acknowledgement, acknowledgementId,
      checkedAt: new Date().toISOString(), emailAccepted, webhookAccepted, providerMessageId,
    });
  } catch {
    // The lead is already durable. A receipt write failure must not invite resubmission.
    console.error("[contact-lead] receipt write failed", reference);
  }
  console.info("[contact-lead]", reference, { emailAccepted, webhookAccepted });
  return result(reference, fields.requestType, emailAccepted || webhookAccepted);
}
