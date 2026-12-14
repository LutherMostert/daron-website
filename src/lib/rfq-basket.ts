"use client";
import { useMemo, useSyncExternalStore } from "react";
import type { ModelLine } from "./product-index";

// Keep the catalogue out of the header's initial client chunk.
// Validate the actual models and quantities in product-index on import and intake.
const KEY = "daron:models:v1";
const CHANGE = "daron:model-change";
let memory: string | undefined;
function read() {
  if (memory !== undefined) return memory;
  try { return window.localStorage.getItem(KEY) || "[]"; }
  catch { return "[]"; }
}
function unpack(raw: string): ModelLine[] {
  if (raw.length > 24000) return [];
  try {
    const rows = JSON.parse(raw);
    if (!Array.isArray(rows) || rows.length > 25) return [];
    return rows.filter(item => item && typeof item.id === "string" &&
      typeof item.quantity === "string" && typeof item.unit === "string" && typeof item.note === "string");
  } catch { return []; }
}
function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === KEY || event.key === null) notify();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE, notify);
  };
}
export function useRfqBasket() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  return useMemo(() => unpack(raw), [raw]);
}
export function isTemporaryBasket() { return memory !== undefined; }
export function updateBasket(change: (rows: ModelLine[]) => ModelLine[]) {
  const next = change(unpack(read()));
  const raw = JSON.stringify(next);
  try {
    if (next.length) window.localStorage.setItem(KEY, raw);
    else window.localStorage.removeItem(KEY);
    memory = undefined;
  } catch {
    memory = raw;
  }
  window.dispatchEvent(new Event(CHANGE));
}
export function clearRfqBasket(expected?: ModelLine[]) {
  updateBasket(current => !expected || JSON.stringify(expected) === JSON.stringify(current) ? [] : current);
}
