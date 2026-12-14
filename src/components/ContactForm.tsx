"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { trackEvent } from "@/lib/analytics";
import { contact } from "@/lib/site";
import {
  ACCEPTED_EXTENSIONS, CATEGORIES, MAX_FILES, MAX_FILE_BYTES, getRfqDefaults,
  itemCategory, itemName, modelLabel, products, parseContact,
} from "@/lib/rfq";
import { getReviewCopy } from "@/lib/rfq-copy";
import { CatalogueEnquiryList } from "./CatalogueEnquiry";
import { WhatsAppLinks } from "./WhatsAppLinks";
import { useCatalogueEnquiry, saveCatalogueEnquiry } from "@/lib/enquiry-browser";
import { useRfqBasket, clearRfqBasket } from "@/lib/rfq-basket";
import { getModel, parseModelLines } from "@/lib/product-index";
import { readBrief, clearBrief, type BriefKind } from "@/lib/buyer-brief";
import { BasketLines } from "./BasketLines";
import { QuoteLink } from "./QuoteLink";
import "./contact-form.css";

type Draft = { data: FormData; summary: string };
type Stage = "edit" | "review" | "sending" | "success" | "stored";

export function ContactForm() {
  const t = useTranslations("Growth");
  return <Suspense fallback={<p role="status">{t("loading")}</p>}><PrefilledForm /></Suspense>;
}

function PrefilledForm() {
  const params = useSearchParams();
  const defaults = getRfqDefaults(params);
  const kind = params.get("brief");
  const brief = kind === "port" || kind === "chat" ? kind : undefined;
  useEffect(() => {
    if (window.location.hash === "#rfq") document.getElementById("rfq")?.focus({ preventScroll: true });
  }, []);
  return <ContactFormContent key={JSON.stringify([defaults, brief])} defaults={defaults} brief={brief} />;
}

