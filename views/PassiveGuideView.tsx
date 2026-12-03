import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ArrowIcon from "@/components/ArrowIcon";
import PageContent from "@/components/PageContent";
import { TierBadge } from "@/components/PassiveSkillsTable";
import { LOGO_URL, OG_IMAGE, SITE_NAME, SITE_URL } from "@/components/site-links";
import { getBestWorkers } from "@/lib/best-combos";
import { faqJsonLd, parsePalContent } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import {
  PASSIVE_GUIDES,
  passiveGuidePath,
  topTierPassives,
  workSpeed,
  workSpeedBoosts,
  workSpeedPenalties,
  type PassiveGuideKey,
} from "@/lib/passive-guides";
import type { Passive } from "@/lib/passives";
import { breadcrumbJsonLd } from "@/lib/seo";
import { ComboCard } from "./CombosView";

const t = getDictionary("en");
const PASSIVES_PATH = "/passive-skills/";
const BEST_CRAFTERS = 9;

export function passiveGuideMetadata(key: PassiveGuideKey): Metadata {
  const guide = PASSIVE_GUIDES[key];
  const url = passiveGuidePath(guide);
  return {
    title: { absolute: guide.title },
    description: guide.description,
    // English only, so the page lists no translations
    alternates: { canonical: url, languages: { en: url, "x-default": url } },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url,
      siteName: SITE_NAME,
      type: "article",
      locale: "en_US",
      publishedTime: guide.published,
      modifiedTime: guide.modified,
      images: [OG_IMAGE],
    },
  };
}

