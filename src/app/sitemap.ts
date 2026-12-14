import type { MetadataRoute } from "next";
import { posts } from "@/lib/posts";
import { site } from "@/lib/site";
import { getPathname, routing } from "@/i18n/routing";

type ChangeFreq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

function absUrl(path: string, locale: string): string {
  return `${site.url}${getPathname({ href: path, locale })}`;
}

/** One sitemap entry per route, with xhtml:link hreflang alternates for en/pt/fr. */
function entry(
  path: string,
  locale: string,
  priority: number,
  changeFrequency: ChangeFreq,
  lastModified: Date,
): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = absUrl(path, l);
  languages["x-default"] = absUrl(path, routing.defaultLocale);

  return {
    url: absUrl(path, locale),
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: Array<{ path: string; priority: number; cf: ChangeFreq }> = [
    { path: "/", priority: 1.0, cf: "weekly" },
    { path: "/about", priority: 0.8, cf: "monthly" },
    { path: "/services", priority: 0.9, cf: "monthly" },
    { path: "/group-network", priority: 0.8, cf: "monthly" },
    { path: "/solutions", priority: 0.8, cf: "monthly" },
    { path: "/solutions/vessel-reactivation", priority: 0.8, cf: "monthly" },
    { path: "/solutions/planned-maintenance", priority: 0.8, cf: "monthly" },
    { path: "/solutions/remote-site-supply", priority: 0.8, cf: "monthly" },
    { path: "/procurement-resources", priority: 0.7, cf: "monthly" },
    { path: "/port-call-checklist", priority: 0.7, cf: "monthly" },
    { path: "/rig-mobilisation", priority: 0.7, cf: "monthly" },
    { path: "/services/ship-chandlery", priority: 0.9, cf: "monthly" },
    { path: "/services/vessel-provisions", priority: 0.9, cf: "monthly" },
    { path: "/services/marine-paint", priority: 0.9, cf: "monthly" },
    { path: "/services/industrial-cleaning-chemicals", priority: 0.9, cf: "monthly" },
    { path: "/services/dry-dock", priority: 0.7, cf: "monthly" },
    { path: "/services/coatings", priority: 0.8, cf: "monthly" },
    { path: "/industries", priority: 0.8, cf: "monthly" },
    { path: "/industries/oil-and-gas", priority: 0.8, cf: "monthly" },
    { path: "/brands", priority: 0.7, cf: "monthly" },
    { path: "/brands/katradis", priority: 0.7, cf: "monthly" },
    { path: "/brands/hempel", priority: 0.7, cf: "monthly" },
    { path: "/brands/orlichem", priority: 0.7, cf: "monthly" },
    { path: "/brands/honeywell", priority: 0.7, cf: "monthly" },
    { path: "/brands/blackline-safety", priority: 0.7, cf: "monthly" },
    { path: "/brands/hammelmann", priority: 0.7, cf: "monthly" },
    { path: "/brands/industrial-scientific", priority: 0.7, cf: "monthly" },
    { path: "/why-daron", priority: 0.8, cf: "monthly" },
    { path: "/track-record/rig-supply-namibia", priority: 0.9, cf: "monthly" },
    { path: "/services/ship-supply-luderitz", priority: 0.8, cf: "monthly" },
    { path: "/track-record/seven-borealis", priority: 0.8, cf: "monthly" },
    { path: "/track-record/warehouse-to-quay", priority: 0.8, cf: "monthly" },
    { path: "/track-record/alongside-walvis-bay", priority: 0.8, cf: "monthly" },
    { path: "/services/warehousing-logistics", priority: 0.8, cf: "monthly" },
    { path: "/track-record", priority: 0.8, cf: "monthly" },
    { path: "/ai", priority: 0.7, cf: "monthly" },
    { path: "/faq", priority: 0.6, cf: "monthly" },
    { path: "/insights", priority: 0.8, cf: "weekly" },
    { path: "/contact", priority: 0.8, cf: "monthly" },
    { path: "/privacy", priority: 0.3, cf: "yearly" },
  ];

  const staticEntries = staticRoutes.flatMap((route) =>
    routing.locales.map((locale) => entry(route.path, locale, route.priority, route.cf, now)),
  );
  const postEntries = posts.flatMap((post) =>
    routing.locales.map((locale) =>
      entry(`/insights/${post.slug}`, locale, 0.6, "yearly", new Date(post.date)),
    ),
  );

  return [...staticEntries, ...postEntries];
}
