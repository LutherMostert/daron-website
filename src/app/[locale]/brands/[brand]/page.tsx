import { QuoteLink } from "@/components/QuoteLink";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/i18n/routing";
import { getPathname, routing } from "@/i18n/routing";
import { Container } from "@/components/Container";
import { InlineRFQ } from "@/components/InlineRFQ";
import { AddCatalogue } from "@/components/CatalogueEnquiry";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { brands, getBrand, getPartnerByName, site } from "@/lib/site";
import { getCategory } from "@/lib/category-pages";
import { localizeBrand } from "@/components/brand-copy";
import { PageHero } from "@/components/PageHero";

type Params = Promise<{ locale: string; brand: string }>;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    brands.map((b) => ({ locale, brand: b.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, brand } = await params;
  const baseBrand = getBrand(brand);
  if (!baseBrand) return {};
  const b = localizeBrand(baseBrand, locale);
  return buildMetadata({
    locale,
    path: `/brands/${b.slug}`,
    title: `${b.name} — ${b.tagline}`,
    description: b.intro[0],
  });
}

export default async function BrandPage({ params }: { params: Params }) {
  const { locale, brand } = await params;
  setRequestLocale(locale);
  const baseBrand = getBrand(brand);
  if (!baseBrand) notFound();
  const b = localizeBrand(baseBrand, locale);
  const partner = getPartnerByName(b.partnerName);
  const t = await getTranslations("Brands");

  const nav = await getTranslations("Nav");
  const home = await getTranslations("PremiumHome");
  const href = (path: string) => site.url + getPathname({ href: path, locale });
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: nav("home"), item: href("/") },
      { "@type": "ListItem", position: 2, name: nav("brands"), item: href("/brands") },
      {
        "@type": "ListItem",
        position: 3,
        name: b.name,
        item: href("/brands/" + b.slug),
      },
    ],
  };

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${b.name} — ${b.tagline}`,
    serviceType: b.serviceType ?? b.tagline,
    provider: {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: site.url,
    },
    brand: {
      "@type": "Brand",
      name: b.name,
      ...(b.manufacturerUrl ? { url: b.manufacturerUrl } : {}),
    },
    areaServed: { "@type": "Country", name: "Namibia" },
    description: b.intro[0],
  };

  return (
    <div className="field-page">
      <PageHero
        back={{ href: "/brands", label: t("backToBrands") }}
        eyebrow={b.tagline}
        title={b.name}
        intro={b.intro[0]}
        image={{ src: b.heroImage }}
      >
        <div className="flex flex-wrap items-center gap-5">
          <QuoteLink context={b.name} className="field-quote">
            {t("sendRfq")} <span aria-hidden="true">→</span>
          </QuoteLink>
          {partner && partner.catalogues.length > 0 && (
            <a className="field-back" href="#catalogues">{t("cataloguesHeading")} ↓</a>
          )}
        </div>
        {b.slug === "katradis" && <p className="mt-6 text-sm">{t("manufacturerImage")}</p>}
      </PageHero>

      {/* Intro + sectors */}
      <section className="bg-white py-20 sm:py-24">
        <Container className="grid gap-12 md:grid-cols-[1.6fr_1fr] md:items-start">
          <div className="space-y-5 text-base leading-relaxed text-[var(--color-mute)]">
            {partner?.logo && (
              <Image src={partner.logo} width={partner.logoWidth} height={partner.logoHeight} alt={b.name} className="field-logo" />
            )}
            {b.enquiryNote && <p>{b.enquiryNote}</p>}
            {b.intro.slice(1).map((para, i) => (
              <p key={i} data-reveal>
                {para}
              </p>
            ))}
            {b.categoryPage && <Link href={`/services/${b.categoryPage}`} className="field-link field-standalone">{getCategory(b.categoryPage, locale).title} &rarr;</Link>}
            {b.manufacturerUrl && <a href={b.manufacturerUrl} target="_blank" rel="noopener noreferrer" className="field-link field-standalone">{t("manufacturerLink")} &rarr;</a>}
          </div>
          <aside data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-text)]">
              {t("sectorsLabel")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {b.sectors.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-[var(--color-line)] bg-[var(--color-sand)] px-4 py-2 text-sm font-medium text-[var(--color-navy)]"
                >
                  {s}
                </li>
              ))}
            </ul>
            {b.productDetail && <figure className="mt-8">
              <Image src={b.productDetail.image} alt={b.productDetail.alt} width={b.productDetail.width} height={b.productDetail.height} sizes="(max-width: 767px) 90vw, 400px" className="w-full object-contain" />
              <figcaption className="mt-4 text-sm leading-relaxed text-[var(--color-mute)]"><strong className="block text-[var(--color-navy)]">{b.productDetail.title}</strong>{b.productDetail.body}</figcaption>
            </figure>}
          </aside>
        </Container>
      </section>

      {/* Ranges */}
      <section className="bg-[var(--color-sand)] py-20 sm:py-24">
        <Container>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold leading-tight text-[var(--color-navy)] sm:text-3xl">
            {t("rangesHeading")}
          </h2>
          <ul className="field-products">
            {b.ranges.map((r, idx) => (
              <li
                key={r.title}
                data-reveal
                style={
                  { "--reveal-delay": `${idx * 60}ms` } as React.CSSProperties
                }
              >
                <h3 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[var(--color-navy)]">
                  {r.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[var(--color-mute)]">
                  {r.body}
                </p>
              </li>
            ))}
          </ul>

          {b.keyProducts && b.keyProducts.length > 0 && (
            <div data-reveal className="mt-14">
              <h3 className="font-[family-name:var(--font-poppins)] text-sm font-semibold uppercase tracking-[0.15em] text-[var(--color-accent-text)]">
                {t("keyProductsHeading")}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {b.keyProducts.map((p) => (
                  <li
                    key={p}
                    className="rounded-full border border-[var(--color-line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-navy)]"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </section>

      {/* Catalogues */}
      {partner && partner.catalogues.length > 0 && (
        <section id="catalogues" className="bg-white py-20 sm:py-24">
          <Container>
            <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold leading-tight text-[var(--color-navy)] sm:text-3xl">
              {t("cataloguesHeading")}{" "}
              <span className="text-base font-normal tracking-normal text-[var(--color-mute)]">
                {t("available", { count: partner.catalogues.length })}
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-mute)]">
              {t("cataloguesNote")}
            </p>
            <ul className="field-catalogues mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {partner.catalogues.map((cat) => (
                <li key={cat.file}>
                  <a
                    href={cat.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm transition-colors hover:border-[var(--color-accent)]"
                  >
                    <span className="flex items-center gap-2 font-medium text-[var(--color-navy)]">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0 text-[var(--color-accent-text)]"
                        aria-hidden="true"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="12" y1="18" x2="12" y2="12" />
                        <polyline points="9 15 12 18 15 15" />
                      </svg>
                      {cat.title}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--color-mute)]">
                      PDF · {cat.sizeMB} MB
                    </span>
                  </a>
                  <AddCatalogue file={cat.file} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <InlineRFQ
        variant="navy"
        heading={t("rfqHeading", { brand: b.name })}
        body={home("ctaBody")}
        emailContext={b.name}
        whatsappText={b.slug === "katradis" ? t("katradisWhatsapp") : undefined}
      />

      <JsonLd id="ld-brand-breadcrumb" data={breadcrumb} />
      <JsonLd id="ld-brand-service" data={serviceLd} />
    </div>
  );
}
