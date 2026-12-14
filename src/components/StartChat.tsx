"use client";

export function StartChat({label}:{label:string}) {
  return <button type="button" data-start-chat className="premium-button"
    onClick={()=>window.dispatchEvent(new Event("daron:open-chat"))}>{label} <span aria-hidden="true">→</span></button>;
}
