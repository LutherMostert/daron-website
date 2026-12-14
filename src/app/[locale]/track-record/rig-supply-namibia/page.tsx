import { getTranslations, setRequestLocale } from "next-intl/server";
import { InlineRFQ } from "@/components/InlineRFQ";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { CampaignStats, getCampaign, rigImage, rigNames, rigPath } from "@/components/RigCampaign";
import { getPathname, Link } from "@/i18n/routing";
import { getRigContent } from "@/lib/rig-content";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

// Current consolidation practice is described in the vessel-provisions FAQ in
// src/lib/category-pages.ts. It is separate from this campaign’s measured duration.
const copy = {
  en: {
    meta: "Offshore rig supply in Namibia · Three-rig case study",
    summary: "Daron Namibia supplied three offshore rigs over a two-year project. For more than eight months we supplied all three simultaneously.",
    picture: "Pictured here · Deepsea Mira",
    roster: "The rigs",
    scope: "More than a third of the campaign",
    overlap: "For over eight months of the two-year project, three rigs needed supply in parallel. For offshore provisions, our team consolidates the orders and prepares the cargo documents for the supply vessel.",
    question: "Planning a multi-rig campaign?",
    example: "Start with a supply list for each rig. If two rigs need the same part but only one needs it on the next sailing, mark the priority against the rig name.",
    steps: [
      ["Handover", "Give the shore base, supply vessel, loading window and receiving contact for each rig."],
      ["Provisions", "Include crew numbers, rotation dates, menu requirements and the interval between supply runs."],
      ["Technical stores", "List makes, part numbers and quantities. Mark the last acceptable delivery date for critical items."],
    ],
  },
  fr: {
    meta: "Ravitaillement offshore en Namibie · Trois plateformes",
    summary: "Daron Namibia a ravitaillé trois plateformes offshore au cours d’un projet de deux ans. Pendant plus de huit mois, nous avons approvisionné les trois simultanément.",
    picture: "Sur la photo · Deepsea Mira",
    roster: "Les plateformes",
    scope: "Plus d’un tiers de la campagne",
    overlap: "Pendant plus de huit mois sur les deux ans du projet, les trois plateformes ont dû être ravitaillées en parallèle. Pour les vivres destinés aux plateformes, notre équipe regroupe les commandes et prépare les documents de transport pour le navire ravitailleur.",
    question: "Vous préparez une campagne sur plusieurs plateformes ?",
    example: "Dressez une liste par plateforme. Si deux plateformes demandent la même pièce mais qu’une seule en a besoin au prochain départ, indiquez la priorité à côté de son nom.",
    steps: [
      ["Remise", "Pour chaque plateforme, indiquez la base à terre, le navire ravitailleur, le créneau de chargement et le contact à la réception."],
      ["Vivres", "Précisez l’effectif, les dates de relève, les besoins alimentaires et la fréquence des ravitaillements."],
      ["Matériel technique", "Indiquez les marques, références et quantités. Précisez la date limite de livraison des articles critiques."],
    ],
  },
  pt: {
    meta: "Abastecimento offshore na Namíbia · Três plataformas",
    summary: "A Daron Namibia abasteceu três plataformas offshore num projeto de dois anos. Durante mais de oito meses, abastecemos as três em simultâneo.",
    picture: "Na fotografia · Deepsea Mira",
    roster: "As plataformas",
    scope: "Mais de um terço da campanha",
    overlap: "Durante mais de oito meses dos dois anos do projeto, as três plataformas precisaram de abastecimento em simultâneo. Para as provisões offshore, a nossa equipa consolida as encomendas e prepara a documentação da carga para o navio de apoio.",
    question: "Vai abastecer várias plataformas?",
    example: "Comece com uma lista por plataforma. Se duas precisarem da mesma peça mas só uma a exigir na próxima saída, assinale a prioridade junto ao nome da plataforma.",
    steps: [
      ["Entrega", "Indique a base em terra, o navio de apoio, o horário de carregamento e o contacto de receção de cada plataforma."],
      ["Provisões", "Indique o número de pessoas a bordo, as datas de rotação, os requisitos alimentares e a frequência dos abastecimentos."],
      ["Material técnico", "Liste as marcas, referências e quantidades. Assinale a data limite de entrega dos artigos críticos."],
    ],
  },
};

type Props = { params: Promise<{ locale: string }> };

function localCopy(locale: string) {
  return copy[locale === "fr" || locale === "pt" ? locale : "en"];
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = localCopy(locale);
  return buildMetadata({ locale, path: rigPath, title: t.meta, description: t.summary, type: "article" });
}

export default async function RigSupplyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = localCopy(locale);
  const campaign = getCampaign(locale);
  const nav = await getTranslations("Nav");
  const home = await getTranslations("PremiumHome");
  const url = site.url + getPathname({ href: rigPath, locale });
  return (
    <div className="field-page">
      <PageHero
        back={{ href: "/track-record", label: nav("trackRecord") }}
        eyebrow={campaign.eyebrow}
        title={campaign.title}
        intro={t.summary}
        image={{ src: rigImage, alt: campaign.alt, position: "55% 52%" }}
      >
        <p>{t.picture}</p>
      </PageHero>
      <div className="field-dark"><div className="field-wrap"><CampaignStats locale={locale} /></div></div>
      <section className="field-section">
        <div className="field-wrap field-split">
          <div>
            <h2>{t.scope}</h2>
            <p>{t.overlap}</p>
            <Link className="field-link mt-5" href="/industries/oil-and-gas">{home("offshore")} →</Link>
          </div>
          <div>
            <p className="field-kicker">{t.roster}</p>
            <ul>
              {rigNames.map((rig) => (
                <li key={rig} className="border-t border-[var(--color-line)] py-4 font-[family-name:var(--font-poppins)] text-xl font-semibold sm:text-2xl">{rig}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="field-section field-tint">
        <div className="field-wrap field-split">
          <div>
            <h2>{t.question}</h2>
            <p>{t.example}</p>
            <Link className="field-link mt-5" href="/rig-mobilisation">{getRigContent(locale).resourcesLink} →</Link>
          </div>
          <ul className="space-y-6">
            {t.steps.map(([label, detail]) => (
              <li key={label} className="border-t border-[var(--color-line)] pt-5">
                <h3 className="text-xl">{label}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <InlineRFQ variant="navy" emailContext={campaign.eyebrow} body={home("ctaBody")} />
      <JsonLd id="ld-three-rig-case" data={{
        "@context": "https://schema.org", "@type": "Article", inLanguage: locale,
        url, headline: campaign.title, description: t.summary, image: site.url + rigImage,
        author: { "@type": "Organization", name: site.name, url: site.url },
        about: rigNames.map((name) => ({ "@type": "Thing", name })),
      }} />
    </div>
  );
}
