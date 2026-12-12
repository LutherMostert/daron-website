/* eslint-disable @typescript-eslint/no-require-imports -- Exercise the TS route with no real provider imports. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash, createHmac, randomUUID } = require("node:crypto");
const fs = require("node:fs");
const ts = require("typescript");

// Only the double handles outbound traffic. The test process never reads
// configured recipients, credentials or production addresses.
const compiled = new Map();
function load(file, dependencies, { env = {}, fetch, window } = {}) {
  if (!compiled.has(file)) {
    const body = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    compiled.set(file, new Function("require", "exports", "process", "fetch", "window", body));
  }
  const exports = {};
  compiled.get(file)(name => {
    if (name === "node:crypto") return require("node:crypto");
    assert.ok(Object.hasOwn(dependencies, name), "Unexpected provider " + name);
    return dependencies[name];
  }, exports, { env }, fetch, window);
  return exports;
}

const site = load("src/lib/site.ts", {});
const context = load("src/lib/enquiry-context.ts", { "./site": site });
const rfq = load("src/lib/rfq.ts", { "./enquiry-context": context });
const uploads = load("src/lib/rfq-uploads.ts", { "./rfq": rfq });
const ops = "operations@example.invalid";
const fakeSite = { contact: { emails: { operations: ops } } };
const example = {
  firstName: "Test Buyer", company: "Maritime Example", email: "buyer@example.invalid", requestType: "quote",
  category: "Technical stores", preferredContact: "Email", vessel: "Fictional ship", deliveryPoint: "Test port",
  message: "Two parts for a fictional vessel", items: "deck-engine-stores,hempel",
};
function setup(options = {}) {
  const calls = { leads: [], emails: [], webhooks: [], receipts: [], logs: [] };
  const values = new Map();
  const redis = {
    async eval(script, keys, args) {
      if (options.storageDown) throw Error("Offline");
      assert.match(script, /redis.call\('ZADD'/);
      assert.equal(keys[2], "daron:leads");
      assert.equal(Number(args[1]), 180 * 86400);
      if (values.has(keys[0])) return values.get(keys[0]);
      values.set(keys[0], args[3]);
      const lead = JSON.parse(args[0]);
      assert.equal(keys[1], "daron:lead:" + lead.reference);
      assert.equal(lead.reference, args[3]);
      calls.leads.push(lead);
      return "new";
    },
    async set(key, value, { ex }) {
      if (options.receiptDown) throw Error("Receipt service unavailable");
      assert.equal(ex, 180 * 86400);
      values.set(key, value); calls.receipts.push(value);
      return "OK";
    },
    async get(key) { return values.get(key); },
  };
  const env = { NODE_ENV: "production", RESEND_API_KEY: "dummy", RFQ_FROM_EMAIL: "tester@example.invalid",
    RFQ_TO_EMAIL: "copy@example.invalid", CONTACT_WEBHOOK_URL: "https://webhook.example.invalid/test",
    CHAT_LEAD_WEBHOOK_SECRET: "dummy-signing-key" };
  const fetch = async (url, init) => {
    calls.webhooks.push({ url, init });
    return new Response("", { status: options.webhook ? 202 : 503 });
  };
  class Resend {
    emails = { send: async (message, opts) => {
      calls.emails.push({ message, opts });
      if (options.emailDown) throw Error("Provider unavailable");
      return options.noId ? { error: null } : { data: { id: "acceptance-id" }, error: null };
    } };
  }
  const leadStore = load("src/lib/lead-store.ts", { "@/lib/redis": { getRedis: () => redis } });
  const notifications = load("src/lib/lead-notifications.ts", {
    "@/lib/site": fakeSite, resend: { Resend },
  }, { env, fetch });
  const { POST } = load("src/app/api/contact/route.ts", {
    "@/lib/lead-store": leadStore, "@/lib/lead-notifications": notifications,
    "@/lib/rate-limit": { getClientIp: () => "loopback", checkRateLimit: async () => options.limit || { allowed: true } },
    "@/lib/site": fakeSite, "@/lib/rfq": rfq, "@/lib/rfq-uploads": uploads,
  }, { env, fetch });
  const id = randomUUID();
  const submit = (fields = {}, attachments = [], headers = {}) => {
    const body = new FormData();
    for (const [key, value] of Object.entries({ ...example, submissionId: id, ...fields })) body.set(key, value);
    for (const pair of attachments) body.append("rfqFile", new File([pair[1]], pair[0]));
    return POST(new Request("https://example.invalid/api/contact", { method: "POST", body, headers }));
  };
  return { calls, submit, POST, env };
}

test("contact deep links accept only recognised products, services and source keys", () => {
  const selection = rfq.getRfqDefaults(new URLSearchParams("category=offshore&items=hempel,Katradis,technical,hempel,buyer@example.invalid&from=planned-maintenance"));
  assert.deepEqual(selection.items, ["hempel", "katradis", "technical"]);
  assert.equal(selection.category, "Oil & gas / offshore");
  assert.equal(selection.source, "planned-maintenance");
  assert.equal(rfq.getRfqDefaults(new URLSearchParams("items=warehousing-logistics")).category, "Warehousing / logistics");
  assert.equal(rfq.getRfqDefaults(new URLSearchParams("from=procurement-resources")).requestType, "enquiry");
  assert.equal(rfq.getRfqDefaults(new URLSearchParams("items=__proto__&category=constructor")).category, "");
});

test("reviewed multi-file RFQ reaches storage, operations email, signed webhook and internal receipt intact", async () => {
  const { submit, calls, env } = setup({ webhook: true });
  const files = [
    ["request.xlsx", fs.readFileSync("public/downloads/daron-namibia-rfq-template.xlsx")],
    ["request.docx", fs.readFileSync("public/downloads/daron-namibia-port-call-checklist.docx")],
    ["photo.jpg", fs.readFileSync("public/images/harbour.jpg")],
    ["image.png", fs.readFileSync("public/images/logo-daron-white.png")],
    ["list.csv", Buffer.from("product,quantity\nbolt,4")],
  ];
  const res = await submit({ message: "", sourceContext: "planned-maintenance", catalogueSelections: JSON.stringify([
    { file: context.catalogueDirectory[0].file, detail: "Demo <test>", quantity: "4 units" },
  ]) }, files);
  assert.equal(res.status, 200);
  const result = await res.json();
  assert.match(result.reference, /^RFQ-\d{8}-[0-9A-F]{16}$/);
  assert.equal(result.stored, true);
  assert.equal(result.notified, true);
  assert.equal(result.delivered, undefined);
  assert.ok(!JSON.stringify(result).includes("example.invalid"));
  const saved = calls.leads[0];
  const { message, opts } = calls.emails[0];
  const { url, init } = calls.webhooks[0];
  const hook = JSON.parse(init.body);
  assert.equal(url, env.CONTACT_WEBHOOK_URL);
  assert.equal(init.headers["X-Daron-Signature"], "sha256=" + createHmac("sha256", env.CHAT_LEAD_WEBHOOK_SECRET).update(init.body).digest("hex"));
  assert.equal(message.replyTo, example.email);
  assert.deepEqual(message.to, [env.RFQ_TO_EMAIL, ops]);
  assert.ok(message.subject.includes(result.reference));
  assert.equal(opts.idempotencyKey, "daron/" + result.reference);
  assert.ok(message.text.includes("Deck & engine stores, Hempel"));
  assert.match(message.html, /Demo &lt;test&gt;/);
  assert.equal(hook.reference, result.reference);
  assert.equal(calls.receipts[0].providerMessageId, "acceptance-id");
  assert.equal(calls.receipts[0].webhookAccepted, true);
  assert.equal(message.attachments.length, files.length);
  files.forEach(([name, bytes], i) => {
    const persisted = [saved.attachment, ...saved.additionalAttachments][i];
    const signed = [hook.attachment, ...hook.additionalAttachments][i];
    assert.equal(persisted.sha256, createHash("sha256").update(bytes).digest("hex"));
    assert.equal(signed.base64, persisted.base64);
    assert.equal(message.attachments[i].filename, name);
    assert.deepEqual(message.attachments[i].content, bytes);
  });
});

test("racing or repeated submissions from the same review alert operations once", async () => {
  const { calls, submit } = setup();
  const raced = await Promise.all([submit(), submit()]);
  const replay = await (await submit()).json();
  assert.equal(replay.duplicate, true); assert.equal(replay.notified, true);
  for (const response of raced) assert.equal((await response.json()).reference, replay.reference);
  assert.deepEqual([calls.leads.length, calls.emails.length, calls.webhooks.length], [1, 1, 1]);
  const correction = await (await submit({ message: "A changed requirement" })).json();
  assert.notEqual(correction.reference, replay.reference);
});

test("success, saved but unconfirmed, provider errors and rate limiting remain distinct", async () => {
  for (const [options, expected] of [
    [{ noId: true }, 503], [{ emailDown: true }, 503], [{ emailDown: true, webhook: true }, 200],
    [{ receiptDown: true }, 200], [{ storageDown: true }, 503],
    [{ limit: { allowed: false, retryAfterSeconds: 55 } }, 429],
  ]) {
    const { submit, calls } = setup(options);
    const response = await submit({ requestType: "enquiry" });
    assert.equal(response.status, expected);
    const data = await response.json();
    if (options.storageDown || options.limit) {
      assert.ok(!data.reference); assert.equal(calls.emails.length + calls.webhooks.length, 0);
    } else {
      assert.match(data.reference, /^ENQ-/); assert.equal(data.stored, true);
      assert.equal(data.notified, expected === 200);
    }
  }
});

test("honeypots, forged product strings, spoofed Office files, invalid content and oversize bodies stop before storage", async () => {
  const { calls, submit, POST } = setup();
  assert.equal((await submit({ website: "spam" })).status, 400);
  assert.equal((await submit({ items: "https://example.invalid" })).status, 400);
  assert.equal((await submit({}, [], { "sec-fetch-site": "cross-site" })).status, 403);
  for (const file of [["bad.xlsx", "PK\\x03\\x04"], ["bad.pdf", "%PDF-1.7\n"], ["empty.csv", ""], ["image.jpg", "<svg>"],
    ["wrong.docx", fs.readFileSync("public/downloads/daron-namibia-rfq-template.xlsx")], ["bytes.txt", Buffer.from([255])]]) {
    assert.equal((await submit({}, [file])).status, 400);
  }
  assert.equal((await submit({}, Array(6).fill(["file.txt", "a"]))).status, 413);
  assert.equal((await submit({}, [["one.txt", Buffer.alloc(3 * 1024 * 1024)], ["two.txt", Buffer.alloc(2 * 1024 * 1024)]])).status, 413);
  const request = new Request("https://example.invalid/api/contact", { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: "x".repeat(140000) }) });
  assert.equal(request.headers.has("Content-Length"), false);
  assert.equal((await POST(request)).status, 413);
  assert.equal(calls.leads.length + calls.emails.length + calls.webhooks.length, 0);
});

test("blocked metrics cannot break confirmation, GA events require opt-in", () => {
  const events = [];
  let granted = false;
  const analytics = load("src/lib/analytics.ts", {
    "@vercel/analytics": { track() { throw Error("blocked"); } },
    "./consent": { readConsent: () => granted ? "granted" : "denied" },
  }, { window: { gtag: (...args) => events.push(args) } });
  analytics.trackEvent("RFQ_Submit_Success");
  assert.equal(events.length, 0);
  granted = true;
  analytics.trackEvent("RFQ_Submit_Success", { category: "Other" });
  assert.deepEqual(events, [["event", "RFQ_Submit_Success", { category: "Other" }]]);
});

test("only consented GA receives a validated quotation reference", () => {
  const events = [], general = [], ref = "RFQ-20261212-0123456789ABCDEF";
  let granted = false;
  const analytics = load("src/lib/analytics.ts", {
    "@vercel/analytics": { track: (...args) => general.push(args) },
    "./consent": { readConsent: () => granted ? "granted" : "denied" },
  }, { window: { gtag: (...args) => events.push(args) } });
  const props = { locale: "pt", source: "hempel" };
  analytics.trackEvent("RFQ_Submit_Success", props, ref);
  assert.equal(events.length, 0);
  granted = true;
  analytics.trackEvent("RFQ_Submit_Success", props, ref);
  analytics.trackEvent("RFQ_Submit_Success", props, "invalid@example.invalid");
  assert.deepEqual(events[0], ["event", "RFQ_Submit_Success", { ...props, quote_reference: ref }]);
  assert.deepEqual(events[1], ["event", "RFQ_Submit_Success", props]);
  assert.equal(general.length, 3);
  assert.ok(general.every(([, data]) => !("quote_reference" in data)));
});