function ContactFormContent({ defaults, brief }: { defaults: ReturnType<typeof getRfqDefaults>; brief?: BriefKind }) {
  const t = useTranslations("Intake");
  const g = useTranslations("Growth");
  const locale = useLocale();
  const copy = getReviewCopy(locale);
  const source = defaults.source;
  const catalogues = useCatalogueEnquiry();
  const basket = useRfqBasket();
  const selectedBrand = getModel(basket[0]?.id)?.slug || "";
  const [dragging, setDragging] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [stage, setStage] = useState<Stage>("edit");
  const [requestType, setRequestType] = useState(defaults.requestType);
  const [preferred, setPreferred] = useState("Email");
  const [chosenCategory, setCategory] = useState<string>();
  const category = chosenCategory ?? (defaults.category || CATEGORIES[itemCategory(selectedBrand)] || "");
  const [items, setItems] = useState(defaults.items);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [draft, setDraft] = useState<Draft>();
  const [copied, setCopied] = useState(false);
  const busy = useRef(false);
  const submissionId = useRef("");
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLPreElement>(null);
  const started = useRef(false);
  // A handoff can arrive from a planner or the assistant. Initialise only
  // empty, editable fields. Re-entering review must keep the buyer's edits.
  useEffect(() => {
    const initial = brief && readBrief(brief);
    const form = formRef.current;
    if (!initial || !form) return;
    for (const key of ["vessel", "deliveryPoint", "urgency", "message"] as const) {
      const control = form.elements.namedItem(key);
      if ((control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) && !control.value) {
        control.value = initial[key];
      }
    }
  }, [brief]);
  const nameOf = (key: string) => Object.hasOwn(products, key)
    ? itemName(key, locale) : t(`category${itemCategory(key)}`);
  const requirementNeeded = !items.length && !basket.length && !files.length && !catalogues.some(item => item.detail.trim());
  const properties = {
    category: category || "none", requestType, locale,
    source: brief || source || defaults.items[0] || selectedBrand || "direct",
  };
  const focusResult = () => requestAnimationFrame(() => resultRef.current?.focus());
  function edit() {
    setStage("edit"); setDraft(undefined); setCopied(false); setError("");
    requestAnimationFrame(() => formRef.current?.focus());
  }
  function changeProduct(key: string) {
    const updated = items.includes(key) ? items.filter(item => item !== key) : [...items, key];
    setItems(updated);
    if (!category && updated.length) setCategory(CATEGORIES[itemCategory(updated[0])]);
  }
  function addFiles(selected: File[]) {
    if (busy.current || stage !== "edit") return;
    const next = [...files, ...selected];
    if (fileRef.current) fileRef.current.value = "";
    if (next.length > MAX_FILES || next.reduce((sum, f) => sum + f.size, 0) > MAX_FILE_BYTES) {
      setError(copy.size); focusResult(); return;
    }
    if (next.some(file => !file.size || !ACCEPTED_EXTENSIONS.some(ext => file.name.toLowerCase().endsWith(ext)))) {
      setError(copy.file); focusResult(); return;
    }
    setError(""); setFiles(next);
    if (selected.length && !started.current) { started.current = true; trackEvent("Enquiry_Start", properties); }
    if (selected.length) trackEvent("Enquiry_File_Selected", { count: String(next.length) });
  }
  function review(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage !== "edit" || busy.current) return;
    if (parseModelLines(basket).error) { setError(copy.modelError); focusResult(); return; }
    const data = new FormData(event.currentTarget);
    data.set("locale", locale);
    if (brief) data.set("briefSource", brief);
    data.set("modelLines", JSON.stringify(basket));
    data.delete("rfqFile");
    data.set("items", items.join(","));
    data.set("sourceContext", source);
    data.set("catalogueSelections", JSON.stringify(catalogues.map(({ file, detail, quantity }) => ({ file, detail, quantity }))));
    const { fields } = parseContact(Object.fromEntries(data), files.length > 0);
    if (!fields) { setError(copy.fields); focusResult(); return; }
    for (const file of files) data.append("rfqFile", file, file.name);
    if (!submissionId.current) submissionId.current = crypto.randomUUID();
    data.set("submissionId", submissionId.current);
    const rows = [
      t(requestType), fields.company, [fields.firstName, fields.email].join(" · "),
      [t("reply"), t(`reply${["Email", "WhatsApp", "Phone call"].indexOf(preferred)}`), fields.phone].filter(Boolean).join(" · "),
      fields.category && t(`category${CATEGORIES.indexOf(fields.category)}`),
      fields.vessel && t("vessel") + " · " + fields.vessel,
      fields.deliveryPoint && t("delivery") + " · " + fields.deliveryPoint,
      fields.urgency && t("date") + " · " + fields.urgency,
      fields.multiLocation, items.length ? items.map(nameOf).join(", ") : "",
      ...fields.modelLines.map(modelLabel),
      ...fields.catalogueSelections.map(item => [item.brand, item.title, item.detail, item.quantity].filter(Boolean).join(" · ")),
      fields.message,
      ...files.map(file => file.name + " (" + Math.ceil(file.size / 1024) + " KB)"),
    ];
    setDraft({ data, summary: rows.filter(Boolean).join("\n") });
    setError(""); setStage("review"); focusResult();
    trackEvent("Enquiry_Review", properties);
  }
  async function send() {
    if (!draft || stage !== "review" || busy.current) return;
    busy.current = true; setStage("sending"); setError("");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: draft.data, signal: AbortSignal.timeout(30000) });
      const result = await response.json().catch(() => ({}));
      const saved = result.stored === true && typeof result.reference === "string" && result.reference.length > 0;
      if (!saved) {
        const code = response.status === 413 ? "size" : result.error;
        const message = code === "size" || code === "file" || code === "fields" || code === "unavailable" || code === "rate"
          ? copy[code as "size" | "file" | "fields" | "unavailable" | "rate"] : t("sendError");
        setError(message); setStage("review");
        trackEvent("Enquiry_Submit_Error", { ...properties, status: String(response.status) });
        return;
      }
      setReference(result.reference);
      setReceipt(draft.summary);
      setDraft(undefined);
      const accepted = response.ok && result.ok === true && result.notified === true;
      setStage(accepted ? "success" : "stored");
      if (accepted) {
        if (brief) clearBrief(brief);
        // Compare the exact snapshot including quantity edits. A second tab
        // may be preparing a different request while this one is in flight.
        clearRfqBasket(JSON.parse(String(draft.data.get("modelLines"))));
        // Keep selections added or edited in another tab since this request was reviewed.
        const submitted = String(draft.data.get("catalogueSelections"));
        if (submitted === JSON.stringify(catalogues.map(({ file, detail, quantity }) => ({ file, detail, quantity })))) {
          saveCatalogueEnquiry([]);
        }
        trackEvent(requestType === "quote" ? "RFQ_Submit_Success" : "Enquiry_Submit_Success", properties, result.reference);
      } else {
        trackEvent("Enquiry_Saved_Unconfirmed", properties, result.reference);
      }
    } catch {
      setError(t("sendError")); setStage("review");
      trackEvent("Enquiry_Submit_Error", { ...properties, status: "unconfirmed" });
    } finally { busy.current = false; focusResult(); }
  }
  function downloadReceipt() {
    const title = t(stage === "stored" ? "storedTitle" : "successTitle");
    const text = [
      copy.receiptTitle, title, reference, stage === "stored" ? copy.saved : copy.repeat,
      "", receipt, "", contact.emails.operations, contact.phone.display,
    ].join("\r\n");
    const blob = new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Daron-" + reference.replace(/[^a-zA-Z0-9-]/g, "") + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function copySummary() {
    if (!draft) return;
    try { await navigator.clipboard.writeText(draft.summary); setCopied(true); }
    catch { if (summaryRef.current) window.getSelection()?.selectAllChildren(summaryRef.current); }
  }
  if (stage === "success" || stage === "stored") return <div ref={resultRef} tabIndex={-1} className="intake-result" role="status">
    <h2>{t(stage === "stored" ? "storedTitle" : "successTitle")}</h2>
    <p>{stage === "stored" ? copy.saved : t("successBody")}</p>
    <p className="rfq-reference">{t("reference")} <strong>{reference}</strong></p>
    {files.length > 0 && <p>{copy.included} · {files.map(file => file.name).join(", ")}</p>}
    <button type="button" className="rfq-link" onClick={downloadReceipt}>{copy.download} ↓</button>
    <a className="premium-button" href={`mailto:${contact.emails.operations}?subject=${encodeURIComponent(reference)}`}>{t("emailTeam")} →</a>
    <a href={contact.phone.href}>{t("call")} {contact.phone.display}</a>
    <WhatsAppLinks message={reference} />
    {stage === "success" && <button className="rfq-link" type="button" onClick={() => {
      submissionId.current = ""; started.current = false;
      setReference(""); setReceipt(""); setFiles([]); setItems([]); setCategory(""); setPreferred("Email"); edit();
    }}>{t("another")}</button>}
  </div>;
  const alert = error && <p role="alert" className="rfq-alert">{error} <a href={`mailto:${contact.emails.operations}`}>{contact.emails.operations}</a></p>;
  return <>
    {draft && <div ref={resultRef} tabIndex={-1} className="rfq-review">
      <h3>{copy.review}</h3><p>{copy.ready}</p>
      <pre ref={summaryRef}>{draft.summary}</pre>
      <div className="rfq-review-actions">
        <button type="button" className="rfq-link" disabled={stage === "sending"} onClick={edit}>{copy.edit}</button>
        <button type="button" className="rfq-link" onClick={copySummary}>{copied ? copy.copied : copy.copy}</button>
      </div>
      {alert}
      <button type="button" className="premium-button w-full justify-between" disabled={stage === "sending"} onClick={send}>
        {t(stage === "sending" ? "sending" : requestType === "quote" ? "sendQuote" : "sendEnquiry")}<span aria-hidden="true">→</span>
      </button>
    </div>}
    <form id="enquiry-form" ref={formRef} tabIndex={-1} hidden={stage !== "edit"} onSubmit={review}
      onChange={() => { if (!started.current) { trackEvent("Enquiry_Start", properties); started.current = true; } }}
      className="intake-form" encType="multipart/form-data" method="post" action="/api/contact">
      <fieldset disabled={stage !== "edit"} className="space-y-5"><legend className="sr-only">{t("formTitle")}</legend>
        {source && <p className="enquiry-context-label">{g("context")} <strong>{g(`sources.${source}`)}</strong></p>}
        <div className="rfq-upload-panel">
          <div className={"intake-upload" + (dragging ? " rfq-drag" : "")}
            onDragOver={event => { event.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={event => {
              event.preventDefault(); setDragging(false);
              addFiles(Array.from(event.dataTransfer.files));
            }}>
            <label>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 15V3m0 0-5 5m5-5 5 5M4 14v6h16v-6" />
              </svg>
              <span><strong>{requestType === "quote" ? copy.upload : t("attach")}</strong>
                <small id="rfq-limit">{copy.fileTypes} · {copy.max}</small>
                <span className="rfq-select-file">{copy.drag}</span>
              </span>
              <input ref={fileRef} type="file" name="rfqFile" multiple accept={ACCEPTED_EXTENSIONS.join(",")}
                aria-label={requestType === "quote" ? copy.upload : t("attach")} aria-describedby="rfq-limit"
                onChange={event => addFiles(Array.from(event.target.files || []))} />
            </label>
            <div aria-live="polite">
              {files.map((file, index) => <div key={index} className="rfq-file">
                <span>{file.name} · {Math.ceil(file.size / 1024)} KB</span>
                <button type="button" className="rfq-link" aria-label={copy.remove + " " + file.name}
                  onClick={() => { setFiles(files.filter((_, i) => i !== index)); setError(""); }}>{copy.remove}</button>
              </div>)}
            </div>
          </div>
          <div className="rfq-upload-tips">
            <span>{t("attachHint")}</span>
            <QuoteLink data-email-only="true" className="rfq-link">{copy.larger} ↗</QuoteLink>
          </div>
          {!draft && <div ref={resultRef} tabIndex={-1}>{alert}</div>}
        </div>
        <div className="intake-choice" role="group" aria-label={t("typeLabel")}>
          {(["quote", "enquiry"] as const).map(type => <label key={type} className={requestType === type ? "selected" : ""}>
            <input type="radio" name="requestType" value={type} checked={requestType === type} onChange={() => setRequestType(type)} />
            <span><strong>{t(type)}</strong><small>{t(`${type}Hint`)}</small></span>
          </label>)}
        </div>
        {items.length > 0 && <div className="rfq-items" aria-label={copy.items}>
          {items.map(key => <button key={key} type="button" aria-label={copy.remove + " " + nameOf(key)} onClick={() => changeProduct(key)}>
            {nameOf(key)} <span aria-hidden="true">×</span>
          </button>)}
        </div>}
        <BasketLines />
        <CatalogueEnquiryList />
        <h3 className="rfq-heading">{copy.contactDetails}</h3>
        <div className="rfq-pair">
          <Field id="firstName" label={t("name")} required autoComplete="name" maxLength={120} />
          <Field id="company" label={t("company")} required autoComplete="organization" maxLength={120} />
          <Field id="email" label={t("email")} required type="email" autoComplete="email" maxLength={160} />
          <label className="intake-field"><span>{t("reply")}</span>
            <select name="preferredContact" value={preferred} onChange={event => setPreferred(event.target.value)}>
              {["Email", "WhatsApp", "Phone call"].map((value, index) => <option key={value} value={value}>{t(`reply${index}`)}</option>)}
            </select>
          </label>
        </div>
        {preferred !== "Email" && <Field id="phone" label={t("phone")} required type="tel" autoComplete="tel" placeholder="+264 …" maxLength={40} />}
        <label className="intake-field"><span>{t("service")}{requestType === "quote" ? " *" : ` · ${t("optional")}`}</span>
          <select name="category" value={category} onChange={event => setCategory(event.target.value)} required={requestType === "quote"}>
            <option value="">{t("choose")}</option>
            {CATEGORIES.map((value, index) => <option key={value} value={value}>{t(`category${index}`)}</option>)}
          </select>
        </label>
        <details className="intake-details">
          <summary>{copy.add}</summary>
          <div className="rfq-products">{Object.keys(products).map(key =>
            <label key={key}><input type="checkbox" checked={items.includes(key)} onChange={() => changeProduct(key)} />{nameOf(key)}</label>
          )}</div>
        </details>
        <fieldset className="space-y-4" hidden={requestType !== "quote"} disabled={requestType !== "quote"}>
          <legend className="rfq-heading w-full">{copy.shipDetails} <small>{t("optional")}</small></legend>
          <Field id="vessel" label={t("vessel")} maxLength={120} />
          <div className="rfq-pair">
            <Field id="deliveryPoint" label={t("delivery")} maxLength={140} />
            <Field id="urgency" label={t("date")} placeholder={t("dateHint")} maxLength={120} />
          </div>
        </fieldset>
        <label className="intake-field"><span>{t("message")}{requirementNeeded && " *"}</span>
          <textarea name="message" rows={4} minLength={requirementNeeded ? 10 : undefined} maxLength={4000}
            required={requirementNeeded} placeholder={items.length || basket.length ? copy.notes : requestType === "quote" ? copy.specify : t("messageEnquiry")} />
        </label>
        <details className="intake-details"><summary>{g("multiTitle")} <span>{t("optional")}</span></summary>
          <label className="mt-4 intake-field"><span>{g("multiLabel")}</span>
            <textarea name="multiLocation" rows={3} maxLength={500} placeholder={g("multiHint")} />
          </label><p className="mt-2 text-xs leading-6 text-slate-600">{g("multiNote")}</p>
        </details>
        <button className="premium-button w-full justify-between" type="submit">{copy.review}<span aria-hidden="true">→</span></button>
        <p className="text-xs leading-6 text-slate-600">{t("privacyIntro")} <Link href="/privacy" className="underline">{t("privacy")}</Link>. {t("urgent")}</p>
      </fieldset>
      <div className="intake-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    </form>
  </>;
}
function Field({ label, id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return <label className="intake-field" htmlFor={id}><span>{label}{props.required && " *"}</span><input id={id} name={id} {...props} /></label>;
}