function articleJsonLd(key: PassiveGuideKey): string {
  const guide = PASSIVE_GUIDES[key];
  const url = `${SITE_URL}${passiveGuidePath(guide)}`;
  const publisher = { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}${LOGO_URL}` };
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.heading,
    description: guide.description,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    datePublished: guide.published,
    dateModified: guide.modified,
    inLanguage: "en",
    mainEntityOfPage: url,
    author: publisher,
    publisher,
    about: { "@type": "VideoGame", name: "Palworld" },
  };
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

function obtainText(p: Passive): ReactNode {
  const parts: ReactNode[] = p.obtain.filter((o) => o !== "natural").map((o) => <li key={o}>{t.passives.obtain[o]}</li>);
  if (p.naturalPals.length > 0) {
    parts.push(
      <li key="natural">
        {t.passives.obtain.natural}:{" "}
        {p.naturalPals.map((pal, i) => (
          <span key={pal.slug}>
            {i > 0 && ", "}
            <Link href={`/pals/${pal.slug}/`} className="font-medium text-accent hover:underline">
              {pal.name}
            </Link>
          </span>
        ))}
      </li>,
    );
  }
  return <ul className="flex flex-col gap-1">{parts}</ul>;
}

/** Server-rendered table of passives from data/passives.json; names link to the full list */
function GuidePassiveTable({ caption, rows, showWorkSpeed = false }: { caption: string; rows: Passive[]; showWorkSpeed?: boolean }) {
  const th = "px-4 py-3 font-bold";
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className={th}>
              {t.passives.colName}
            </th>
            <th scope="col" className={th}>
              {t.passives.tier}
            </th>
            {showWorkSpeed && (
              <th scope="col" className={th}>
                Work speed
              </th>
            )}
            <th scope="col" className={th}>
              {t.passives.colEffect}
            </th>
            <th scope="col" className={th}>
              {t.passives.colObtain}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((p) => {
            const speed = workSpeed(p);
            return (
              <tr key={p.id} className="align-top hover:bg-surface-hover">
                <th scope="row" className="px-4 py-3 font-bold">
                  <Link href={`${PASSIVES_PATH}#${p.slug}`} className="hover:text-accent">
                    {p.name}
                  </Link>
                </th>
                <td className="px-4 py-3">
                  <TierBadge tier={p.tier} label={t.passives.tiers[p.tier]} />
                </td>
                {showWorkSpeed && (
                  <td className="whitespace-nowrap px-4 py-3 font-bold" style={{ color: speed > 0 ? "var(--tier-gold)" : "var(--tier-negative)" }}>
                    {speed > 0 ? `+${speed}%` : `−${-speed}%`}
                  </td>
                )}
                <td className="px-4 py-3">{p.effect}</td>
                <td className="px-4 py-3 text-muted">{obtainText(p)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Block({ id, title, text, children }: { id: string; title: string; text: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto flex w-full max-w-5xl scroll-mt-20 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black tracking-tight">{title}</h2>
        <p className="max-w-3xl text-muted">{text}</p>
      </div>
      {children}
    </section>
  );
}

/** Data blocks shown after the content section with the given id */
function dataBlocks(key: PassiveGuideKey): Record<string, { id: string; title: string; node: ReactNode }> {
  if (key === "crafting") {
    const boosts = workSpeedBoosts();
    const penalties = workSpeedPenalties();
    const crafters = getBestWorkers("handiwork", BEST_CRAFTERS);
    return {
      "the-best-crafting-passives-ranked": {
        id: "work-speed-table",
        title: "Every work speed passive in Palworld 1.0",
        node: (
          <>
            <GuidePassiveTable caption="Passive skills that raise work speed" rows={boosts} showWorkSpeed />
            <h3 className="mt-4 text-lg font-bold">Passives that slow your crafters down</h3>
            <p className="max-w-3xl text-muted">Breed these out of every base worker. Each one cuts work speed.</p>
            <GuidePassiveTable caption="Passive skills that lower work speed" rows={penalties} showWorkSpeed />
          </>
        ),
      },
      "the-best-pals-for-a-crafting-build": {
        id: "best-crafters",
        title: `The ${crafters.length} best Handiwork Pals and their easiest parents`,
        node: (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {crafters.map((entry) => (
              <ComboCard key={entry.child.id} entry={entry} locale="en" t={t} />
            ))}
          </ul>
        ),
      },
    };
  }
  const top = topTierPassives();
  return {
    "what-diamond-passives-are": {
      id: "diamond-passive-list",
      title: `All ${top.length} Diamond and Legendary passives`,
      node: <GuidePassiveTable caption="Every Diamond and Legendary passive skill" rows={top} />,
    },
  };
}

const BLOCK_TEXT: Record<string, string> = {
  "work-speed-table":
    "Every passive that changes a Pal's own work speed, read from the Palworld 1.0 game data and sorted by the size of the boost. Click a name to see it in the full passive list.",
  "best-crafters":
    "The breedable Pals with the highest Handiwork level, with the easiest parent pairs to breed each one. Parent pairs are worked out from the same breeding rules as the calculator.",
  "diamond-passive-list":
    "Every Diamond (rainbow icon) and Legendary passive in Palworld 1.0, read from the game data and grouped by where it comes from. Click a name to see it in the full passive list.",
};

/**
 * A long-form passive skill guide (English only): intro and sections from content/{guide}.md, data
 * tables and Pal cards from the game data after the matching sections, related links and the FAQ.
 */
export default function PassiveGuideView({ guideKey }: { guideKey: PassiveGuideKey }) {
  const guide = PASSIVE_GUIDES[guideKey];
  const content = parsePalContent(readFileSync(path.join(process.cwd(), "content", `${guide.content}.md`), "utf8"));
  const blocks = dataBlocks(guideKey);
  const faqTitle: [string, string] = [t.home.faqTitleA, t.home.faqTitleB];
  const crumbs = [
    { name: t.pal.home, path: "/" },
    { name: t.pages.passives.title, path: PASSIVES_PATH },
    { name: guide.label, path: passiveGuidePath(guide) },
  ];
  const toc = content.sections.flatMap((s) => {
    const block = blocks[s.id];
    return [{ href: `#${s.id}`, label: s.heading }, ...(block ? [{ href: `#${block.id}`, label: block.title }] : [])];
  });
  if (content.faq.length > 0) toc.push({ href: "#faq", label: t.home.navFaq });
  const others = Object.values(PASSIVE_GUIDES).filter((g) => g.slug !== guide.slug);
  const updated = new Date(guide.modified).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <article className="flex w-full flex-col gap-12 px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(guideKey) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd(crumbs) }} />
      {content.faq.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(content.faq) }} />}

      <header className="mx-auto flex w-full max-w-3xl flex-col gap-4">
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
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{guide.heading}</h1>
        <p className="text-sm text-muted">
          Updated <time dateTime={guide.modified}>{updated}</time> · Data from Palworld 1.0 game files
        </p>
        {content.introHtml && <div className="rich-text text-lg" dangerouslySetInnerHTML={{ __html: content.introHtml }} />}

        <nav aria-label={t.home.onThisPage} className="mt-4 rounded-2xl border border-line bg-surface p-5">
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

      {content.sections.map((section) => {
        const block = blocks[section.id];
        return (
          <div key={section.id} className="flex flex-col gap-12">
            <PageContent content={{ sections: [section], faq: [] }} faqTitle={faqTitle} />
            {block && (
              <Block id={block.id} title={block.title} text={BLOCK_TEXT[block.id]}>
                {block.node}
              </Block>
            )}
          </div>
        );
      })}

      <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-xl font-black tracking-tight">Keep building your Pals</h2>
        <p className="text-muted">Look up any passive, find the parents for the Pal you want, or read the full breeding guide.</p>
        <div className="flex flex-wrap gap-4">
          {[
            [PASSIVES_PATH, "All passive skills"],
            ...others.map((g) => [passiveGuidePath(g), g.label]),
            ["/", t.nav.calculator],
            ["/breeding-guide/#passing-down-passive-skills", "Passing down passives"],
            ["/breeding-path/", t.nav.path],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="group flex items-center gap-1.5 text-sm font-semibold text-accent">
              {label}
              <ArrowIcon />
            </Link>
          ))}
        </div>
      </section>

      <PageContent content={{ sections: [], faq: content.faq }} faqTitle={faqTitle} />
    </article>
  );
}
