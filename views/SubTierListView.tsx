import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import PageContent from "@/components/PageContent";
import TierListBoard, { TIER_COLORS, type TierBoardPal } from "@/components/TierListBoard";
import { OG_IMAGE, SITE_NAME } from "@/components/site-links";
import { faqJsonLd, parsePalContent } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { breadcrumbJsonLd } from "@/lib/seo";
import {
  SUB_TIER_LISTS,
  subTierEntries,
  subTierListContent,
  subTierListPath,
  subTierListUpdated,
  type SubTierListKey,
} from "@/lib/sub-tier-lists";
import { TIER_LIST_TIERS, elementsOf, tierEntries } from "@/lib/tier-list";
import { INFO_PATHS } from "./InfoView";

const t = getDictionary("en");
const MAIN_PATH = INFO_PATHS.tierList;

export function subTierListMetadata(key: SubTierListKey): Metadata {
  const list = SUB_TIER_LISTS[key];
  const url = subTierListPath(list);
  return {
    title: { absolute: list.title },
    description: list.description,
    // English only, so the page lists no translations
    alternates: { canonical: url, languages: { en: url, "x-default": url } },
    openGraph: {
      title: list.title,
      description: list.description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [OG_IMAGE],
    },
  };
}

/**
 * A sub tier list (English only): intro from content/tier-list-{slug}.md, the same tier board as the
 * main tier list with its own ranks, why each S-tier Pal is there, every reason, then the text and FAQ.
 */
export default function SubTierListView({ listKey }: { listKey: SubTierListKey }) {
  const list = SUB_TIER_LISTS[listKey];
  const tl = t.tierList;
  const entries = subTierEntries(listKey);
  const updatedIso = subTierListUpdated(listKey);
  const content = parsePalContent(readFileSync(path.join(process.cwd(), "content", `${subTierListContent(list)}.md`), "utf8"));
  const crumbs = [
    { name: t.pal.home, path: "/" },
    { name: t.pages.tierList.title, path: MAIN_PATH },
    { name: list.label, path: subTierListPath(list) },
  ];
  const board: TierBoardPal[] = entries.map((e) => ({
    slug: e.pal.slug,
    name: e.pal.name,
    elements: e.pal.elements,
    tier: e.tier,
    reason: e.reason,
  }));
  const updated = new Date(`${updatedIso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const toc = [
    { href: "#tiers", label: tl.legendTitle },
    { href: "#tier-list", label: `${list.label} tier list` },
    { href: "#s-tier", label: tl.whyTitle },
    { href: "#reasons", label: tl.reasonsTitle },
    ...content.sections.map((s) => ({ href: `#${s.id}`, label: s.heading })),
    ...(content.faq.length > 0 ? [{ href: "#faq", label: t.home.navFaq }] : []),
  ];
  const others = Object.values(SUB_TIER_LISTS).filter((l) => l.slug !== list.slug);

  return (
    <article className="flex w-full flex-col gap-12 px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd(crumbs) }} />
      {content.faq.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(content.faq) }} />}

      <header className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <nav aria-label={t.pal.breadcrumb} className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            {crumbs.map((crumb, i) => (
              <li key={crumb.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i < crumbs.length - 1 ? (
                  <Link href={crumb.path} className="hover:text-accent">
                    {crumb.name}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-foreground">
                    {crumb.name}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <span className="w-fit rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
          {t.home.badge}
        </span>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{list.heading}</h1>
        <p className="text-sm text-muted">
          <time dateTime={updatedIso}>{tl.updated.replace("{date}", updated)}</time>
        </p>
        {content.introHtml && <div className="rich-text max-w-3xl text-lg" dangerouslySetInnerHTML={{ __html: content.introHtml }} />}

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
        <h2 className="text-2xl font-black tracking-tight">{tl.legendTitle}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TIER_LIST_TIERS.map((tier) => (
            <li key={tier} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg font-black text-white"
                style={{ background: TIER_COLORS[tier] }}
              >
                {tier}
              </span>
              <p className="text-sm text-muted">{list.tierText[tier]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="tier-list" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <h2 className="text-2xl font-black tracking-tight">{list.label} tier list</h2>
        <TierListBoard pals={board} elements={elementsOf(entries)} />
      </section>

      <section id="s-tier" className="mx-auto flex w-full max-w-7xl scroll-mt-20 flex-col gap-4">
        <h2 className="text-2xl font-black tracking-tight">{tl.whyTitle}</h2>
        <ol className="grid gap-4 md:grid-cols-2">
          {tierEntries("S", entries).map((e) => (
            <li key={e.pal.slug} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5">
              <h3 className="text-lg font-black">
                <Link href={`/pals/${e.pal.slug}/`} className="hover:text-accent">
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
              {list.tierText[tier]}
            </h3>
            <ul className="grid gap-x-8 gap-y-2 text-sm md:grid-cols-2">
              {tierEntries(tier, entries).map((e) => (
                <li key={e.pal.slug}>
                  <Link href={`/pals/${e.pal.slug}/`} className="font-bold hover:text-accent">
                    {e.pal.name}
                  </Link>
                  <span className="text-muted"> – {e.reason}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <PageContent content={{ sections: content.sections, faq: [] }} faqTitle={[t.home.faqTitleA, t.home.faqTitleB]} />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-xl font-black tracking-tight">More Palworld tier lists</h2>
        <p className="text-muted">See the overall ranking, the other tier lists, or find the parents for the Pal you want.</p>
        <div className="flex flex-wrap gap-4">
          {[
            [MAIN_PATH, "Overall tier list"],
            ...others.map((l) => [subTierListPath(l), `${l.label} tier list`]),
            ["/", t.nav.calculator],
            ["/breeding-path/", t.nav.path],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="group flex items-center gap-1.5 text-sm font-semibold text-accent">
              {label}
              <ArrowIcon />
            </Link>
          ))}
        </div>
      </section>

      <PageContent content={{ sections: [], faq: content.faq }} faqTitle={[t.home.faqTitleA, t.home.faqTitleB]} />
    </article>
  );
}
