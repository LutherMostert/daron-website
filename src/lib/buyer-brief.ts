"use client";

export type BriefKind = "port" | "chat";
export type BuyerBrief = {vessel:string; deliveryPoint:string; urgency:string; message:string};
const cache = new Map<BriefKind, {raw:string, data:BuyerBrief}>();
const key = (kind: BriefKind)=>"daron:private-draft:v1:"+kind;
const maxAge = 30 * 60 * 1000;

// Keep the brief in this tab and out of URL parameters, referrers and analytics.
export function saveBrief(kind:BriefKind, data:BuyerBrief) {
  try {
    window.sessionStorage.setItem(key(kind),JSON.stringify({data,until:Date.now()+maxAge}));
    return true;
  } catch {return false;}
}

export function clearBrief(kind:BriefKind) {
  cache.delete(kind);
  try { window.sessionStorage.removeItem(key(kind)); } catch { /* Storage unavailable. */ }
}
export function readBrief(kind:BriefKind):BuyerBrief|null {
  if (typeof window==="undefined" || (kind!=="port" && kind!=="chat")) return null;
  try {
    const raw=window.sessionStorage.getItem(key(kind));
    if(!raw) return null;
    const {data,until}=JSON.parse(raw);
    if(!Number.isFinite(until) || until<Date.now() || !data) {clearBrief(kind); return null;}
    const prev=cache.get(kind);
    if(prev?.raw===raw) return prev.data;
    const clean=(val:unknown,n:number)=>typeof val==="string"?val.trim().slice(0,n):"";
    const safe={vessel:clean(data.vessel,120),deliveryPoint:clean(data.deliveryPoint,140),urgency:clean(data.urgency,120),message:clean(data.message,4000)};
    cache.set(kind,{raw,data:safe});
    return safe;
  } catch { return null; }
}
