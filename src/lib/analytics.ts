"use client";

import { track } from "@vercel/analytics";
import { readConsent } from "./consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Sends each conversion event to Vercel Analytics and, when the GA4 tag is
// loaded (production only), to Google Analytics as well so RFQ, phone,
// WhatsApp and chat-lead events can be marked as key events in GA4.
// Props carry no personal data (category, source, file name, path only).
export function trackEvent(event: string, props?: Record<string, string>, reference?: string) {
  if (typeof window === "undefined") return;
  // Optional metrics must never turn an accepted request into a client error.
  try { track(event, props); } catch { /* Analytics disabled or blocked. */ }
  if (readConsent() === "granted") {
    // Preserve the existing GA4 reconciliation key without sending form input
    // to analytics. Vercel gets only the coarse conversion properties above.
    const params = reference && /^(?:RFQ|ENQ)-[0-9]{8}-[0-9A-F]{16}$/.test(reference)
      ? { ...props, quote_reference: reference }
      : props ?? {};
    try { window.gtag?.("event", event, params); } catch { /* Optional provider. */ }
  }
}
