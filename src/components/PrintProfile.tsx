"use client";
import {trackEvent} from "@/lib/analytics";
export function PrintProfile({label}:{label:string}){
 return <button type="button" className="premium-button" onClick={()=>{trackEvent("Capability_Print");window.print()}}>{label} ↓</button>;
}
