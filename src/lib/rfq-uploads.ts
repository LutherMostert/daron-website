import { createHash } from "node:crypto";
import { ACCEPTED_EXTENSIONS, MAX_FILES, MAX_FILE_BYTES } from "./rfq";

export type Attachment = {
  name: string;
  type: string;
  size: number;
  sha256: string;
  base64: string;
};

export const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 128 * 1024;
export class IntakeError extends Error {
  constructor(public code: "file" | "size" | "invalid", public status = 400) {
    super(code);
  }
}

// Enforce the same limit when a proxy or a chunked client omits Content-Length.
async function readBounded(request: Request, max: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new IntakeError("invalid");
  let received = 0;
  const chunks: Uint8Array[] = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > max) {
        void reader.cancel().catch(() => {});
        throw new IntakeError("size", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, received);
}

const types: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".txt": "text/plain", ".csv": "text/csv", ".pdf": "application/pdf",
  ".xls": "application/vnd.ms-excel", ".doc": "application/msword",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// Check Office package structure without unpacking user-controlled archives.
// This rejects renamed archives and macro packages, not a malware scan.
function officePackage(bytes: Buffer, main: string) {
  const end = bytes.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (end < 22 || end + 22 > bytes.length || bytes.readUInt32LE(0) !== 0x04034b50) return false;
  const count = bytes.readUInt16LE(end + 10);
  let offset = bytes.readUInt32LE(end + 16);
  if (count > 4096 || offset + bytes.readUInt32LE(end + 12) !== end) return false;
  const entries = new Set<string>();
  for (let i = 0; i < count; i++) {
    if (offset + 46 > end || bytes.readUInt32LE(offset) !== 0x02014b50) return false;
    const len = bytes.readUInt16LE(offset + 28);
    const name = bytes.toString("utf8", offset + 46, offset + 46 + len);
    const local = bytes.readUInt32LE(offset + 42);
    if (local + 30 + len > end || bytes.readUInt32LE(local) !== 0x04034b50 ||
        bytes.toString("utf8", local + 30, local + 30 + len) !== name ||
        (bytes.readUInt16LE(offset + 8) & 1) || /(?:^|\/)(?:vbaProject\.bin|\.\.)(?:\/|$)/i.test(name)) return false;
    entries.add(name);
    offset += 46 + len + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32);
  }
  return offset === end && entries.has("[Content_Types].xml") && entries.has(main);
}

function matches(bytes: Buffer, ext: string) {
  if (ext === ".pdf") return /^%PDF-\d\.\d/.test(bytes.toString("ascii", 0, 8)) && bytes.subarray(-1024).includes("%%EOF");
  if (ext === ".xlsx" || ext === ".docx") return officePackage(bytes, ext === ".xlsx" ? "xl/workbook.xml" : "word/document.xml");
  if (ext === ".doc" || ext === ".xls") {
    const stream = (name: string) => bytes.includes(Buffer.from(name + "\0", "utf16le"));
    return bytes.length >= 512 && bytes.subarray(0, 8).toString("hex") === "d0cf11e0a1b11ae1" &&
      (ext === ".doc" ? stream("WordDocument") : stream("Workbook") || stream("Book"));
  }
  if (ext === ".png") return bytes.length > 32 && bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
    bytes.toString("ascii", 12, 16) === "IHDR" &&
    bytes.subarray(-8, -4).toString("ascii") === "IEND";
  if (ext === ".jpg" || ext === ".jpeg") return bytes.length > 16 &&
    bytes.subarray(0, 3).toString("hex") === "ffd8ff" && bytes.subarray(-2).toString("hex") === "ffd9";
  if (ext === ".csv" || ext === ".txt") {
    if (bytes.includes(0)) return false;
    try {
      return Boolean(new TextDecoder("utf-8", { fatal: true }).decode(bytes).trim());
    } catch { return false; }
  }
  return false;
}

async function readAttachment(file: File): Promise<Attachment> {
  const name = file.name.normalize("NFC").trim();
  const ext = ACCEPTED_EXTENSIONS.find(candidate => name.toLowerCase().endsWith(candidate));
  if (!ext || name.length <= ext.length || name.length > 160 || /[\\/:*?"<>|\u202a-\u202e\u2066-\u2069]/u.test(name) ||
      Array.from(name).some(c => c.charCodeAt(0) < 32)) throw new IntakeError("file");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matches(bytes, ext)) throw new IntakeError("file");
  return {
    name, type: types[ext], size: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex"),
    base64: bytes.toString("base64"),
  };
}

export async function readSubmission(request: Request) {
  const type = request.headers.get("content-type") || "";
  const raw: Record<string, unknown> = Object.create(null);
  if (/^application\/json(?:;|$)/i.test(type)) {
    const body = JSON.parse((await readBounded(request, 128 * 1024)).toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        ["rfqFile", "attachment", "attachments", "additionalAttachments"].some(key => Object.hasOwn(body, key))) {
      throw new IntakeError("invalid");
    }
    return { raw: body as Record<string, unknown>, files: [] as Attachment[] };
  }
  if (!/^multipart\/form-data;/i.test(type)) throw new IntakeError("invalid", 415);
  const data = await new Response(await readBounded(request, MAX_REQUEST_BYTES), { headers: { "content-type": type } }).formData();
  const uploads: File[] = [];
  let total = 0;
  for (const [key, value] of data) {
    if (key === "rfqFile") {
      if (typeof value === "string" || !value.size) throw new IntakeError("file");
      total += value.size;
      if (total > MAX_FILE_BYTES || uploads.length >= MAX_FILES) throw new IntakeError("size", 413);
      uploads.push(value);
    } else {
      if (typeof value !== "string" || Object.hasOwn(raw, key)) throw new IntakeError("invalid");
      raw[key] = value;
    }
  }
  if (raw.website) throw new IntakeError("invalid");
  return { raw, files: await Promise.all(uploads.map(readAttachment)) };
}
