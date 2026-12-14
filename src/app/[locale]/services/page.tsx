import { luderitz, luderitzPath } from "./luderitz";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InlineRFQ } from "@/components/InlineRFQ";
import { PageHero } from "@/components/PageHero";
import { QuoteLink } from "@/components/QuoteLink";
import { AddCatalogue } from "@/components/CatalogueEnquiry";
import { localizeBrand } from "@/components/brand-copy";
import { Link } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { brands, getPartnerByName } from "@/lib/site";
import { getCategory } from "@/lib/category-pages";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Services" });
  return buildMetadata({ locale, path: "/services", title: t("heroTitle"), description: t("heroIntro") });
}

const services = [
  ["marine", "/services/ship-chandlery"],
  ["offshore", "/industries/oil-and-gas"],
  ["provisions", "/services/vessel-provisions"],
  ["coatings", "/services/coatings"],
  ["logistics", "/services/warehousing-logistics"],
] as const;

// These IDs are linked from existing pages and previously published material.
const scopes = [
  ["chandlery", 4, 3, "marine", "/services/ship-chandlery"],
  ["catering", 3, 3, "provisions", "/services/vessel-provisions"],
  ["warehousing", 3, 4, "logistics", "/services/warehousing-logistics"],
  ["safety", 4, 4, "brandsCta", "/brands"],
  ["dry-dock", 5, 5, "project2", "/services/dry-dock"],
] as const;

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Services");
  const home = await getTranslations("PremiumHome");
  const product = await getTranslations("Brands");

  return (
    <div className="field-page">
      <PageHero eyebrow={t("heroEyebrow")} title={t("heroTitle")} intro={t("heroIntro")} image={{ src: "/images/field/050.webp" }}>
        <QuoteLink className="field-quote">{home("quote")} →</QuoteLink>
      </PageHero>

      <section className="field-section">
        <div className="field-wrap field-split is-centred">
          <div>
            <h2>{t("whatWeProvide")}</h2>
            <div className="field-routes">
              {services.map(([key, href]) => (
                <Link href={href} key={key}>{home(key)} <span aria-hidden="true">→</span></Link>
              ))}
            </div>
            <Link className="field-link mt-3" href={luderitzPath}>{luderitz(locale).title} →</Link>
          </div>
          <div className="field-media"><Image src="/images/field/192.webp" fill alt={home("serviceAlt")} sizes="(max-width: 760px) 88vw, 42vw" /></div>
        </div>
      </section>

      <section className="field-section field-tint">
        <div className="field-wrap">
          <h2>{home("servicesEyebrow")}</h2>
          <div className="field-accordion">
            {scopes.map(([id, provideCount, whyCount, cta, href], index) => {
              const prefix = "p" + (index + 1);
              return (
                <details id={id} key={id}>
                  <summary>{t(prefix + "Eyebrow")}<span aria-hidden="true">+</span></summary>
                  <h3>{t(prefix + "Title")}</h3>
                  <p>{t(prefix + "Blurb")}</p>
                  <div className="field-split mt-8">
                    <div>
                      <h4>{t("whatWeProvide")}</h4>
                      <ul className="field-list">
                        {Array.from({ length: provideCount }, (_, i) => <li key={i}>{t(prefix + "Provide" + (i + 1))}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4>{t("whyChooseUs")}</h4>
                      <ul className="field-list">
                        {Array.from({ length: whyCount }, (_, i) => <li key={i}>{t(prefix + "Why" + (i + 1))}</li>)}
                      </ul>
                    </div>
                  </div>
                  <Link className="field-link mt-6" href={href}>{id === "dry-dock" ? t("p5Cta") : home(cta)} →</Link>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      <section className="field-section">
        <div className="field-wrap">
          <p className="field-kicker">{t("partnersEyebrow")}</p>
          <h2>{t("partnersHeading")}</h2>
          <div className="field-links">
            {(["marine-paint", "industrial-cleaning-chemicals"] as const).map((slug) => (
              <Link className="field-link" key={slug} href={"/services/" + slug}>{getCategory(slug, locale).navLabel} →</Link>
            ))}
            <Link className="field-link" href="/brands">{product("exploreAll")} →</Link>
          </div>
          <div className="field-accordion">
            {brands.map((base) => {
              const brand = localizeBrand(base, locale);
              const partner = getPartnerByName(brand.partnerName);
              return (
                <details key={brand.slug}>
                  <summary>{brand.name}<span aria-hidden="true">+</span></summary>
                  <Link className="field-link" href={"/brands/" + brand.slug}>{brand.tagline} →</Link>
                  {partner && partner.catalogues.length > 0 && (
                    <>
                      <h3 className="mt-6">{t("productCatalogues")} {t("available", { count: partner.catalogues.length })}</h3>
                      <ul className="field-catalogues mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                        {partner.catalogues.map((doc) => (
                          <li key={doc.file}>
                            <a href={doc.file} target="_blank" rel="noopener noreferrer">{doc.title} · PDF {doc.sizeMB} MB ↗</a>
                            <AddCatalogue file={doc.file} />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </details>
              );
            })}
          </div>
        </div>
      </section>
      <InlineRFQ variant="navy" />
    </div>
  );
}
