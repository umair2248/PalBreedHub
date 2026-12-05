import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ArrowIcon from "@/components/ArrowIcon";
import MutationCalculator from "@/components/MutationCalculator";
import PageContent from "@/components/PageContent";
import { TierBadge } from "@/components/PassiveSkillsTable";
import { LOGO_URL, OG_IMAGE, SITE_NAME, SITE_URL } from "@/components/site-links";
import { faqJsonLd, parsePalContent } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { MUTATION_CAKES, MUTATION_GUIDE, chanceOfAtLeastOne, formatPercent, mutationPassives } from "@/lib/mutation";
import { PASSIVE_GUIDES, passiveGuidePath } from "@/lib/passive-guides";
import { breadcrumbJsonLd } from "@/lib/seo";

const t = getDictionary("en");
const G = MUTATION_GUIDE;
const PASSIVES_PATH = "/passive-skills/";
const EGG_COUNTS = [10, 25, 50, 100, 150, 200, 300, 500];

export function mutationMetadata(): Metadata {
  return {
    title: { absolute: G.title },
    description: G.description,
    // English only, so the page lists no translations
    alternates: { canonical: G.path, languages: { en: G.path, "x-default": G.path } },
    openGraph: {
      title: G.title,
      description: G.description,
      url: G.path,
      siteName: SITE_NAME,
      type: "article",
      locale: "en_US",
      publishedTime: G.published,
      modifiedTime: G.modified,
      images: [OG_IMAGE],
    },
  };
}

function jsonLd(): string {
  const url = `${SITE_URL}${G.path}`;
  const publisher = { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}${LOGO_URL}` };
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: G.heading,
    description: G.description,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    datePublished: G.published,
    dateModified: G.modified,
    inLanguage: "en",
    mainEntityOfPage: url,
    author: publisher,
    publisher,
    about: { "@type": "VideoGame", name: "Palworld" },
  };
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

const th = "px-4 py-3 font-bold";

/** Chance of at least one Mutated Egg for common egg counts, for each cake */
function OddsTable() {
  const cakes = Object.values(MUTATION_CAKES);
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[420px] border-collapse text-left text-sm">
        <caption className="sr-only">Chance of at least one Mutated Egg by number of eggs</caption>
        <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className={th}>
              Eggs hatched
            </th>
            {cakes.map((c) => (
              <th key={c.label} scope="col" className={th}>
                {c.label} ({formatPercent(c.chance)})
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {EGG_COUNTS.map((eggs) => (
            <tr key={eggs} className="hover:bg-surface-hover">
              <th scope="row" className="px-4 py-3 font-bold">
                {eggs}
              </th>
              {cakes.map((c) => (
                <td key={c.label} className="px-4 py-3">
                  {formatPercent(chanceOfAtLeastOne(c.chance, eggs))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PassiveTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">Passive skills that only mutated Pals can roll</caption>
        <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className={th}>
              {t.passives.colName}
            </th>
            <th scope="col" className={th}>
              {t.passives.tier}
            </th>
            <th scope="col" className={th}>
              {t.passives.colEffect}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {mutationPassives().map((p) => (
            <tr key={p.id} className="align-top hover:bg-surface-hover">
              <th scope="row" className="px-4 py-3 font-bold">
                <Link href={`${PASSIVES_PATH}#${p.slug}`} className="hover:text-accent">
                  {p.name}
                </Link>
              </th>
              <td className="px-4 py-3">
                <TierBadge tier={p.tier} label={t.passives.tiers[p.tier]} />
              </td>
              <td className="px-4 py-3">{p.effect}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Data blocks shown after the content section with the given id */
const BLOCKS: Record<string, { id: string; title: string; text: string; node: () => ReactNode }> = {
  "mutation-chance-per-egg": {
    id: "mutation-odds-table",
    title: "Mutation odds by number of eggs",
    text: "The chance of hatching at least one Mutated Egg after a given number of eggs, with a normal cake and with an Extravagant Vegetable Cake.",
    node: () => <OddsTable />,
  },
  "mutation-only-passive-skills": {
    id: "mutation-passive-list",
    title: `All ${mutationPassives().length} mutation-only passives`,
    text: "Read from the Palworld 1.0 game data. Click a name to see it in the full passive skills list.",
    node: () => <PassiveTable />,
  },
};

/**
 * The mutations guide (English only): intro, the mutation calculator, then the sections from
 * content/mutations.md with data tables after the matching sections, related links and the FAQ.
 */
export default function MutationView() {
  const content = parsePalContent(readFileSync(path.join(process.cwd(), "content", "mutations.md"), "utf8"));
  const faqTitle: [string, string] = [t.home.faqTitleA, t.home.faqTitleB];
  const crumbs = [
    { name: t.pal.home, path: "/" },
    { name: G.label, path: G.path },
  ];
  const toc = [
    { href: "#calculator", label: "Mutation calculator" },
    ...content.sections.flatMap((s) => {
      const block = BLOCKS[s.id];
      return [{ href: `#${s.id}`, label: s.heading }, ...(block ? [{ href: `#${block.id}`, label: block.title }] : [])];
    }),
    ...(content.faq.length > 0 ? [{ href: "#faq", label: t.home.navFaq }] : []),
  ];
  const updated = new Date(G.modified).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <article className="flex w-full flex-col gap-12 px-4 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd(crumbs) }} />
      {content.faq.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(content.faq) }} />}

      <header className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <nav aria-label={t.pal.breadcrumb} className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-accent">
                {t.pal.home}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">
              {G.label}
            </li>
          </ol>
        </nav>
        <span className="w-fit rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
          {t.home.badge}
        </span>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{G.heading}</h1>
        <p className="text-sm text-muted">
          Updated <time dateTime={G.modified}>{updated}</time> · Palworld 1.0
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

      <section id="calculator" className="mx-auto flex w-full max-w-5xl scroll-mt-20 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-black tracking-tight">Mutation calculator</h2>
          <p className="max-w-3xl text-muted">
            Pick the cake in your Breeding Farm and how many eggs you plan to hatch. The calculator shows your chance of at least one Mutated Egg and
            how many eggs you need for a 50%, 90% or 99% chance.
          </p>
        </div>
        <MutationCalculator />
      </section>

      {content.sections.map((section) => {
        const block = BLOCKS[section.id];
        return (
          <div key={section.id} className="flex flex-col gap-12">
            <PageContent content={{ sections: [section], faq: [] }} faqTitle={faqTitle} />
            {block && (
              <section id={block.id} className="mx-auto flex w-full max-w-5xl scroll-mt-20 flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <h2 className="text-2xl font-black tracking-tight">{block.title}</h2>
                  <p className="max-w-3xl text-muted">{block.text}</p>
                </div>
                {block.node()}
              </section>
            )}
          </div>
        );
      })}

      <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-xl font-black tracking-tight">Plan your next breeding</h2>
        <p className="text-muted">Find the parents for any Pal, plan a breeding route, or put your mutation passives on the Pals you use.</p>
        <div className="flex flex-wrap gap-4">
          {[
            ["/", t.nav.calculator],
            ["/breeding-path/", t.nav.path],
            ["/breeding-guide/", t.nav.guide],
            [PASSIVES_PATH, "All passive skills"],
            [passiveGuidePath(PASSIVE_GUIDES.diamond), PASSIVE_GUIDES.diamond.label],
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
