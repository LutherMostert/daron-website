import { Resend } from "resend";
import { contact } from "@/lib/site";

let resend: Resend | null | undefined;

function getResend() {
  if (resend !== undefined) return resend;
  resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
  return resend;
}

export type EmailAttachment = {
  name: string;
  base64: string;
};

/**
 * Website alerts always include the operations mailbox. RFQ_TO_EMAIL adds further
 * recipients (separate several with commas or semicolons); duplicates are dropped.
 */
export function operationsRecipients(configured = process.env.RFQ_TO_EMAIL): string[] {
  const recipients: string[] = [];
  for (const candidate of [...(configured ?? "").split(/[,;]/), contact.emails.operations]) {
    const address = candidate.trim();
    if (address && !recipients.some((existing) => existing.toLowerCase() === address.toLowerCase())) {
      recipients.push(address);
    }
  }
  return recipients;
}

export async function sendOperationsEmail(args: {
  subject: string;
  text: string;
  html?: string;
  replyTo: string;
  attachment?: EmailAttachment;
  additionalAttachments?: EmailAttachment[];
  reference?: string;
  accepted?: (providerMessageId: string) => void;
}): Promise<boolean> {
  const client = getResend();
  if (!client) return false;

  const emailDomain = process.env.RESEND_EMAIL_DOMAIN;
  const from =
    process.env.RFQ_FROM_EMAIL ||
    (emailDomain ? `Daron Website <website@${emailDomain}>` : "Daron Website <onboarding@resend.dev>");
  const to = operationsRecipients();
  if (process.env.NODE_ENV === "production" && /@resend\.dev\b/i.test(from)) {
    console.error("[lead-email] Configure RFQ_FROM_EMAIL with a verified sending domain before production release.");
    return false;
  }

  try {
    const files = args.attachment ? [args.attachment, ...(args.additionalAttachments || [])] : [];
    const { data, error } = await client.emails.send({
      from,
      to,
      replyTo: args.replyTo,
      subject: args.subject,
      text: args.text,
      html: args.html,
      attachments: files.length ? files.map(file => ({
        filename: file.name, content: Buffer.from(file.base64, "base64"),
      })) : undefined,
    }, args.reference ? { idempotencyKey: `daron/${args.reference}` } : undefined);
    if (error || (args.reference && !data?.id)) {
      console.error("[lead-email] Provider did not confirm acceptance");
      return false;
    }
    if (data?.id) args.accepted?.(data.id);
    return true;
  } catch {
    console.error("[lead-email] notification failed");
    return false;
  }
}

export async function postSignedWebhook(args: {
  url?: string;
  payload: string;
  signature?: string;
}): Promise<boolean> {
  if (!args.url) return false;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (args.signature) headers["X-Daron-Signature"] = args.signature;

  try {
    const response = await fetch(args.url, {
      method: "POST",
      headers,
      body: args.payload,
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
    if (!response.ok) {
      console.error("[lead-webhook] notification rejected", response.status);
      return false;
    }
    return true;
  } catch {
    console.error("[lead-webhook] notification failed");
    return false;
  }
}
