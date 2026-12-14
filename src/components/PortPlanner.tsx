"use client";
import {useState} from "react";
import {useLocale} from "next-intl";
import {useRouter} from "@/i18n/routing";
import {saveBrief} from "@/lib/buyer-brief";
import {trackEvent} from "@/lib/analytics";
import "./buyer.css";

const labels={
  en:{
    title:"Plan your supply run",hint:"Choose the stores you need. Add the vessel and timing if known. You can attach a list on the next screen.",
    port:"Port",name:"Vessel or project",eta:"Expected arrival",choose:"What should we quote?",note:"Quantities, specifications or delivery instructions",
    sections:["Provisions","Deck & engine stores","Cabin & bonded stores","Coatings & chemicals","Offshore supply","Storage & transport"],
    go:"Review my request",download:"Save a copy",detail:"Your draft stays in this tab for up to 30 minutes. You decide when to send it.", error:"Your browser blocked draft storage. Save a copy, then attach it on the quotation page.",file:"Request a quotation",
    crew:"Crew size",days:"Days on board",meals:"person-days of provisions",brief:"Port call requirements",need:"Select a category or describe your requirements."
  },
  pt:{
    title:"Planeie o abastecimento",hint:"Indique os artigos, o navio e a data, se já os souber. Pode anexar a lista no passo seguinte.",
    port:"Porto",name:"Navio ou projeto",eta:"Chegada prevista",choose:"Para que artigos precisa de cotação?",note:"Quantidades, especificações ou instruções de entrega",
    sections:["Provisões","Convés e máquinas","Cabines e artigos sob controlo aduaneiro","Tintas e químicos","Abastecimento offshore","Armazenagem e transporte"],
    go:"Rever pedido",download:"Guardar cópia",detail:"O rascunho fica neste separador até 30 minutos. O envio depende de si.",error:"O navegador bloqueou o rascunho. Guarde uma cópia e anexe-a ao pedido.",file:"Pedir cotação",
    crew:"Tripulantes",days:"Dias a bordo",meals:"pessoas-dia de provisões",brief:"Necessidades da escala",need:"Selecione uma categoria ou descreva o pedido."
  },
  fr:{
    title:"Préparez votre avitaillement",hint:"Précisez les fournitures, le navire et la date si vous les connaissez. Vous pourrez joindre votre liste à l’étape suivante.",
    port:"Port",name:"Navire ou projet",eta:"Arrivée prévue",choose:"Que souhaitez-vous faire chiffrer ?",note:"Quantités, spécifications ou consignes de livraison",
    sections:["Vivres","Pont et machine","Cabines et articles sous douane","Peintures et produits chimiques","Approvisionnement offshore","Stockage et transport"],
    go:"Vérifier la demande",download:"Enregistrer une copie",detail:"Le brouillon reste dans cet onglet pendant 30 minutes au maximum. Vous décidez de l’envoi.",error:"Le navigateur bloque le brouillon. Enregistrez une copie et joignez-la à la demande.",file:"Demander un devis",
    crew:"Équipage",days:"Jours à bord",meals:"journées-personnes de vivres",brief:"Besoins pour l’escale",need:"Choisissez une catégorie ou décrivez vos besoins."
  }
};
const keys=["provisions","chandlery","chandlery","coatings","offshore","logistics"];
export function PortPlanner(){
  const locale=useLocale(),router=useRouter(),c=labels[locale as keyof typeof labels]||labels.en;
  const [selected,pick]=useState<number[]>([]),[crew,setCrew]=useState(""),[days,setDays]=useState("");
  const [alert,warn]=useState("");
  const count=Number(crew)*Number(days), food=selected.includes(0);
  function submit(evt:React.FormEvent<HTMLFormElement>){
    evt.preventDefault();
    const data=new FormData(evt.currentTarget);
    const val=(k:string)=>String(data.get(k)||"").trim();
    const vessel=val("vessel"),deliveryPoint=val("port"),urgency=val("eta");
    if(!selected.length&&!val("notes")){warn(c.need);return;}
    const message=[c.brief,selected.map(i=>c.sections[i]).join(" · "),food&&crew&&c.crew+" "+crew,food&&days&&c.days+" "+days,food&&count>0&&count+" "+c.meals,val("notes")].filter(Boolean).join("\n");
    const save=(evt.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="save";
    if(save){
      const text=["Daron Namibia",vessel,deliveryPoint,urgency,message].filter(Boolean).join("\r\n");
      const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
      a.download="Daron-port-call.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      trackEvent("Port_Plan_Download",{locale});return;
    }
    if(!saveBrief("port",{vessel,deliveryPoint,urgency,message})){warn(c.error);return;}
    trackEvent("Port_Plan_Review",{locale});
    router.push("/contact?brief=port&category="+(keys[selected[0]]||"chandlery")+"#rfq");
  }
  return <section id="planner" className="buyer-planner" aria-labelledby="plan-title">
    <div><h2 id="plan-title">{c.title}</h2><p>{c.hint}</p></div>
    <form onSubmit={submit} onChange={()=>warn("")}>
      <div className="plan-fields">
        <label>{c.port}<select name="port"><option>Walvis Bay</option><option>Lüderitz</option></select></label>
        <label>{c.name}<input name="vessel" maxLength={120}/></label>
        <label>{c.eta}<input name="eta" type="date"/></label>
      </div>
      <fieldset><legend>{c.choose}</legend><div className="plan-lines">{c.sections.map((s,i)=>
        <label key={s}><input type="checkbox" checked={selected.includes(i)} onChange={e=>pick(e.target.checked?[...selected,i]:selected.filter(id=>i!==id))}/>{s}</label>)}</div></fieldset>
      {food&&<div className="plan-fields"><label>{c.crew}<input type="number" min="1" max="9999" value={crew} onChange={e=>setCrew(e.target.value)}/></label>
        <label>{c.days}<input type="number" min="1" max="999" value={days} onChange={e=>setDays(e.target.value)}/></label>
        <output>{count>0&&Number.isSafeInteger(count)&&count<=9989001?count+" "+c.meals:""}</output></div>}
      <label>{c.note}<textarea name="notes" rows={3} maxLength={3000}/></label>
      <small>{c.detail}</small>
      {alert&&<div role="alert">{alert} {alert===c.error&&<button type="button" onClick={()=>router.push("/contact#rfq")}>{c.file} →</button>}</div>}
      <div className="plan-actions"><button type="submit" className="premium-button">{c.go} →</button><button type="submit" value="save">{c.download} ↓</button></div>
    </form>
  </section>
}
