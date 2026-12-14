"use client";
import {useState} from "react";
import {useLocale} from "next-intl";
import {useRouter} from "@/i18n/routing";
import {saveBrief} from "@/lib/buyer-brief";
import {trackEvent} from "@/lib/analytics";

export function BriefHandoff({messages,vessel="",close}:{messages:{role:string;content:string}[];vessel?:string;close:()=>void}){
  const router=useRouter(),locale=useLocale(),[failed,setFailed]=useState(false);
  const content=messages.filter((m,i)=>m.role==="user"&&!(i===0&&m.content==="Hi Don.")).map(m=>m.content.trim()).filter(Boolean).join("\n");
  if(!content)return null;
  const copy=locale==="pt"?["Preparar cotação","Copia apenas as suas mensagens para revisão. Pode anexar documentos antes de enviar.","Copie os detalhes para o formulário."]:
    locale==="fr"?["Préparer un devis","Seuls vos messages seront copiés pour relecture. Joignez vos documents avant l’envoi.","Copiez vos indications dans le formulaire."]:
    ["Prepare a quotation request","Only your messages go into the draft. Review them and attach files before sending.","Copy your requirements into the form."];
  function open(){
    if(content.length>4000||!saveBrief("chat",{message:content,vessel,deliveryPoint:"",urgency:""})){setFailed(true);return;}
    trackEvent("Chat_To_Review",{locale});close();
    router.push("/contact?brief=chat#rfq");
  }
  return <div className="border-t border-slate-200 bg-white px-4 py-3 text-[var(--color-navy)]">
    <button type="button" onClick={open} className="cursor-pointer text-sm font-semibold underline underline-offset-4">{copy[0]} →</button>
    <p role="status" className="mt-1 text-xs">{failed?copy[2]:copy[1]}</p>
    {failed&&<><textarea aria-label={copy[0]} value={content} readOnly onFocus={e=>e.target.select()} className="w-full text-sm"/><button type="button" className="underline" onClick={()=>{close();router.push("/contact#rfq")}}>{copy[0]}</button></>}
  </div>;
}
