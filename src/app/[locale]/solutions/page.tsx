import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Container";
import { SolutionCards } from "@/components/SolutionCards";
import { GroupCapability } from "@/components/GroupCapability";
import { getGrowthContent } from "@/lib/growth-content";
import { buildMetadata } from "@/lib/seo";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) { const { locale } = await params; const c = getGrowthContent(locale); return buildMetadata({ locale, path: "/solutions", title: c.solutionsTitle, description: c.solutionsIntro }); }
export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params; setRequestLocale(locale); const c = getGrowthContent(locale);
  return (
    <div className="field-page growth-page">
      <PageHero eyebrow={c.solutionsEyebrow} title={c.solutionsTitle} intro={c.solutionsIntro} image={{ src: "/images/field/050.webp" }} />
      <section className="field-section">
        <Container><SolutionCards locale={locale} /></Container>
      </section>
      <GroupCapability locale={locale} />
    </div>
  );
}
