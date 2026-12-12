"use client";
import { useRef, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { field, products } from "@/lib/field";
import { trackEvent } from "@/lib/analytics";
import { WhatsAppLinks } from "./WhatsAppLinks";

const symbols = {
  arrow:<path d="M3 12h17m-7-7 7 7-7 7"/>,
  search:<><circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5 5"/></>,
  plus:<path d="M4 12h16m-8-8v16"/>, close:<path d="M5 5l14 14M19 5 5 19"/>,
  menu:<path d="M2 6h20M2 12h20M2 18h15"/>, down:<path d="m5 9 7 7 7-7"/>,
  play:<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>,
  pause:<path d="M8 5v14M16 5v14" strokeWidth="3.5"/>,
  chat:<><path d="M4.1 17.4a9.6 9.6 0 1 1 3 2.9L2 22z"/><path fill="currentColor" stroke="none" d="M8 6c-2.9 1.2-1 5.8 1.2 8 2.7 2.8 7.5 4.7 8.4 1.1l-3.2-2-1.4 1.5a9 9 0 0 1-4-4l1.4-1.5L9 6z"/></>
};
export function Icon({name="arrow",className}:{name?:keyof typeof symbols;className?:string}){
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className={className}>{symbols[name]}</svg>;
}
export function Film({src,children,className}:{src:string;children:ReactNode;className:string}){
  const dialog=useRef<HTMLDialogElement>(null);
  const video=useRef<HTMLVideoElement>(null);
  const c=field(useLocale());
  function show(){
    dialog.current?.showModal();
    window.dispatchEvent(new Event("daron:film-open"));
    if(video.current){
      video.current.src=src;
      void video.current.play().catch(()=>{});
    }
  }
  function stop(){
    const el=video.current;
    if(el){el.pause();el.removeAttribute("src");el.load();}
    window.dispatchEvent(new Event("daron:film-close"));
  }
  return <><button className={className} onClick={show}><span className="circ"><Icon name="play"/></span>{children}</button>
    <dialog ref={dialog} className="filmDialog" onClose={stop} aria-label={c.watch} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <button aria-label={c.close} className="circ" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
      <video ref={video} controls muted playsInline preload="none" aria-label={c.watch}/>
    </dialog></>;
}
const fold=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function Directory({close}:{close?:()=>void}){
  const c=field(useLocale());
  const [query,setQuery]=useState("");
  const [picked,setPicked]=useState<string[]>([]);
  const terms=fold(query).split(/\s+/);
  const results=products.map(([slug,brand,href,keywords],i)=>({slug,brand,href,keywords,title:c.categories[i]}))
    .filter(p=>terms.every(term=>fold([p.title,p.brand,p.keywords,p.slug].join(" ")).includes(term)));
  const target=picked.length?"/contact?items="+picked.join(",")+"#rfq":"/contact#rfq";
  return <div className="productSearch">
    <label>{c.filter}<span className="searchbox"><Icon name="search"/><input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></span></label>
    <div className="sr-only" role="status">{c.products} · {results.length}</div>
    <div className="matches">{!results.length&&<p>{c.empty}</p>}
      {results.map(({title,slug,brand,href})=>{
        const chosen=picked.includes(slug);
        return <div key={slug}>
          <Link href={href} onClick={close} prefetch={false}>{title}{brand&&<small>{brand}</small>}</Link>
          <button aria-pressed={chosen} aria-label={(chosen?c.remove:c.add)+" · "+title} onClick={()=>{
            setPicked(old=>chosen?old.filter(k=>k!==slug):[...old,slug]);
            if(!chosen)trackEvent("Category_Selected",{category:slug});
          }}>{chosen?c.remove:c.add+" +"}</button>
        </div>;
      })}
    </div>
    <Link data-rfq-start className="button navy selection" href={target} prefetch={false} onClick={close}>{picked.length?c.select+" ("+picked.length+")":c.quote}<Icon/></Link>
  </div>;
}
export function openPanel(which:"products"|"whatsapp"){
  window.dispatchEvent(new CustomEvent("daron:panel",{detail:which}));
}
export function ContactOptions(){return <div className="waList"><WhatsAppLinks showNumber/></div>;}
export function SearchButton(){const c=field(useLocale());return <button className="button navy" onClick={()=>openPanel("products")}><Icon name="search"/>{c.search}</button>}
