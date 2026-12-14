import { getTranslations, setRequestLocale } from "next-intl/server";
import { InlineRFQ } from "@/components/InlineRFQ";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { QuoteLink } from "@/components/QuoteLink";
import { RigCampaign } from "@/components/RigCampaign";
import { getPathname, Link } from "@/i18n/routing";
import { getRigContent } from "@/lib/rig-content";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

const path = "/industries/oil-and-gas";
const copy = {
  en: {
    title: "Offshore rig supply from Walvis Bay",
    intro: "Daron Namibia supplies provisions, technical stores and maintenance products for offshore operations. We coordinate warehousing and quayside handover in Walvis Bay.",
    heading: "What does the next sailing need?",
    brief: "Give us the rig name, shore base, supply vessel and latest loading time. Split the list by rig and identify anything that must make this sailing.",
    scopes: [
      "Specify crew numbers, menu requirements and delivery frequency for fresh, chilled, frozen and dry stores.",
      "Send manufacturer references, part numbers, quantities and any rules on equivalent spares.",
      "For marine chemicals and coatings, include product names, data sheets and the required pack sizes.",
      "Tell us where cargo will be received, what needs storage and who will accept it at the quay.",
    ],
  },
  fr: {
    title: "Ravitaillement offshore depuis Walvis Bay",
    intro: "Daron Namibia fournit vivres, matériel technique et produits d’entretien aux plateformes offshore. Nous coordonnons le stockage et la remise à quai à Walvis Bay.",
    heading: "Que faut-il embarquer au prochain départ ?",
    brief: "Indiquez le nom de la plateforme, la base à terre, le navire ravitailleur et l’heure limite de chargement. Détaillez les besoins par plateforme et signalez les articles prioritaires.",
    scopes: [
      "Pour les produits frais, réfrigérés, surgelés et secs, indiquez l’effectif, les besoins alimentaires et la fréquence de livraison.",
      "Précisez les marques, les références des pièces, les quantités et les conditions d’acceptation des équivalents.",
      "Pour les produits chimiques et les revêtements marins, joignez les noms des produits, les fiches techniques et les conditionnements souhaités.",
      "Indiquez le lieu de réception, les besoins de stockage et la personne qui prendra livraison à quai.",
    ],
  },
  pt: {
    title: "Abastecimento offshore a partir de Walvis Bay",
    intro: "A Daron Namibia fornece provisões, material técnico e produtos de manutenção a plataformas offshore. Coordenamos a armazenagem e a entrega no cais de Walvis Bay.",
    heading: "O que deve seguir na próxima saída?",
    brief: "Indique a plataforma, a base em terra, o navio de apoio e a hora limite de carregamento. Separe a lista por plataforma e assinale os artigos prioritários para esta saída.",
    scopes: [
      "Para os produtos frescos, refrigerados, congelados e secos, indique o número de pessoas, as necessidades alimentares e a frequência das entregas.",
      "Envie as marcas, referências das peças, quantidades e condições de aceitação de equivalentes.",
      "Para químicos e revestimentos marítimos, envie os nomes dos produtos, as fichas técnicas e o tamanho das embalagens.",
      "Indique o local de receção da carga, os requisitos de armazenagem e quem vai receber a mercadoria no cais.",
    ],
  },
};

const links = ["/services/vessel-provisions", "/services/ship-chandlery", "/services/coatings", "/services/warehousing-logistics"];
type Props = { params: Promise<{ locale: string }> };

function offshore(locale: string) {
  return copy[locale === "fr" || locale === "pt" ? locale : "en"];
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const { title, intro } = offshore(locale);
  return buildMetadata({ locale, path, title, description: intro });
}

export default async function OilAndGasPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const nav = await getTranslations("Nav");
  const home = await getTranslations("PremiumHome");
  const t = await getTranslations("OilGas");
  const c = offshore(locale);

  return (
    <div className="field-page">
      <PageHero
        eyebrow={t("heroEyebrow")}
        title={c.title}
        intro={c.intro}
        image={{ src: "/images/field/008.webp" }}
        back={{ href: "/services", label: nav("services") }}
      >
        <div className="flex flex-wrap items-center gap-5">
          <QuoteLink className="field-quote" context={t("heroEyebrow")}>{home("quote")} →</QuoteLink>
          <Link href="/rig-mobilisation" className="field-back">{getRigContent(locale).resourcesLink} →</Link>
        </div>
      </PageHero>
      <section className="field-section">
        <div className="field-wrap">
          <p className="field-kicker">{t("supplyEyebrow")}</p>
          <h2>{c.heading}</h2>
          <p className="max-w-3xl">{c.brief}</p>
          <ul className="field-products">
            {c.scopes.map((detail, index) => (
              <li key={links[index]}>
                <h3><Link className="field-link" href={links[index]}>{t("supply" + (index + 1) + "Title")} →</Link></h3>
                <p>{detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <RigCampaign locale={locale} />
      <InlineRFQ variant="navy" heading={t("rfqHeading")} body={home("ctaBody")} emailContext={c.title} />
      <JsonLd id="ld-offshore-supply" data={{
        "@context": "https://schema.org", "@type": "Service",
        name: c.title, description: c.intro, serviceType: home("offshore"),
        url: site.url + getPathname({ href: path, locale }),
        provider: { "@type": "Organization", "@id": site.url + "/#organization", name: site.name, url: site.url },
        areaServed: { "@type": "Country", name: "Namibia" },
      }} />
    </div>
  );
}
