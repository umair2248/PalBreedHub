import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site-links";
import { pals } from "@/lib/breeding";
import { LOCALES, LOCALE_INFO, localePath } from "@/lib/i18n";
import { EGG_GUIDE } from "@/lib/eggs";
import { MUTATION_GUIDE } from "@/lib/mutation";
import { PASSIVE_GUIDES, passiveGuidePath } from "@/lib/passive-guides";
import { SUB_TIER_LISTS, subTierListPath, subTierListUpdated, type SubTierListKey } from "@/lib/sub-tier-lists";
import { INFO_PATHS, hasInfoContent, type InfoPage } from "@/views/InfoView";

export const dynamic = "force-static";

/** Every page in every language, each listing its translations as hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pals/", ...pals.map((p) => `/pals/${p.slug}/`), ...infoPaths()];
  const lastModified = new Date();

  const translated = paths.flatMap((path) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [LOCALE_INFO[l].hreflang, `${SITE_URL}${localePath(l, path)}`]));
    return LOCALES.map((locale) => ({
      url: `${SITE_URL}${localePath(locale, path)}`,
      lastModified,
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path.startsWith("/pals/") ? 0.8 : 0.4,
      alternates: { languages },
    }));
  });

  // English-only guides
  const guides = Object.values(PASSIVE_GUIDES).map((guide) => ({
    url: `${SITE_URL}${passiveGuidePath(guide)}`,
    lastModified: new Date(guide.modified),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const tierLists = (Object.keys(SUB_TIER_LISTS) as SubTierListKey[]).map((key) => ({
    url: `${SITE_URL}${subTierListPath(SUB_TIER_LISTS[key])}`,
    lastModified: new Date(subTierListUpdated(key)),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const mutations = {
    url: `${SITE_URL}${MUTATION_GUIDE.path}`,
    lastModified: new Date(MUTATION_GUIDE.modified),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  };

  const eggs = {
    url: `${SITE_URL}${EGG_GUIDE.path}`,
    lastModified: new Date(EGG_GUIDE.modified),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  };

  return [...translated, ...guides, ...tierLists, mutations, eggs];
}

/** Info pages with real content; "Coming soon" placeholders are left out */
function infoPaths(): string[] {
  return (Object.keys(INFO_PATHS) as InfoPage[]).filter(hasInfoContent).map((page) => INFO_PATHS[page]);
}
