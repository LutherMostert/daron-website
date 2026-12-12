import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { InlineRFQ } from "@/components/InlineRFQ";
import { QuoteLink } from "@/components/QuoteLink";
import { Link } from "@/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { getProjects } from "../../track-record/projects";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const home = await getTranslations({ locale, namespace: "PremiumHome" });
  return buildMetadata({
    locale, path: "/services/warehousing-logistics",
    title: home("logistics"), description: home("logisticsBody"),
  });
}

export default async function LogisticsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const home = await getTranslations("PremiumHome");
  const t = await getTranslations("Services");
  const story = getProjects(locale).find((project) => project.serviceKey === "logistics")!;
  return (
    <div className="field-page">
      <PageHero
        back={{ href: "/services", label: home("allServices") }}
        title={home("logistics")} eyebrow={home("location")}
        intro={home("logisticsBody")} image={{ src: "/images/field/176.webp", position: "50% 70%" }}
      >
        <QuoteLink className="field-quote" context={home("logistics")}>{home("quote")} →</QuoteLink>
      </PageHero>
      <section className="field-section">
        <div className="field-wrap field-split">
          <div>
            <h2>{t("whatWeProvide")}</h2>
            <ul className="field-list">
              {["p3Provide1", "p3Provide2", "p3Provide3", "p3Why4"].map((key) => <li key={key}>{t(key)}</li>)}
            </ul>
            <div className="field-links">
              <Link className="field-link" href="/services/ship-chandlery">{home("marine")} →</Link>
              <Link className="field-link" href="/industries/oil-and-gas">{home("offshore")} →</Link>
            </div>
          </div>
          <div>
            <video
              className="field-player" controls muted playsInline preload="none"
              poster={story.poster} src={story.film}
              aria-label={story.title} aria-describedby="fleet-description"
            />
            <Link className="field-link mt-4" href={"/track-record/" + story.slug}>{story.title} →</Link>
            <p id="fleet-description">{story.description}</p>
          </div>
        </div>
      </section>
      <InlineRFQ variant="navy" heading={story.cta} body={story.request} emailContext={home("logistics")} />
    </div>
  );
}
