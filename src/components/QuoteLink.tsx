"use client";

import type { ComponentProps } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import { useCatalogueEnquiry } from "@/lib/enquiry-browser";
import { contact, site } from "@/lib/site";

type Props = Omit<ComponentProps<"a">, "href"> & { "data-email-only"?:string; context?: string; emailBody?: string };

const origins: Record<string,string> = {
  "rig-supply-namibia":"offshore", "ship-supply-luderitz":"chandlery",
  "oil-and-gas":"offshore", "rig-mobilisation":"offshore", "seven-borealis":"offshore",
  "warehouse-to-quay":"logistics", "alongside-walvis-bay":"chandlery", "port-call-checklist":"chandlery"
};
const sources = new Set(["katradis","vessel-reactivation","planned-maintenance","remote-site-supply","group-network","procurement-resources"]);
/** Keep the explicit email fallback. Normal RFQs go to the reviewed form with controlled context. */
export function QuoteLink({ context, emailBody, children, ...props }: Props) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("QuoteEmail");
  const brands = useTranslations("Brands");
  const chandlery = useTranslations("ShipChandlery");
  const items = useCatalogueEnquiry();
  if (props["data-email-only"] !== "true") {
    const slug = pathname.split("/").pop() || "";
    const parameters = new URLSearchParams();
    if (sources.has(slug)) parameters.set("from",slug);
    if (origins[slug]) parameters.set("category", origins[slug]);
    if (pathname.startsWith("/brands/") || (pathname.startsWith("/services/") && slug!=="ship-supply-luderitz")) parameters.set("items", slug);
    const query = parameters.size ? "?"+parameters.toString() : "";
    return <a {...props} href={(locale === "en" ? "" : "/"+locale)+"/contact"+query+"#rfq"} data-rfq-start>{children}</a>;
  }
  const isKatradis = pathname === "/brands/katradis" || context === "Katradis";
  const subject = [t("subject"), context || (isKatradis ? "Katradis" : ""), site.name]
    .filter(Boolean).join(" | ");
  const pageUrl = `${site.url}${locale === "en" ? "" : `/${locale}`}${pathname}`;
  const lines = [emailBody ?? (isKatradis ? brands("katradisWhatsapp") : t("body"))];
  if (!emailBody && !isKatradis && (pathname === "/" || pathname === "/services/ship-chandlery")) {
    lines.push(chandlery("quoteHint"));
  }
  if (context) lines.push(`${t("regarding")}: ${context}`);
  if (items.length) {
    lines.push(t("catalogues"));
    for (const item of items) {
      lines.push([
        `${item.brand} — ${item.title}`,
        `${site.url}${item.file}`,
        item.detail && `${t("details")}: ${item.detail}`,
        item.quantity && `${t("quantity")}: ${item.quantity}`,
      ].filter(Boolean).join("\r\n"));
    }
  }
  lines.push(`${t("source")}: ${pageUrl}`);
  const href = `mailto:${contact.emails.operations}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n\r\n"))}`;

  return <a {...props} href={href} title={t("openEmail", { email: contact.emails.operations })} data-quote-email>{children}</a>;
}
