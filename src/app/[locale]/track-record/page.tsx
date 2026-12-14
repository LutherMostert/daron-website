import { HempelComparison } from "@/components/HempelComparison";
import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { getProjects } from "./projects";
import { Link, getPathname } from "@/i18n/routing";
import { Container } from "@/components/Container";
import { getCampaign, rigPath, RigCampaign } from "@/components/RigCampaign";
import { PageHero } from "@/components/PageHero";
import { InlineRFQ } from "@/components/InlineRFQ";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";


function trackCopy(locale: string) {
  const content = {
    en: {
      title: "Marine and offshore projects in Namibia",
      intro: "Explore a two-year rig supply campaign, quayside operations in Walvis Bay and technical work in dry dock.",
      films: "On the quay in Walvis Bay",
      sapura: "After 13 months in cold stack, Sapura Berani returned to service in 11 days. The reactivation work included the galley, laundry and sanitation, with parts made on site.",
    },
    fr: {
      title: "Projets maritimes et offshore en Namibie",
      intro: "Découvrez deux ans de ravitaillement de plateformes, les opérations à quai à Walvis Bay et les interventions techniques en cale sèche.",
      films: "Sur le quai à Walvis Bay",
      sapura: "Après treize mois de désarmement, Sapura Berani a été remise en service en onze jours. Le chantier a porté sur la cuisine, la buanderie et les sanitaires, avec des pièces fabriquées sur place.",
    },
    pt: {
      title: "Projetos marítimos e offshore na Namíbia",
      intro: "Conheça dois anos de abastecimento de plataformas, as operações no cais de Walvis Bay e os trabalhos técnicos em doca seca.",
      films: "No cais de Walvis Bay",
      sapura: "Após treze meses de imobilização, a Sapura Berani foi reativada em onze dias. Os trabalhos abrangeram a cozinha, a lavandaria e as instalações sanitárias, com peças fabricadas no local.",
    },
  };
  return content[locale === "fr" || locale === "pt" ? locale : "en"];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = trackCopy(locale);
  return buildMetadata({
    locale,
    path: "/track-record",
    title: copy.title,
    description: copy.intro,
  });
}

const cases = [
  {
    key: "case1",
    image: "/images/site/drydock/case-study-orlichem-deck.jpg",
  },
  {
    key: "case2",
    image: "/images/site/drydock/case-study-hempel-bow.jpg",
  },
  {
    key: "case3",
    image: "/images/site/drydock/case-study-sl-africa.jpg",
  },
  {
    key: "case4",
    image: "/images/site/drydock/case-study-winch-refurbishment.jpg",
  },
] as const;

export default async function TrackRecordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("TrackRecord");
  const tDry = await getTranslations("DryDock");
  const copy = trackCopy(locale);

  const nav = await getTranslations("Nav");
  const projects = getProjects(locale);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: nav("home"), item: site.url + getPathname({ href: "/", locale }) },
      {
        "@type": "ListItem",
        position: 2,
        name: nav("trackRecord"),
        item: site.url + getPathname({ href: "/track-record", locale }),
      },
    ],
  };

  return (
    <div className="field-page">
      <PageHero
        eyebrow={t("heroEyebrow")}
        title={copy.title}
        intro={copy.intro}
        image={{ src: "/images/field/176.webp" }}
      >
        <Link className="field-back" href={rigPath}>{getCampaign(locale).link} →</Link>
      </PageHero>

      <RigCampaign locale={locale} />
      <section className="field-section">
        <div className="field-wrap">
          <h2>{copy.films}</h2>
          <div className="field-index">
            {projects.map((project) => (
              <Link key={project.slug} href={"/track-record/" + project.slug}>
                <div className="field-media">
                  <Image src={project.image} alt={project.alt} fill sizes="(max-width: 760px) 88vw, (max-width: 960px) 42vw, 29vw" />
                </div>
                <p className="field-kicker">{project.category}</p>
                <h3>{project.title}<span aria-hidden="true">→</span></h3>
                <p>{project.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured operation — Sapura Berani */}
      <section className="bg-[var(--color-navy)] py-20 sm:py-24">
        <Container className="max-w-3xl">
          <div data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
              {t("sapuraEyebrow")}
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-poppins)] text-2xl font-bold leading-tight text-white sm:text-3xl md:text-4xl">
              {t("sapuraTitle")}
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85">
              {copy.sapura}
            </p>
            <Link
              href="/insights/reviving-sapura-berani"
              className="mt-6 inline-flex min-h-11 items-center font-semibold text-[var(--color-accent)] hover:underline"
            >
              {t("sapuraCta")} &rarr;
            </Link>
          </div>
        </Container>
      </section>

      {/* Dry-dock & technical case studies */}
      <section className="bg-[var(--color-sand)] py-20 sm:py-24">
        <Container>
          <h2 className="font-[family-name:var(--font-poppins)] text-2xl font-bold leading-tight text-[var(--color-navy)] sm:text-3xl">
            {t("casesHeading")}
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {cases.map((c, idx) => (
              <li
                key={c.key}
                data-reveal
                style={{ "--reveal-delay": `${idx * 70}ms` } as React.CSSProperties}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                {c.key === "case2" ? <HempelComparison locale={locale} /> : (
<div className="relative aspect-[16/9] w-full bg-[var(--color-navy)]">
                  <Image
                    src={c.image}
                    alt={tDry(`${c.key}Alt`)}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
)}
                <div className="p-6">
                  <h3 className="font-[family-name:var(--font-poppins)] text-lg font-semibold text-[var(--color-navy)]">
                    {tDry(`${c.key}Title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-mute)]">
                    {tDry(`${c.key}Body`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href={rigPath}
            className="mt-10 inline-flex items-center font-semibold text-[var(--color-navy)] underline-offset-4 hover:underline"
          >
            {getCampaign(locale).link} &rarr;
          </Link>
        </Container>
      </section>

      <InlineRFQ variant="navy" />
      <JsonLd id="ld-trackrecord-breadcrumb" data={breadcrumb} />
    </div>
  );
}
