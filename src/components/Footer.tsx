import { WhatsAppLinks } from "@/components/WhatsAppLinks";
import { BrandLogo } from "./BrandLogo";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { contact, site } from "@/lib/site";
import { categorySlugs, getCategory } from "@/lib/category-pages";
import { Container } from "./Container";
import { CookieSettingsLink } from "./CookieSettingsLink";
import { getPortCallContent } from "@/lib/port-call-content";
import { getRigContent } from "@/lib/rig-content";

const navItems = [
  { href: "/" as const, key: "home" as const },
  { href: "/about" as const, key: "about" as const },
  { href: "/services" as const, key: "services" as const },
  { href: "/brands" as const, key: "brands" as const },
  { href: "/industries" as const, key: "industries" as const },
  { href: "/why-daron" as const, key: "whyDaron" as const },
  { href: "/track-record" as const, key: "trackRecord" as const },
  { href: "/ai" as const, key: "ai" as const },
  { href: "/insights" as const, key: "insights" as const },
  { href: "/faq" as const, key: "faq" as const },
  { href: "/contact" as const, key: "contact" as const },
];

export function Footer({
  showCookieSettings = false,
}: {
  showCookieSettings?: boolean;
}) {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Nav");
  const tGrowth = useTranslations("Growth");
  const locale = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/20 bg-[var(--color-navy-deep)] text-white">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo />
            <a href="https://daron-group.com/" target="_blank" rel="noopener noreferrer" className="mt-3 block text-xs text-white/75 hover:text-white">{tGrowth("affiliation")} ↗</a>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              {t("tagline", { founded: site.founded })}
            </p>
            <p className="mt-3 max-w-md text-xs italic leading-relaxed text-[var(--color-accent)]">
              {t("proofLine")}
            </p>
            <div className="flex flex-wrap gap-x-3"><WhatsAppLinks className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--color-cta)] px-5 py-2.5 text-sm font-semibold text-[var(--color-cta-ink)] transition-colors hover:bg-[var(--color-cta-deep)]" /></div>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {t("sitemap")}
            </h2>
            <ul className="mt-4 columns-2 gap-x-6 space-y-2 text-sm md:columns-1 xl:columns-2">
              {categorySlugs.map((slug) => (
                <li key={slug}><Link href={`/services/${slug}`} className="text-white/75 hover:text-white">{getCategory(slug, locale).navLabel}</Link></li>
              ))}
              <li><Link href="/solutions" className="text-white/75 hover:text-white">{tGrowth("solutions")}</Link></li>
              <li><Link href="/group-network" className="text-white/75 hover:text-white">{tGrowth("group")}</Link></li>
              <li><Link href="/procurement-resources" className="text-white/75 hover:text-white">{tGrowth("resources")}</Link></li>
              <li><Link href="/port-call-checklist" className="text-white/75 hover:text-white">{getPortCallContent(locale).navLabel}</Link></li>
              <li><Link href="/rig-mobilisation" className="text-white/75 hover:text-white">{getRigContent(locale).heroCta}</Link></li>
              {navItems.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {tNav(n.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {t("contactHeading")}
            </h2>
            <address className="mt-4 space-y-2 text-sm not-italic text-white/75">
              <p>
                {contact.address.line1}
                <br />
                {contact.address.line2}
                <br />
                {contact.address.city}, {contact.address.country}
              </p>
              <p>
                <a
                  href={contact.phone.href}
                  className="transition-colors hover:text-white"
                >
                  {contact.phone.display}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${contact.emails.operations}`}
                  className="transition-colors hover:text-white"
                >
                  {contact.emails.operations}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${contact.emails.technical}`}
                  className="transition-colors hover:text-white"
                >
                  {contact.emails.technical}
                </a>
              </p>
              <p className="flex flex-wrap gap-x-4 gap-y-1">
                <a
                  href={contact.socials.linkedin}
                  className="transition-colors hover:text-white"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("linkedin")} &rarr;
                </a>
                <a
                  href={contact.socials.facebook}
                  className="transition-colors hover:text-white"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("facebook")} &rarr;
                </a>
              </p>
            </address>
          </div>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/55 sm:flex-row">
          <p>
            {t("copyright", {
              startYear: site.founded,
              year,
              legalName: site.legalName,
            })}
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="transition-colors hover:text-white"
            >
              {t("privacyLink")}
            </Link>
            {showCookieSettings && (
              <>
                <span aria-hidden className="text-white/30">
                  ·
                </span>
                <CookieSettingsLink className="transition-colors hover:text-white" />
              </>
            )}
            <span aria-hidden className="text-white/30">
              ·
            </span>
            <p>{t("location")}</p>
          </div>
        </Container>
      </div>
    </footer>
  );
}
