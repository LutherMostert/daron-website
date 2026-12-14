"use client";
import dynamic from "next/dynamic";
import {useTranslations} from "next-intl";
import {useEffect,useState} from "react";
const Conversation=dynamic(()=>import("./ChatWidget").then(m=>m.ChatWidget),{ssr:false});
export function ChatEntrance(){
  const [active,start]=useState(false), t=useTranslations("ChatWidget");
  useEffect(()=>{
    if(active)return;
    const load=()=>start(true);
    window.addEventListener("daron:open-chat",load);
    return ()=>window.removeEventListener("daron:open-chat",load);
  },[active]);
  if(active)return <Conversation initiallyOpen/>;
  return <button type="button" aria-label={t("openChat")} onClick={()=>start(true)}
    className="fixed bottom-8 right-8 z-40 hidden h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[var(--color-cta)] text-[var(--color-cta-ink)] shadow-lg hover:bg-[var(--color-cta-deep)] xl:flex">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-4A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9 10h7m-7 4h4"/></svg></button>
}
