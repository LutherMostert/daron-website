import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InlineRFQ } from "@/components/InlineRFQ";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { QuoteLink } from "@/components/QuoteLink";
import { getPathname, Link } from "@/i18n/routing";
import { getCategory } from "@/lib/category-pages";
import { getPortCallContent } from "@/lib/port-call-content";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { luderitz, luderitzPath } from "../luderitz";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const { title, description } = luderitz(locale);
  return buildMetadata({ locale, path: luderitzPath, title, description });
}

export default async function LuderitzPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const nav = await getTranslations("Nav");
  const home = await getTranslations("PremiumHome");
  const walvis = await getTranslations("ShipChandlery");
  const t = luderitz(locale);
  const url = (href: string) => site.url + getPathname({ href, locale });

  return (
    <div className="field-page">
      <PageHero
        back={{ href: "/services", label: nav("services") }}
        eyebrow={home("marine")}
        title={t.title}
        intro={t.description}
        image={{ src: "/images/field/017.webp" }}
      >
        <QuoteLink className="field-quote" context={t.title}>{home("quote")} →</QuoteLink>
      </PageHero>
      <section className="field-section">
        <div className="field-wrap field-split is-centred">
          <div>
            <h2>{t.supply}</h2>
            <p>{t.provisions}</p>
            <p className="mt-4">{t.bonded}</p>
            <div className="field-routes">
              <Link href="/services/vessel-provisions">{getCategory("vessel-provisions", locale).navLabel} <span aria-hidden="true">→</span></Link>
              <Link href="/services/ship-chandlery">{walvis("heroTitle")} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <figure className="field-film">
            <div className="field-media">
              <Image src="/images/field/108.webp" alt={t.alt} fill sizes="(max-width: 760px) 88vw, 42vw" />
            </div>
            <figcaption>{t.location}</figcaption>
          </figure>
        </div>
      </section>
      <section className="field-section field-tint">
        <div className="field-wrap field-split">
          <div>
            <h2>{t.heading}</h2>
            <p>{t.timing}</p>
            <Link className="field-link mt-5" href="/port-call-checklist">{getPortCallContent(locale).resourcesLink} →</Link>
          </div>
          <ol className="space-y-6">
            {t.steps.map(([title, detail], index) => (
              <li key={title} className="border-t border-[var(--color-line)] pt-5">
                <h3 className="text-xl"><span className="mr-4 text-[var(--color-accent-text)]" aria-hidden="true">0{index + 1}</span>{title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <InlineRFQ variant="navy" heading={t.cta} body={t.note} emailContext={t.title} />
      <JsonLd id="ld-luderitz-service" data={{
        "@context": "https://schema.org", "@type": "Service",
        name: t.title, description: t.description, serviceType: home("marine"), url: url(luderitzPath),
        provider: { "@type": "Organization", "@id": site.url + "/#organization", name: site.name, url: site.url },
        areaServed: { "@type": "City", name: "Lüderitz", containedInPlace: { "@type": "Country", name: "Namibia" } },
      }} />
      <JsonLd id="ld-luderitz-breadcrumb" data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: nav("home"), item: url("/") },
          { "@type": "ListItem", position: 2, name: nav("services"), item: url("/services") },
          { "@type": "ListItem", position: 3, name: t.title, item: url(luderitzPath) },
        ],
      }} />
    </div>
  );
}
