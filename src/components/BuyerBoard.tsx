import Image from "next/image";
import {Link} from "@/i18n/routing";
import {contact,site} from "@/lib/site";
import {PrintProfile} from "./PrintProfile";
import {Container} from "./Container";
import "./buyer.css";

const labels={
 en:{title:"Procurement centre",intro:"Build a port call list, check a product range or get the documents your vendor team needs.",
 links:["Plan a port call","Request a vendor registration pack","Browse technical catalogues","Prepare a rig mobilisation","Print a capability statement","Request certificates"],
 f:"Company profile",scope:"Marine and industrial supply from Walvis Bay, Namibia",history:"Founded in 2012 as Walvis Bay Ship Chandlers. Part of Daron Group.",ports:"Supply for Walvis Bay and Lüderitz. Confirm delivery arrangements with the operations team.",
 supply:"Supply capabilities",offer:"Ship provisions, deck and engine stores, cabin and bonded stores, coatings, cleaning chemicals, mooring ropes, gas detection and high-pressure pumps.",
 projects:"Offshore experience",work:"Daron supplied Deepsea Mira, Deepsea Bollsta and Deepsea Hercules during a two-year campaign in Namibia, including more than eight months of concurrent supply.",
 files:"Supplier documents",docs:"Request current registration, tax and applicable certification documents directly from operations. Include the required standard and territory. Technical data and safety data sheets depend on the exact product and revision.",
 print:"Print or save PDF"},
 fr:{title:"Espace achats",intro:"Préparez votre escale, consultez une gamme ou demandez les documents nécessaires au référencement fournisseur.",
 links:["Planifier une escale","Demander le dossier fournisseur","Consulter les catalogues techniques","Préparer une mobilisation offshore","Imprimer la fiche entreprise","Demander des certificats"],
 f:"Fiche entreprise",scope:"Fournitures maritimes et industrielles depuis Walvis Bay, Namibie",history:"Fondée en 2012 sous le nom de Walvis Bay Ship Chandlers. Membre de Daron Group.",ports:"Avitaillement à Walvis Bay et Lüderitz. Confirmez les modalités de livraison avec notre équipe.",
 supply:"Nos fournitures",offer:"Vivres, fournitures de pont et de machine, articles de cabine et sous douane, peintures, détergents, amarres, détection de gaz et pompes haute pression.",
 projects:"Expérience offshore",work:"Au cours d’une campagne de deux ans en Namibie, Daron a approvisionné Deepsea Mira, Deepsea Bollsta et Deepsea Hercules, dont plus de huit mois en simultané.",
 files:"Documents fournisseur",docs:"Demandez les documents d’immatriculation, justificatifs fiscaux et certificats applicables à notre équipe. Indiquez la norme et le territoire. Les fiches techniques et de sécurité dépendent de la référence et de la révision.",
 print:"Imprimer ou enregistrer en PDF"},
 pt:{title:"Centro de compras",intro:"Planeie a escala, consulte as gamas e peça os documentos necessários para o registo de fornecedor.",
 links:["Planear uma escala","Pedir o dossier de fornecedor","Consultar catálogos técnicos","Preparar uma mobilização offshore","Imprimir o perfil da empresa","Pedir certificados"],
 f:"Perfil da empresa",scope:"Abastecimento marítimo e industrial a partir de Walvis Bay, Namíbia",history:"Fundada em 2012 como Walvis Bay Ship Chandlers. Integra o Daron Group.",ports:"Abastecimento em Walvis Bay e Lüderitz. Confirme as condições de entrega com a equipa de operações.",
 supply:"Fornecimentos",offer:"Provisões, material de convés e máquinas, artigos de cabine e sob controlo aduaneiro, tintas, detergentes, cabos de amarração, deteção de gases e bombas de alta pressão.",
 projects:"Experiência offshore",work:"Durante uma campanha de dois anos na Namíbia, a Daron abasteceu a Deepsea Mira, a Deepsea Bollsta e a Deepsea Hercules, incluindo mais de oito meses em simultâneo.",
 files:"Documentos de fornecedor",docs:"Peça os documentos fiscais, de registo e os certificados aplicáveis à equipa de operações. Indique a norma e o território. As fichas técnicas e de segurança dependem do produto e da revisão.",
 print:"Imprimir ou guardar PDF"}
};
const paths=["/port-call-checklist#planner","#vendor-pack","/brands","/rig-mobilisation","#capabilities","/contact?from=procurement-resources&type=enquiry#rfq"];
export function BuyerBoard({locale}:{locale:string}){
 const c=labels[locale as keyof typeof labels]||labels.en;
 return <Container><section className="buyer-board">
   <div><h2>{c.title}</h2><p>{c.intro}</p></div>
   <nav aria-label={c.title}>{c.links.map((l,i)=>paths[i].startsWith("#")?<a key={l} href={paths[i]}>{l}<span aria-hidden="true">↓</span></a>:<Link prefetch={false} key={l} href={paths[i]}>{l}<span aria-hidden="true">→</span></Link>)}</nav>
 </section></Container>
}
export function Profile({locale}:{locale:string}){
 const c=labels[locale as keyof typeof labels]||labels.en;
 return <Container><section className="cap-sheet" id="capabilities">
    <Image className="cap-banner" src="/films/01-home.webp" alt="" unoptimized width={1600} height={900}/>
    <article><p className="premium-eyebrow">Daron Namibia &nbsp; / &nbsp; {c.f}</p>
    <h2>{c.scope}</h2><p>{site.legalName}</p><p>{c.history} {c.ports}</p>
    <h3>{c.supply}</h3><p>{c.offer}</p>
    <h3>{c.projects}</h3><p>{c.work}</p>
    <h3>{c.files}</h3><p>{c.docs}</p></article>
    <aside><p>{contact.address.line1}<br/>{contact.address.line2}<br/>Walvis Bay, Namibia</p>
    <a href={contact.phone.href}>{contact.phone.display}</a>
    <a href={"mailto:"+contact.emails.operations}>{contact.emails.operations}</a>
    <a href={"mailto:"+contact.emails.technical}>{contact.emails.technical}</a>
    <p>www.daron.com.na</p><PrintProfile label={c.print}/></aside>
 </section></Container>;
}
