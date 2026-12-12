"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { trackEvent } from "@/lib/analytics";
import { contact } from "@/lib/site";
import {
  ACCEPTED_EXTENSIONS, CATEGORIES, MAX_FILES, MAX_FILE_BYTES, getRfqDefaults,
  itemCategory, itemName, products, parseContact,
} from "@/lib/rfq";
import { getReviewCopy } from "@/lib/rfq-copy";
import { CatalogueEnquiryList } from "./CatalogueEnquiry";
import { WhatsAppLinks } from "./WhatsAppLinks";
import { useCatalogueEnquiry, saveCatalogueEnquiry } from "@/lib/enquiry-browser";
import "./contact-form.css";

type Draft = { data: FormData; summary: string };
type Stage = "edit" | "review" | "sending" | "success" | "stored";

export function ContactForm() {
  const t = useTranslations("Growth");
  return <Suspense fallback={<p role="status">{t("loading")}</p>}><PrefilledForm /></Suspense>;
}

function PrefilledForm() {
  const defaults = getRfqDefaults(useSearchParams());
  useEffect(() => {
    if (window.location.hash === "#rfq") document.getElementById("rfq")?.focus({ preventScroll: true });
  }, []);
  return <ContactFormContent key={JSON.stringify(defaults)} defaults={defaults} />;
}

function ContactFormContent({ defaults }: { defaults: ReturnType<typeof getRfqDefaults> }) {
  const t = useTranslations("Intake");
  const g = useTranslations("Growth");
  const locale = useLocale();
  const copy = getReviewCopy(locale);
  const source = defaults.source;
  const catalogues = useCatalogueEnquiry();
  const [stage, setStage] = useState<Stage>("edit");
  const [requestType, setRequestType] = useState(defaults.requestType);
  const [preferred, setPreferred] = useState("Email");
  const [category, setCategory] = useState(defaults.category);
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
  const nameOf = (key: string) => Object.hasOwn(products, key)
    ? itemName(key, locale) : t(`category${itemCategory(key)}`);
  const requirementNeeded = !items.length && !files.length && !catalogues.some(item => item.detail.trim());
  const properties = {
    category: category || "none", requestType, locale,
    source: source || defaults.items[0] || "direct",
  };
  const focusResult = () => requestAnimationFrame(() => resultRef.current?.focus());
  function edit() {
    setStage("edit"); setDraft(undefined); setCopied(false);
    requestAnimationFrame(() => formRef.current?.focus());
  }
  function changeProduct(key: string) {
    const updated = items.includes(key) ? items.filter(item => item !== key) : [...items, key];
    setItems(updated);
    if (!category && updated.length) setCategory(CATEGORIES[itemCategory(updated[0])]);
  }
  function addFiles(selected: File[]) {
    const next = [...files, ...selected];
    if (fileRef.current) fileRef.current.value = "";
    if (next.length > MAX_FILES || next.reduce((sum, f) => sum + f.size, 0) > MAX_FILE_BYTES) {
      setError(copy.size); focusResult(); return;
    }
    if (next.some(file => !file.size || !ACCEPTED_EXTENSIONS.some(ext => file.name.toLowerCase().endsWith(ext)))) {
      setError(copy.file); focusResult(); return;
    }
    setError(""); setFiles(next);
    if (selected.length) trackEvent("Enquiry_File_Selected", { count: String(next.length) });
  }
  function review(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage !== "edit" || busy.current) return;
    const data = new FormData(event.currentTarget);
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
      setDraft(undefined);
      const accepted = response.ok && result.ok === true && result.notified === true;
      setStage(accepted ? "success" : "stored");
      if (accepted) {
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
    <a className="premium-button" href={`mailto:${contact.emails.operations}?subject=${encodeURIComponent(reference)}`}>{t("emailTeam")} →</a>
    <a href={contact.phone.href}>{t("call")} {contact.phone.display}</a>
    <WhatsAppLinks message={reference} />
    {stage === "success" && <button className="rfq-link" type="button" onClick={() => {
      submissionId.current = ""; started.current = false;
      setReference(""); setFiles([]); setItems([]); setCategory(""); setPreferred("Email"); edit();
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
        <CatalogueEnquiryList />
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
        {requestType === "quote" && <>
          <Field id="vessel" label={t("vessel")} maxLength={120} />
          <div className="rfq-pair">
            <Field id="deliveryPoint" label={t("delivery")} maxLength={140} />
            <Field id="urgency" label={t("date")} placeholder={t("dateHint")} maxLength={120} />
          </div>
        </>}
        <label className="intake-field"><span>{t("message")}{requirementNeeded && " *"}</span>
          <textarea name="message" rows={4} minLength={requirementNeeded ? 10 : undefined} maxLength={4000}
            required={requirementNeeded} placeholder={items.length ? copy.notes : t(requestType === "quote" ? "messageQuote" : "messageEnquiry")} />
        </label>
        <div className="intake-upload">
          <label><strong>{t("attach")}</strong>
            <small id="rfq-limit">PDF · Excel · Word · CSV · TXT · PNG · JPEG<br />{copy.size}</small>
            <input ref={fileRef} type="file" name="rfqFile" multiple accept={ACCEPTED_EXTENSIONS.join(",")}
              aria-label={t("attach")} aria-describedby="rfq-limit" onChange={event => addFiles(Array.from(event.target.files || []))} />
          </label>
          {files.map((file, index) => <div key={index} className="rfq-file">
            <span>{file.name} · {Math.ceil(file.size / 1024)} KB</span>
            <button type="button" className="rfq-link" onClick={() => { setFiles(files.filter((_, i) => i !== index)); setError(""); }}>{copy.remove}</button>
          </div>)}
        </div>
        <details className="intake-details"><summary>{g("multiTitle")} <span>{t("optional")}</span></summary>
          <label className="mt-4 intake-field"><span>{g("multiLabel")}</span>
            <textarea name="multiLocation" rows={3} maxLength={500} placeholder={g("multiHint")} />
          </label><p className="mt-2 text-xs leading-6 text-slate-600">{g("multiNote")}</p>
        </details>
        {!draft && <div ref={resultRef} tabIndex={-1}>{alert}</div>}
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
