import { randomBytes } from "node:crypto";
import { getRedis } from "@/lib/redis";

const LEAD_TTL_SECONDS = 180 * 24 * 60 * 60;

export type LeadKind = "contact" | "chat" | "enquiry" | "resource";

const REFERENCE_PREFIX: Record<LeadKind, string> = { contact: "RFQ", enquiry: "ENQ", chat: "CHAT", resource: "PACK" };

function createReference(kind: LeadKind, timestamp: string) {
  const day = timestamp.slice(0, 10).replaceAll("-", "");
  const token = randomBytes(8).toString("hex").toUpperCase();
  return `${REFERENCE_PREFIX[kind]}-${day}-${token}`;
}

export async function persistLead(
  kind: LeadKind,
  entry: Record<string, unknown>,
): Promise<string> {
  const redis = getRedis();
  if (!redis) throw new Error("Durable lead storage is not configured.");

  const timestamp = String(entry.timestamp || new Date().toISOString());
  const reference = createReference(kind, timestamp);
  const stored = { ...entry, reference };
  const pipeline = redis.pipeline();
  pipeline.set(`daron:lead:${reference}`, stored, { ex: LEAD_TTL_SECONDS });
  pipeline.zadd("daron:leads", { score: Date.parse(timestamp) || Date.now(), member: reference });
  pipeline.zremrangebyscore("daron:leads", 0, Date.now() - LEAD_TTL_SECONDS * 1000);
  await pipeline.exec();
  return reference;
}

export type NotificationReceipt = {
  checkedAt: string;
  emailAccepted: boolean;
  webhookAccepted: boolean;
  providerMessageId?: string;
  acknowledgement?: "disabled" | "skipped" | "failed" | "accepted";
  acknowledgementId?: string;
};

export async function recordReceipt(reference: string, receipt: NotificationReceipt) {
  const redis = getRedis();
  if (!redis) throw new Error("Storage unavailable.");
  const saved = await redis.set(`daron:lead-status:${reference}`, receipt, { ex: LEAD_TTL_SECONDS });
  if (saved !== "OK") throw new Error("Could not save receipt.");
}

// A stable per-form key and a hash of the submitted fields bind retries to the
// original lead. A concurrent retry must never start another notification.
const RESERVE = `
local prior = redis.call('GET', KEYS[1])
if prior then return prior end
if redis.call('EXISTS', KEYS[2]) == 1 then return redis.error_reply('reference conflict') end
redis.call('SET', KEYS[2], ARGV[1], 'EX', ARGV[2])
redis.call('ZADD', KEYS[3], ARGV[3], ARGV[4])
redis.call('ZREMRANGEBYSCORE', KEYS[3], 0, ARGV[5])
redis.call('SET', KEYS[1], ARGV[4], 'EX', ARGV[2])
return 'new'
`;

export async function reserveRfq(
  kind: "contact" | "enquiry",
  entry: { timestamp: string } & Record<string, unknown>,
  digest: string,
) {
  const redis = getRedis();
  if (!redis) throw new Error("Storage unavailable.");
  const reference = createReference(kind, entry.timestamp);
  const result = await redis.eval<string[], string>(
    RESERVE,
    [`daron:submission:${digest}`, `daron:lead:${reference}`, "daron:leads"],
    [JSON.stringify({ ...entry, reference }), String(LEAD_TTL_SECONDS),
      String(Date.parse(entry.timestamp)), reference, String(Date.now() - LEAD_TTL_SECONDS * 1000)],
  );
  if (result === "new") return { reference, duplicate: false };
  if (!/^(?:RFQ|ENQ)-[0-9]{8}-[0-9A-F]{16}$/.test(result)) throw new Error("Storage did not acknowledge enquiry.");
  const receipt = await redis.get<NotificationReceipt>(`daron:lead-status:${result}`);
  return { reference: result, duplicate: true, notified: receipt?.emailAccepted === true || receipt?.webhookAccepted === true };
}
