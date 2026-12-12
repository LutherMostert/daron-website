import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { InlineRFQ } from "@/components/InlineRFQ";
import { QuoteLink } from "@/components/QuoteLink";
import { Link, routing } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { getProjects } from "../projects";

type Props = { params: Promise<{ locale: string; project: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getProjects(locale).map(({ slug }) => ({ locale, project: slug })),
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, project } = await params;
  const story = getProjects(locale).find((item) => item.slug === project);
  if (!story) return {};
  return buildMetadata({
    locale,
    path: `/track-record/${project}`,
    title: `${story.title} · ${story.category}`,
    description: story.body,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale, project } = await params;
  setRequestLocale(locale);
  const projects = getProjects(locale);
  const story = projects.find((item) => item.slug === project);
  if (!story) notFound();
  const nav = await getTranslations("Nav");
  const home = await getTranslations("PremiumHome");
  return (
    <div className="field-page">
      <PageHero
        eyebrow={story.category}
        title={story.title}
        intro={story.body}
        back={{ href: "/track-record", label: nav("trackRecord") }}
        image={{ src: story.image, alt: story.alt, position: "50% 62%" }}
      />
      <section className="field-section">
        <div className="field-wrap field-split is-centred">
          <figure className="field-film">
            <video
              className={story.portrait ? "field-player portrait" : "field-player"}
              controls muted playsInline preload="none"
              poster={story.poster}
              src={story.film}
              aria-label={story.title}
              aria-describedby="film-description"
            />
            <figcaption id="film-description">{story.description}</figcaption>
          </figure>
          <div>
            <p className="field-kicker">{home(story.serviceKey)}</p>
            <h2>{story.cta}</h2>
            <p>{story.request}</p>
            <div className="field-links">
              <QuoteLink className="premium-button" context={home(story.serviceKey)}>{home("quote")} →</QuoteLink>
              <Link href={story.service} className="field-link">{home(story.serviceKey)} →</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="field-section field-tint">
        <div className="field-wrap field-split">
          <h2>{home("proofEyebrow")}</h2>
          <div className="field-routes">
            {projects.filter((item) => item.slug !== project).map((item) => (
              <Link key={item.slug} href={`/track-record/${item.slug}`}>{item.title} <span aria-hidden="true">→</span></Link>
            ))}
          </div>
        </div>
      </section>
      <InlineRFQ variant="navy" emailContext={home(story.serviceKey)} />
    </div>
  );
}
