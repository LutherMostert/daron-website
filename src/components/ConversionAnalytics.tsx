"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export function ConversionAnalytics() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!target) return;
      const href = target.href;
      if (target.hasAttribute("data-rfq-start")) trackEvent("RFQ_Click");
      if (href.startsWith("tel:")) trackEvent("Phone_Click");
      else if (href.startsWith("mailto:")) {
        trackEvent("Email_Click");
        if (target.hasAttribute("data-quote-email") && !event.defaultPrevented) {
          // Reuse the reference if the buyer reopens this draft from the same link.
          const draft = new URL(href);
          const reference = target.dataset.quoteReference || `WEB-${crypto.randomUUID()}`;
          if (!draft.searchParams.get("subject")?.endsWith(`[${reference}]`)) {
            draft.searchParams.set("subject", `${draft.searchParams.get("subject") || ""} [${reference}]`);
            target.href = draft.toString().replace(/\+/g, "%20");
            target.dataset.quoteReference = reference;
          }
          trackEvent("Quote_Email_Click", { quote_reference: reference });
        }
      }
      else if (href.includes("wa.me/") || href.includes("whatsapp.com/")) trackEvent("WhatsApp_Click");
      else {
        const url = new URL(href);
        if (url.hostname === "daron-group.com") trackEvent("Group_Capability_Click", { destination: url.pathname });
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
