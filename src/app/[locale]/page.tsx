import type { Metadata } from "next";
import Image from "next/image";
import {getTranslations,setRequestLocale} from "next-intl/server";
import {Link} from "@/i18n/routing";
import {contact} from "@/lib/site";
import {buildMetadata} from "@/lib/seo";
import {getPortCallContent} from "@/lib/port-call-content";
import {getRigContent} from "@/lib/rig-content";
import {field} from "@/lib/field";
import {Hero,OperationGallery,ServiceSelector,WhatsAppChoice} from "@/components/FieldHome";
import {Icon,SearchButton} from "@/components/FieldTools";
import {QuoteLink} from "@/components/QuoteLink";

type Params={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Params):Promise<Metadata>{
  const {locale}=await params;
  const t=await getTranslations({locale,namespace:"Meta"});
  return buildMetadata({locale,path:"/",title:t("homeTitle"),description:t("homeDescription"),titleAbsolute:true});
}
const record = {
  en: ["Offshore track record","Rigs supplied at once","Months of concurrent supply","Years on the campaign","Established in Walvis Bay","See the project"],
  fr: ["Expérience offshore","Plateformes en simultané","Mois en simultané","Années de campagne","Création à Walvis Bay","Voir le projet"],
  pt: ["Experiência offshore","Plataformas em simultâneo","Meses em simultâneo","Anos de campanha","Fundação em Walvis Bay","Ver o projeto"]
} as const;
const featured=[["hempel","Hempel","278"],["orlichem","Orlichem","280"],["katradis","Katradis","279"],["hammelmann","Hammelmann","277"]];
export default async function HomePage({params}:Params){
  const {locale}=await params;
  setRequestLocale(locale);
  const c=field(locale),t=await getTranslations("PremiumHome"),g=await getTranslations("Growth");
  const proof=record[locale as keyof typeof record]??record.en;
  return <div className="dn">
    <Hero/>
    <section className="field-record" aria-label={proof[0]}>
      <div className="wrap">
        <dl>{["3","8+","2","2012"].map((metric,i)=><div key={metric}><dt>{proof[i+1]}</dt><dd>{metric}</dd></div>)}</dl>
        <Link className="record-link" href="/track-record/rig-supply-namibia" prefetch={false}>
          <span>{proof[0]}<strong>{proof[5]} <Icon/></strong></span>
        </Link>
      </div>
    </section>
    <div id="home-consent" className="wrap" />
    <OperationGallery/>
    <ServiceSelector/>
    <section className="wrap products pad" id="brands">
      <div className="productHead"><div><div className="kicker">{t("brandsEyebrow")}</div><h2>{c.find}</h2></div><SearchButton/></div>
      <div className="brands">
        {featured.map(([slug,name,photo],i)=><Link href={"/brands/"+slug} key={slug}>
          <Image src={"/images/field/"+photo+".webp"} alt={name} width={160} height={63} unoptimized/>
          <span>{c.brandLabels[i]}</span>
        </Link>)}
      </div>
      <Link href="/brands" className="link brand-directory">{c.all}<Icon/></Link>
      <div className="buyer-guides">
        <Link href="/port-call-checklist">{getPortCallContent(locale).navLabel}<Icon/></Link>
        <Link href="/rig-mobilisation">{getRigContent(locale).heroCta}<Icon/></Link>
        <Link href="/procurement-resources">{g("resources")}<Icon/></Link>
      </div>
    </section>
    <section id="about"><div className="wrap aboutGrid"><div><div className="kicker">{c.about}</div>
      <h2>{c.roots}</h2><p>{c.body}</p><p>{c.action}</p>
      <Link className="link" href="/about">{t("teamCta")}<Icon/></Link></div>
      <Image src="/images/field/044.webp" width={1280} height={853} sizes="(max-width:760px) 88vw, 46vw" alt={c.about}/>
    </div></section>
    <section id="contact" className="dark"><div className="wrap pad contactGrid">
      <div><div className="kicker">{c.contact}</div><h2>{c.send}</h2><p>{t("intro")}</p>
        <div className="actions"><QuoteLink className="button">{c.quote}<Icon/></QuoteLink><WhatsAppChoice/></div>
      </div>
      <div className="details">
        <div><h3>{c.operations}</h3><a href={"mailto:"+contact.emails.operations}>{contact.emails.operations}</a><a href={contact.phone.href}>{contact.phone.display}</a></div>
        <div><h3>{c.technical}</h3><a href={"mailto:"+contact.emails.technical}>{contact.emails.technical}</a></div>
        <div><h3>{c.office}</h3><address>{contact.address.line1}, {contact.address.line2}<br/>{contact.address.city}, {contact.address.country}</address></div>
      </div>
    </div></section>
  </div>;
}
