/* eslint-disable @typescript-eslint/no-require-imports -- Optional local browser QA */
// Run separately with Playwright available to Node and RFQ_TEST_URL set to
// a local build. The browser replaces the submission entirely and blocks all
// non-GET network traffic, including requests missed by the local test double.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const enabled = Boolean(process.env.RFQ_TEST_URL);

test("desktop and mobile RFQ, review, upload, retry and confirmation", { skip: !enabled, timeout: 120000 }, async t => {
  const endpoint = new URL(process.env.RFQ_TEST_URL);
  assert.equal(endpoint.protocol, "http:");
  assert.equal(endpoint.hostname, "127.0.0.1");
  const { chromium } = require("playwright");
  const browser = await chromium.launch({
    channel: process.env.RFQ_BROWSER || undefined,
    headless: true, args: ["--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
  });
  try {
    for (const [locale, width, state] of [["en", 1440, "ok"], ["fr", 390, "stored"], ["pt", 320, "retry"]]) {
      await t.test(locale + " " + width + " " + state, async () => {
        const ctx = await browser.newContext({ viewport: { width, height: 880 }, serviceWorkers: "block", reducedMotion: "reduce" });
        const errors = [];
        const attemptedPost = [];
        try {
          await ctx.route("**/*", route => {
            const req = route.request();
            const url = new URL(req.url());
            if (req.method() !== "GET") attemptedPost.push(req.method());
            if (req.method() !== "GET" || url.origin !== endpoint.origin || /^\/(?:api|_vercel)(?:\/|$)/.test(url.pathname)
              || (url.pathname === "/_next/image" && !/^\/[^/]/.test(url.searchParams.get("url") || ""))) return route.abort();
            return route.continue();
          });
          await ctx.addInitScript(({ state }) => {
            localStorage.setItem("daron-cookie-consent", "denied");
            localStorage.setItem("daron:catalogue-enquiry:v1", JSON.stringify([{
              file: "/catalogues/katradis-improved-8-datasheet.pdf", detail: "Sample part 27", quantity: "2 units",
            }]));
            localStorage.setItem("daron:models:v1", JSON.stringify([{
              id: "katradis-improved-8", quantity: "37", unit: "m", note: "2 test lines",
            }]));
            sessionStorage.setItem("daron:private-draft:v1:port", JSON.stringify({
              data: { vessel: "Port planner vessel", message: "Test planner handoff" }, until: Date.now() + 600000,
            }));
            window.testRFQs = [];
            const network = window.fetch.bind(window);
            window.fetch = async (url, init) => {
              if (url !== "/api/contact" || init?.method !== "POST") return network(url, init);
              const data = init.body;
              window.testRFQs.push({
                key: data.get("submissionId"), phone: data.get("phone"), category: data.get("category"),
                items: data.get("items"), catalogue: JSON.parse(data.get("catalogueSelections"))[0]?.detail,
                modelLines: JSON.parse(data.get("modelLines")), locale: data.get("locale"),
                files: data.getAll("rfqFile").map(file => file.name),
              });
              if (state === "retry" && window.testRFQs.length === 1) throw new Error("Simulated disconnect");
              return Response.json({ ok: state !== "stored", stored: true, notified: state !== "stored", reference: "RFQ-BROWSER-TEST" },
                { status: state === "stored" ? 503 : 200 });
            };
          }, { state });
          const page = await ctx.newPage();
          page.setDefaultTimeout(12000);
          page.on("pageerror", e => errors.push(e.message));
          const path = (locale === "en" ? "" : "/" + locale) + "/contact?brief=port&category=offshore&items=hempel,katradis#rfq";
          await page.goto(endpoint.origin + path, { waitUntil: "domcontentloaded", timeout: 30000 });
          const form = page.locator("#enquiry-form");
          await form.waitFor();
          assert.equal(await page.locator("html").getAttribute("lang"), locale);
          const noOverflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Page overflow");
          await noOverflow();
          assert.equal(await form.locator(".rfq-items button").count(), 2);
          assert.ok(await form.locator("[name=rfqFile]").evaluate(el =>
            Boolean(el.compareDocumentPosition(document.querySelector("#firstName")) & Node.DOCUMENT_POSITION_FOLLOWING)));
          await page.waitForFunction(() => document.querySelector("[name=vessel]")?.value === "Port planner vessel");
          assert.equal(await form.locator("[name=message]").inputValue(), "Test planner handoff");
          await form.locator("[name=firstName]").fill("Example Buyer");
          await form.locator("[name=company]").fill("Example Test");
          await form.locator("[name=email]").fill("synthetic@example.invalid");
          await form.locator("[name=preferredContact]").selectOption("WhatsApp");
          await form.locator("[name=phone]").fill("+264 81 000 0000");
          await form.locator("[name=vessel]").fill("Test Vessel");
          await form.locator("[name=deliveryPoint]").fill("Test port");
          await form.locator("[name=urgency]").fill("Next port call");
          await form.locator("[name=rfqFile]").setInputFiles([
            { name: "demo.csv", mimeType: "text/csv", buffer: Buffer.from("item,quantity\ntest,2") },
            { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("Demo only") },
          ]);
          const review = page.locator(".rfq-review");
          await form.locator("[type=submit]").click();
          await review.waitFor();
          assert.match(await review.innerText(), /demo\.csv/);
          assert.match(await review.innerText(), /Sample part 27/);
          assert.match(await review.innerText(), /Improved 8 · 37 m · 2 test lines/i);
          assert.match(await review.innerText(), /Test Vessel/);
          assert.doesNotMatch(await review.innerText(), /Port planner vessel/);
          await noOverflow();
          await review.locator(".rfq-review-actions button").first().click();
          assert.equal(await form.locator("[name=company]").inputValue(), "Example Test");
          assert.equal(await form.locator(".rfq-file").count(), 2);
          await form.locator("[type=submit]").click();
          assert.equal(await page.evaluate(() => window.testRFQs.length), 0);
          await review.locator(".premium-button").click();
          if (state === "retry") {
            await review.locator("[role=alert]").waitFor();
            await review.locator(".premium-button").click();
          }
          await page.locator(".rfq-reference").waitFor();
          await noOverflow();
          assert.match(await page.locator(".rfq-reference").innerText(), /RFQ-BROWSER-TEST/);
          const calls = await page.evaluate(() => window.testRFQs);
          assert.equal(calls.length, state === "retry" ? 2 : 1);
          assert.ok(calls[0].key && calls.at(-1).key === calls[0].key);
          assert.deepEqual(calls[0].files, ["demo.csv", "notes.txt"]);
          assert.deepEqual(calls[0].modelLines, [{ id: "katradis-improved-8", quantity: "37", unit: "m", note: "2 test lines" }]);
          assert.equal(calls[0].locale, locale);
          assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("daron:models:v1") || "[]").length), state === "stored" ? 1 : 0);
          assert.equal(await page.evaluate(() => Boolean(sessionStorage.getItem("daron:private-draft:v1:port"))), state === "stored");
          const [receipt] = await Promise.all([
            page.waitForEvent("download"), page.locator(".intake-result button.rfq-link").first().click(),
          ]);
          assert.equal(receipt.suggestedFilename(), "Daron-RFQ-BROWSER-TEST.txt");
          assert.equal(calls[0].items, "hempel,katradis");
          assert.equal(calls[0].category, "Oil & gas / offshore");
          assert.equal(calls[0].phone, "+264 81 000 0000");
          assert.equal(calls[0].catalogue, "Sample part 27");
          assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("daron:catalogue-enquiry:v1")).length), state === "stored" ? 1 : 0);
          assert.deepEqual(errors, []); assert.deepEqual(attemptedPost, []);
        } finally { await ctx.close(); }
      });
    }
  } finally { await browser.close(); }
});
