import type { Dictionary } from "../lib/i18n/dictionaries/en";

export interface SiteLink {
  /** Locale-free path; prefix it with localePath() before linking */
  href: string;
  /** Key of the label in the dictionary's `nav` section */
  key: keyof Dictionary["nav"];
}

export const SITE_NAME = "PalBreedHub";

// Change this to the real domain before launch; it is used in structured data (schema) URLs
export const SITE_URL = "https://palbreedhub.com";

/** Brand images in public/brand/ (sources: palbreedhub-logo.svg, palbreedhub-og-1200x630.svg) */
export const LOGO_URL = "/brand/palbreedhub-logo-512.png";
export const OG_IMAGE = {
  url: "/brand/palbreedhub-og-1200x630.png",
  width: 1200,
  height: 630,
  alt: "PalBreedHub - Palworld 1.0 Breeding Calculator",
};

export const mainLinks: SiteLink[] = [
  { href: "/", key: "calculator" },
  { href: "/pals/", key: "pals" },
  { href: "/breeding-guide/", key: "guide" },
  { href: "/breeding-combos/", key: "combos" },
  { href: "/breeding-chart/", key: "chart" },
  { href: "/breeding-path/", key: "path" },
  { href: "/passive-skills/", key: "passives" },
  { href: "/tier-list/", key: "tierList" },
];

/**
 * Official social profiles: shown in the footer and listed as `sameAs` in the Organization schema.
 * Add new profiles here (and an icon in SocialIcon in components/SiteFooter.tsx).
 */
export const socialLinks = [{ network: "reddit", name: "Reddit", href: "https://www.reddit.com/user/Pal_Breed_Hub/" }] as const;

export const footerLinks: SiteLink[] = [
  { href: "/about/", key: "about" },
  { href: "/contact/", key: "contact" },
  { href: "/privacy-policy/", key: "privacy" },
  { href: "/disclaimer/", key: "disclaimer" },
  { href: "/terms/", key: "terms" },
];

// Google Analytics 4 measurement ID ("G-..."), from GA4 > Admin > Data streams.
// Leave empty to build the site without analytics.
export const GA_MEASUREMENT_ID = "G-0KRZ73R1Y4";

// Google AdSense publisher ID ("ca-pub-..."). Must match public/ads.txt.
// Leave empty to build the site without the AdSense script.
export const ADSENSE_CLIENT = "ca-pub-2001250876457717";
