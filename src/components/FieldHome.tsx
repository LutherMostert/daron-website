"use client";
import Image from "next/image";
import {useLocale,useTranslations} from "next-intl";
import {useEffect,useRef,useState} from "react";
import {Link} from "@/i18n/routing";
import {field,serviceLinks} from "@/lib/field";
import {getProjects} from "@/app/[locale]/track-record/projects";
import {Film,Icon,openPanel} from "./FieldTools";
import {QuoteLink} from "./QuoteLink";

export function Hero(){
  const c=field(useLocale()), t=useTranslations("PremiumHome");
  const film=useRef<HTMLVideoElement>(null),manual=useRef(false);
  const [portrait,setPortrait]=useState(false),[playing,setPlaying]=useState(false),[now,setNow]=useState(0);
  const src=portrait?"/films/02-mobile.mp4":"/films/01-home.mp4";
  const times=portrait?[0,3,5.2,6.7,9.1,15]:[0,3,5.2,7.6,10,15];
  const chapters=portrait?[c.shots[1],c.shots[2],c.shots[3],c.mobileLift,c.shots[4]]:c.shots;
  const active=times.slice(1).filter(p=>now>=p).length%5;
  useEffect(()=>{
    const el=film.current!;
    const mobile=matchMedia("(max-width:760px)"),reduce=matchMedia("(prefers-reduced-motion:reduce)");
    const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
    let visible=false,ready=false;
    function update(){
      if(!visible||manual.current||document.hidden||document.querySelector("dialog[open]")||reduce.matches||saveData){el.pause();return;}
      if(ready&&!mobile.matches)void el.play().catch(()=>{});
    }
    function size(){el.style.opacity="0";setPortrait(mobile.matches)}
    function pause(){el.pause()}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()},{threshold:.1});
    observer.observe(el);size();
    // Let the responsive poster and page content paint before fetching motion.
    const timer=window.setTimeout(()=>{ready=true;update()},850);
    mobile.addEventListener("change",size);reduce.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    window.addEventListener("daron:film-open",pause);window.addEventListener("daron:film-close",update);
    return ()=>{clearTimeout(timer);observer.disconnect();el.pause();
      mobile.removeEventListener("change",size);reduce.removeEventListener("change",update);
      document.removeEventListener("visibilitychange",update);
      window.removeEventListener("daron:film-open",pause);window.removeEventListener("daron:film-close",update);
    };
  },[src]);
  function toggle(){
    const el=film.current!;
    manual.current=!el.paused;
    if(el.paused)void el.play().catch(()=>{});else el.pause();
  }
  return <section className="hero" aria-labelledby="headline">
    <link rel="preload" as="image" href="/films/02-mobile.webp" media="(max-width:760px)" fetchPriority="high"/>
    <link rel="preload" as="image" href="/films/01-home.webp" media="(min-width:761px)" fetchPriority="high"/>
    <picture className="picture-layer"><source media="(max-width:760px)" srcSet="/films/02-mobile.webp"/>
      {/* Use a native fallback so React does not preload both orientations. */}
      <img src="/films/01-home.webp" alt="" width={1600} height={900} loading="eager" decoding="sync" fetchPriority="high"/>
    </picture>
    <video ref={film} src={src} aria-hidden="true" muted loop playsInline preload="none" onTimeUpdate={e=>setNow(e.currentTarget.currentTime)}
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={e=>e.currentTarget.style.opacity="0"} onPlaying={e=>e.currentTarget.style.opacity="1"}/>
    <div className="shade"/>
    <div className="wrap headline">
      <div className="kicker">{t("location")}</div>
      <h1 id="headline">{c.title[0]}<br/><span>{c.title[1]}</span></h1>
      <p className="intro-body">{c.intro[0]}<br/> {c.intro[1]}</p>
      <div className="actions"><QuoteLink className="button">{c.quote}<Icon/></QuoteLink>
        <Film src={src} className="watch">{c.watch}</Film>
      </div>
    </div>
    <div className="wrap cinemabar"><div className="chapters"><div id="counter" aria-hidden="true">0{active+1}</div>
      <div id="ticks">{chapters.map((label,i)=><button key={i} aria-label={label} aria-current={i===active?"step":undefined}
        onClick={()=>{const el=film.current!;el.currentTime=times[i]+.04;manual.current=false;void el.play().catch(()=>{});}}>
        <i style={{transform:"scaleX("+Math.min(1,Math.max(0,(now-times[i])/(times[i+1]-times[i])))+")"}}/>
      </button>)}</div>
      <div id="caption">{chapters[active]}</div>
    </div><button id="toggle" className="circ" onClick={toggle} aria-label={playing?c.pause:c.play}><Icon name={playing?"pause":"play"}/></button></div>
  </section>
}
export function OperationGallery(){
  const locale=useLocale(),c=field(locale),stories=getProjects(locale);
  const [i,select]=useState(0);
  const s=stories[i];
  return <section className="wrap pad" aria-label={c.featured}>
    <div className="project">
      <div className="projMedia">
        <Image fetchPriority="low" src={s.image} alt={s.alt} width={1480} height={1110} sizes="(max-width:760px) 89vw, 48vw"/>
        <Film src={s.film} className="filmLink">{c.watch}</Film>
      </div>
      <div className="copy"><div className="kicker">{c.featured}</div>
        <div aria-live="polite"><h2>{s.title}</h2><p className="kind">{s.category}</p><p>{s.body}</p></div>
        <Link href={"/track-record/"+s.slug} className="link">{c.details}<Icon/></Link>
        <div className="scroller"><button className="circ" aria-label={c.back} onClick={()=>select((i+stories.length-1)%stories.length)}><Icon className="back"/></button>
          <button className="circ" aria-label={c.next} onClick={()=>select((i+1)%stories.length)}><Icon/></button>
          <span>0{i+1} / 0{stories.length}</span>
        </div>
      </div>
    </div>
  </section>;
}
export function ServiceSelector(){
  const c=field(useLocale()),t=useTranslations("PremiumHome");
  const [active,setActive]=useState(0),[last,remember]=useState(0);
  const shot=serviceLinks[last];
  const figure=useRef<HTMLElement>(null);
  const [nearby,reveal]=useState(false);
  useEffect(()=>{
    // On a phone this photograph sits several screens below the opening.
    // Start it one scroll ahead without competing with the first image.
    if(typeof IntersectionObserver==="undefined"){
      const frame=requestAnimationFrame(()=>reveal(true));
      return ()=>cancelAnimationFrame(frame);
    }
    const io=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){reveal(true);io.disconnect();}
    },{rootMargin:"0px 0px 550px"});
    io.observe(figure.current!);
    return ()=>io.disconnect();
  },[]);
  const photo=<Image src={"/images/field/"+shot[2]+".webp"} alt="" fill fetchPriority="low" sizes="(max-width:760px) 89vw, 45vw"/>;
  return <section id="services" className="dark pad"><div className="wrap serviceGrid">
    <div><div className="kicker">{t("servicesEyebrow")}</div><h2>{c.services}</h2><div id="serviceRows">
      {serviceLinks.map(([key,url,,category],i)=><div className="svc" key={key}>
        <h3><button className="serviceToggle" aria-expanded={active===i} aria-controls={"desc-"+key} onClick={()=>{setActive(i===active?-1:i);remember(i)}}>{t(key)}<Icon name="plus"/></button></h3>
        <div id={"desc-"+key} hidden={i!==active}>
          <p>{t(key+"Body")}</p><div className="svc-links">
            <Link prefetch={false} href={url} className="link">{c.learn}<Icon/></Link>
            <Link href={"/contact?category="+category+"#rfq"} data-rfq-start>{c.enquire}</Link>
          </div>
        </div></div>)}
      </div><Link className="mt-6 inline-flex underline-offset-4" href="/services">{t("allServices")} →</Link>
    </div>
    <figure ref={figure} className="servicePhoto">{nearby?photo:<noscript>{photo}</noscript>}<figcaption>{t(shot[0])}</figcaption></figure>
  </div></section>;
}
export function WhatsAppChoice(){return <button className="watch" onClick={()=>openPanel("whatsapp")}><Icon name="chat"/>WhatsApp</button>}
