import type { Metadata } from "next";
import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import PageContent from "@/components/PageContent";
import TierListBoard, { TIER_COLORS, type TierBoardPal } from "@/components/TierListBoard";
import { OG_IMAGE, SITE_NAME } from "@/components/site-links";
import { faqJsonLd, loadPageContent } from "@/lib/content";
import { LOCALE_INFO, fmt, getDictionary, localePath, type Locale } from "@/lib/i18n";
import { breadcrumbJsonLd, pageAlternates } from "@/lib/seo";
import { SUB_TIER_LISTS, subTierListPath } from "@/lib/sub-tier-lists";
import { TIER_LIST_TIERS, TIER_LIST_UPDATED, tierEntries, tierList, tierListElements } from "@/lib/tier-list";
import { INFO_PATHS } from "./InfoView";

const PATH = INFO_PATHS.tierList;

export function tierListMetadata(locale: Locale): Metadata {
  const { heading, description } = getDictionary(locale).pages.tierList;
  return {
    title: { absolute: heading },
    description,
    alternates: pageAlternates(PATH, locale),
    openGraph: {
      title: heading,
      description,
      url: localePath(locale, PATH),
      siteName: SITE_NAME,
      type: "website",
      locale: LOCALE_INFO[locale].intl.replace("-", "_"),
      images: [OG_IMAGE],
    },
  };
}

/** The tier list page: S to D rows with an element filter, why each S-tier Pal is there, every reason, then content/tier-list.md. */
export default function TierListView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const tl = t.tierList;
  const href = (path: string) => localePath(locale, path);
  const { title, heading, description } = t.pages.tierList;
  const content = loadPageContent("tier-list", locale);
  const crumbs = [
    { name: t.pal.home, path: href("/") },
    { name: title, path: href(PATH) },
  ];
  const board: TierBoardPal[] = tierList.map((e) => ({
    slug: e.pal.slug,
    name: e.pal.name,
    elements: e.pal.elements,
    tier: e.tier,
    reason: e.reason,
  }));
  const updated = new Intl.DateTimeFormat(LOCALE_INFO[locale].intl, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${TIER_LIST_UPDATED}T00:00:00Z`),
  );
  const toc = [
    { href: "#tiers", label: tl.legendTitle },
    { href: "#tier-list", label: title },
    { href: "#more-tier-lists", label: tl.moreTitle },
    { href: "#s-tier", label: tl.whyTitle },
    { href: "#reasons", label: tl.reasonsTitle },
    ...content.sections.map((s) => ({ href: `#${s.id}`, label: s.heading })),
    ...(content.faq.length > 0 ? [{ href: "#faq", label: t.home.navFaq }] : []),
  ];

  return (
    <article className="flex w-full flex-col gap-12 px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd(crumbs) }} />
      {content.faq.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(content.faq) }} />}

      <header className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <nav aria-label={t.pal.breadcrumb} className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={href("/")} className="hover:text-accent">
                {t.pal.home}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">
              {title}
            </li>
          </ol>
        </nav>
        <span className="w-fit rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
          {t.home.badge}
        </span>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{heading}</h1>
        <p className="max-w-3xl text-lg text-muted">{description}</p>
        <p className="text-sm text-muted">
          <time dateTime={TIER_LIST_UPDATED}>{fmt(tl.updated, { date: updated })}</time>
        </p>

        <nav aria-label={t.home.onThisPage} className="mt-4 max-w-3xl rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-accent">{t.home.onThisPage}</h2>
          <ol className="grid list-decimal gap-x-8 gap-y-1.5 pl-5 text-sm sm:grid-cols-2">
            {toc.map((item) => (
              <li key={item.href} className="marker:text-muted">
                <a href={item.href} className="hover:text-accent">
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <section id="tiers" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-black tracking-tight">{tl.legendTitle}</h2>
          <p className="max-w-3xl text-muted">{tl.legendText}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TIER_LIST_TIERS.map((tier) => (
            <li key={tier} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg font-black text-white"
                style={{ background: TIER_COLORS[tier] }}
              >
                {tier}
              </span>
              <p className="text-sm text-muted">{tl.tierText[tier]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="tier-list" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <h2 className="text-2xl font-black tracking-tight">{title}</h2>
        <TierListBoard pals={board} elements={tierListElements()} />
      </section>

      <section id="more-tier-lists" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-black tracking-tight">{tl.moreTitle}</h2>
          <p className="max-w-3xl text-muted">{tl.moreText}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(SUB_TIER_LISTS).map((list) => (
            <li key={list.slug}>
              {/* The sub lists are English only, so every language links to the English page */}
              <Link
                href={subTierListPath(list)}
                hrefLang={locale === "en" ? undefined : "en"}
                className="group flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent"
              >
                <span className="flex items-center justify-between gap-3 font-bold group-hover:text-accent">
                  {list.heading}
                  <ArrowIcon />
                </span>
                <span className="text-sm text-muted">{list.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="s-tier" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <h2 className="text-2xl font-black tracking-tight">{tl.whyTitle}</h2>
        {tl.reasonNote && <p className="text-sm text-muted">{tl.reasonNote}</p>}
        <ol className="grid gap-4 md:grid-cols-2">
          {tierEntries("S").map((e) => (
            <li key={e.pal.slug} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5">
              <h3 className="text-lg font-black">
                <Link href={href(`/pals/${e.pal.slug}/`)} className="hover:text-accent">
                  {e.pal.name}
                </Link>
              </h3>
              <p className="text-muted">{e.reason}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="reasons" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-6">
        <h2 className="text-2xl font-black tracking-tight">{tl.reasonsTitle}</h2>
        {TIER_LIST_TIERS.filter((tier) => tier !== "S").map((tier) => (
          <div key={tier} className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 text-lg font-black">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-md text-sm text-white"
                style={{ background: TIER_COLORS[tier] }}
              >
                {tier}
              </span>
              {tl.tierText[tier]}
            </h3>
            <ul className="grid gap-x-8 gap-y-2 text-sm md:grid-cols-2">
              {tierEntries(tier).map((e) => (
                <li key={e.pal.slug}>
                  <Link href={href(`/pals/${e.pal.slug}/`)} className="font-bold hover:text-accent">
                    {e.pal.name}
                  </Link>
                  <span className="text-muted"> – {e.reason}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <PageContent content={content} faqTitle={[t.home.faqTitleA, t.home.faqTitleB]} />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-xl font-black tracking-tight">{t.bestCombos.ctaTitle}</h2>
        <p className="text-muted">{t.bestCombos.ctaText}</p>
        <div className="flex flex-wrap gap-4">
          {(
            [
              ["/", t.nav.calculator],
              ["/breeding-combos/", t.nav.combos],
              ["/breeding-path/", t.nav.path],
              ["/pals/", t.nav.pals],
            ] as const
          ).map(([path, label]) => (
            <Link key={path} href={href(path)} className="group flex items-center gap-1.5 text-sm font-semibold text-accent">
              {label}
              <ArrowIcon />
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
