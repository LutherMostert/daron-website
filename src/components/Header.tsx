"use client";
import Image from "next/image";
import {useEffect,useRef,useState} from "react";
import {useLocale,useTranslations} from "next-intl";
import {Link,usePathname,useRouter,routing,type Locale} from "@/i18n/routing";
import {field,serviceLinks} from "@/lib/field";
import dynamic from "next/dynamic";
import {useRfqBasket} from "@/lib/rfq-basket";
import {Icon,ContactOptions,openPanel} from "./FieldTools";
import {QuoteLink} from "./QuoteLink";

const Directory=dynamic(()=>import("./Directory").then(m=>m.Directory),{ssr:false});
const buyerLabels={en:"Buyers",pt:"Compras",fr:"Achats"};

export function Header(){
  const basket=useRfqBasket();
  const [loadTools,load]=useState(false);
  const locale=useLocale() as Locale,router=useRouter(),path=usePathname();
  const c=field(locale),nav=useTranslations("Nav"),t=useTranslations("PremiumHome"),lang=useTranslations("LanguageSwitcher");
  const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false),[quick,setQuick]=useState(false);
  const [mode,setMode]=useState("products");
  const menu=useRef<HTMLElement>(null),panel=useRef<HTMLDialogElement>(null);
  const home=path==="/";
  const close=()=>setOpen(false);
  const dismiss=()=>panel.current?.close();
  useEffect(()=>{
    function scroll(){
      setScrolled(window.scrollY>30);
      setQuick(!home||window.scrollY>window.innerHeight*.65);
    }
    function onClick(e:MouseEvent){if(e.target instanceof Node&&!menu.current?.contains(e.target))close()}
    function onKey(e:KeyboardEvent){if(e.key==="Escape"&&open){close();document.getElementById(window.innerWidth>960?"serviceMenu":"menu")?.focus()}}
    function show(e:Event){
      const which=(e as CustomEvent).detail;
      close();setMode(which);if(which==="products")load(true);
      panel.current?.showModal();
      if(panel.current)panel.current.scrollTop=0;
      window.dispatchEvent(new Event("daron:film-open"));
      requestAnimationFrame(()=>panel.current?.querySelector<HTMLElement>(which==="products"?"input[type=search]":".waList a")?.focus({preventScroll:true}));
    }
    scroll();
    window.addEventListener("scroll",scroll,{passive:true});
    window.addEventListener("daron:panel",show);
    document.addEventListener("click",onClick);
    document.addEventListener("keydown",onKey);
    return ()=>{
      window.removeEventListener("scroll",scroll);window.removeEventListener("daron:panel",show);
      document.removeEventListener("click",onClick);document.removeEventListener("keydown",onKey);
    };
  },[home,open]);
  const links=<><Link prefetch={false} href="/brands" onClick={close}>{c.products}</Link>
    <Link prefetch={false} href="/track-record" onClick={close}>{c.projects}</Link>
    <Link prefetch={false} href="/procurement-resources" onClick={close}>{buyerLabels[locale]}</Link>
    <Link prefetch={false} href="/about" onClick={close}>{nav("about")}</Link>
    <Link prefetch={false} href="/contact" onClick={close}>{nav("contact")}</Link></>;
  return <div className="dn">
    {!home&&<div className="headspace" aria-hidden="true"/>}
    <header id="mast" ref={menu} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close()}}
      className={[!home&&"solid",scrolled&&"scrolled",open&&"open"].filter(Boolean).join(" ")}>
      <div className="wrap navrow">
        <Link prefetch={false} href="/" className="logo" aria-label="Daron Namibia" onClick={close}><Image src="/images/field/logo.png" alt="Daron Namibia" width={90} height={81} priority unoptimized/></Link>
        <nav aria-label={c.menu}><button id="serviceMenu" aria-controls="flyout" aria-expanded={open} onClick={event=>{
          if(!open&&event.detail===0) requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>("#links a")?.focus());
          setOpen(!open);
        }}>{nav("services")}<Icon name="down"/></button>{links}</nav>
        <div className="headtools">
          <button className="icon productOpener" aria-label={c.search} onClick={()=>openPanel("products")}><Icon name="search"/></button>
          {basket.length>0&&<button type="button" className="nav-list" aria-label={c.select+" ("+basket.length+")"} onClick={()=>openPanel("products")}>
            <svg width="19" height="21" viewBox="0 0 20 22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 4H2v16h16V4h-4M6 9h8M6 13h8M6 17h5"/><rect x="6" y="1.5" width="8" height="4" rx="1"/></svg>
            {basket.length}
          </button>}
          <select className="lang" value={locale} aria-label={lang("label")} onChange={e=>{close();router.replace(path+window.location.search+window.location.hash,{locale:e.target.value as Locale,scroll:false})}}>
            {routing.locales.map(l=><option key={l} value={l} lang={l}>{l.toUpperCase()}</option>)}
          </select>
          <QuoteLink className="button outlineCta topQuote" onClick={close}>{c.quoteShort}<Icon className="diagonal"/></QuoteLink>
          <button className="icon" id="menu" onClick={event=>{
          if(!open&&event.detail===0) requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>("#links a")?.focus());
          setOpen(!open);
        }} aria-controls="flyout" aria-expanded={open} aria-label={open?c.close:c.menu}><Icon name={open?"close":"menu"}/></button>
        </div>
      </div>
      <div id="flyout" hidden={!open}><div className="wrap flybody">
        <div><div className="kicker">{nav("services")}</div><div id="links">
          {serviceLinks.map(([key,url])=><Link key={key} href={url} onClick={close}>{t(key)}<Icon/></Link>)}
          <Link href="/services" onClick={close}>{t("allServices")}<Icon/></Link>
        </div></div>
        <div className="mobileLinks">{links}<button onClick={()=>openPanel("products")}>{c.search}</button><button onClick={()=>openPanel("whatsapp")}>WhatsApp</button></div>
        <div className="flyImage">{open&&<Image src="/images/field/008.webp" fill alt="" sizes="45vw" unoptimized/>}<span>Walvis Bay &amp; Lüderitz</span></div>
      </div></div>
    </header>
    {quick&&<button className="whatsapp show" aria-label="WhatsApp" onClick={()=>openPanel("whatsapp")}><Icon name="chat"/></button>}
    <dialog id="panel" ref={panel} aria-labelledby="panelTitle" onClose={()=>window.dispatchEvent(new Event("daron:film-close"))} onClick={e=>{if(e.clientX<e.currentTarget.getBoundingClientRect().left)dismiss()}}>
      <div className="panelTop"><div className="kicker">Daron Namibia</div><button className="circ" onClick={dismiss} aria-label={c.close}><Icon name="close"/></button></div>
      <div className="panelBody"><h2 id="panelTitle">{mode==="products"?c.search:"WhatsApp"}</h2>
        <div hidden={mode!=="products"}>{loadTools&&<Directory close={dismiss}/>}</div>
        <div hidden={mode!=="whatsapp"}><ContactOptions/></div>
      </div>
    </dialog>
  </div>
}
