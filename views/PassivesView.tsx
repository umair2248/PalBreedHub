import type { Metadata } from "next";
import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import PageContent from "@/components/PageContent";
import PassiveSkillsTable, { TierBadge } from "@/components/PassiveSkillsTable";
import { OG_IMAGE, SITE_NAME } from "@/components/site-links";
import { faqJsonLd, loadPageContent } from "@/lib/content";
import { LOCALE_INFO, fmt, getDictionary, localePath, type Locale } from "@/lib/i18n";
import { PASSIVE_GUIDES, passiveGuidePath } from "@/lib/passive-guides";
import { TIERS, tierCounts, tierRanks } from "@/lib/passives";
import { breadcrumbJsonLd, pageAlternates } from "@/lib/seo";
import { INFO_PATHS } from "./InfoView";

const PATH = INFO_PATHS.passives;

export function passivesMetadata(locale: Locale): Metadata {
  const { heading, description } = getDictionary(locale).pages.passives;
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

/**
 * The passive skills page: heading, tier legend, the filterable table, then the guide text and FAQ
 * from content/passive-skills.md.
 */
export default function PassivesView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const p = t.passives;
  const href = (path: string) => localePath(locale, path);
  const { title, heading, description } = t.pages.passives;
  const content = loadPageContent("passive-skills", locale);
  const faqTitle: [string, string] = [t.home.faqTitleA, t.home.faqTitleB];
  const counts = tierCounts();
  const crumbs = [
    { name: t.pal.home, path: href("/") },
    { name: title, path: href(PATH) },
  ];
  const toc = [
    { href: "#tiers", label: p.legendTitle },
    { href: "#passive-list", label: title },
    { href: "#guides", label: p.guidesTitle },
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
          <h2 className="text-2xl font-black tracking-tight">{p.legendTitle}</h2>
          <p className="max-w-3xl text-muted">{p.legendText}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <li key={tier} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <TierBadge tier={tier} label={p.tiers[tier]} />
                <span className="text-xs font-semibold text-muted">
                  {fmt(p.tierCount, { rank: tierRanks(tier), count: counts[tier] })}
                </span>
              </div>
              <p className="text-sm text-muted">{p.tierText[tier]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="passive-list" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <h2 className="text-2xl font-black tracking-tight">{title}</h2>
        <PassiveSkillsTable />
      </section>

      <section id="guides" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-black tracking-tight">{p.guidesTitle}</h2>
          <p className="max-w-3xl text-muted">{p.guidesText}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {Object.values(PASSIVE_GUIDES).map((guide) => (
            <li key={guide.slug}>
              {/* The guides are English only, so every language links to the English page */}
              <Link
                href={passiveGuidePath(guide)}
                hrefLang={locale === "en" ? undefined : "en"}
                className="group flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent"
              >
                <span className="flex items-center justify-between gap-3 font-bold group-hover:text-accent">
                  {guide.heading}
                  <ArrowIcon />
                </span>
                <span className="text-sm text-muted">{guide.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <PageContent content={content} faqTitle={faqTitle} />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-xl font-black tracking-tight">{t.bestCombos.ctaTitle}</h2>
        <p className="text-muted">{t.bestCombos.ctaText}</p>
        <div className="flex flex-wrap gap-4">
          {(
            [
              ["/", t.nav.calculator],
              ["/breeding-guide/", t.nav.guide],
              ["/breeding-combos/", t.nav.combos],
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
