import {setRequestLocale} from "next-intl/server";
import {buildMetadata} from "@/lib/seo";
import {Link} from "@/i18n/routing";
import {Container} from "@/components/Container";
import {PageHero} from "@/components/PageHero";
import {QuoteLink} from "@/components/QuoteLink";
import {StartChat} from "@/components/StartChat";
import "@/components/buyer.css";

const copy={
  en:{
    title:"Prepare a request with Don", eyebrow:"Daron Namibia  /  AI assistant",
    intro:"Describe what you need in your own words. Don can help organise a list and flag missing details. You review the request and attach your documents before you send it.",
    action:"Ask Don", direct:"Upload a list", section:"What are you buying?",
    detail:"For provisions, start with crew numbers and days at sea. For parts, use the maker and model. For offshore supply, include the delivery point and deadline.",
    links:["Plan provisions for a port call","Check brands and product families","Prepare for an offshore mobilisation"],
    note:"Don cannot confirm price, stock, suitability or delivery. The Daron team reviews your request. Keep confidential documents out of chat."
  },
  fr:{
    title:"Préparez votre demande avec Don", eyebrow:"Daron Namibia  /  Assistant IA",
    intro:"Décrivez vos besoins. Don peut organiser votre liste et vous indiquer les précisions à apporter. Relisez votre demande et joignez vos documents avant de l’envoyer.",
    action:"Consulter Don",direct:"Joindre une liste",section:"Que recherchez-vous ?",
    detail:"Pour les vivres, indiquez l’effectif et la durée en mer. Pour les pièces, précisez la marque et le modèle. Pour l’offshore, indiquez le point de livraison et la date limite.",
    links:["Planifier les vivres en escale","Consulter les marques et les gammes","Préparer une mobilisation offshore"],
    note:"Seule l’équipe Daron peut confirmer le prix, la disponibilité, l’adéquation et les délais. Ne partagez aucun document confidentiel dans la conversation."
  },
  pt:{
    title:"Prepare o seu pedido com o Don",eyebrow:"Daron Namibia  /  Assistente de IA",
    intro:"Descreva o que procura. O Don pode organizar a lista e indicar dados em falta. Reveja o pedido e anexe os documentos antes de o enviar.",
    action:"Falar com o Don",direct:"Anexar uma lista",section:"O que pretende comprar?",
    detail:"Para provisões, indique a tripulação e os dias no mar. Para peças, inclua a marca e o modelo. Para fornecimentos offshore, indique o ponto de entrega e o prazo.",
    links:["Planear provisões para uma escala","Consultar marcas e gamas","Preparar uma mobilização offshore"],
    note:"Só a equipa da Daron pode confirmar preços, disponibilidade, adequação e prazos de entrega. Não partilhe documentos confidenciais na conversa."
  }
};
type Props={params:Promise<{locale:string}>};
const forLocale=(locale:string)=>copy[locale as keyof typeof copy]||copy.en;
export async function generateMetadata({params}:Props){
  const {locale}=await params,c=forLocale(locale);
  return buildMetadata({locale,path:"/ai",title:c.title,description:c.intro});
}
export default async function AiPage({params}:Props){
  const {locale}=await params,c=forLocale(locale);
  setRequestLocale(locale);
  const destinations=["/port-call-checklist#planner","/brands","/rig-mobilisation"];
  return <div className="field-page">
    <PageHero title={c.title} eyebrow={c.eyebrow} intro={c.intro} image={{src:"/images/field/044.webp"}}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <StartChat label={c.action}/>
        <QuoteLink className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">{c.direct}</QuoteLink>
      </div>
    </PageHero>
    <Container><section className="buyer-board mt-16">
      <div><h2>{c.section}</h2><p>{c.detail}</p></div>
      <div><nav aria-label={c.section}>{c.links.map((name,i)=><Link key={name} href={destinations[i]}>{name}<span aria-hidden="true">→</span></Link>)}</nav>
        <p className="text-sm">{c.note}</p></div>
    </section></Container>
  </div>;
}
