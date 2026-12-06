import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import ArrowIcon from "@/components/ArrowIcon";
import { ElementIcon, elementColor } from "@/components/ElementIcon";
import PageContent from "@/components/PageContent";
import { LOGO_URL, OG_IMAGE, SITE_NAME, SITE_URL } from "@/components/site-links";
import { faqJsonLd, parsePalContent } from "@/lib/content";
import {
  COMFORT,
  EGG_ELEMENTS,
  EGG_GUIDE,
  EGG_SIZES,
  EGG_SIZE_ORDER,
  HATCH_SETTINGS,
  TEMPERATURES,
  eggGroups,
  eggName,
  formatHours,
  incubationHours,
  type EggElement,
} from "@/lib/eggs";
import { getDictionary } from "@/lib/i18n";
import { breadcrumbJsonLd } from "@/lib/seo";

const t = getDictionary("en");
const G = EGG_GUIDE;

export function eggsMetadata(): Metadata {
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
const ELEMENTS = Object.keys(EGG_ELEMENTS) as EggElement[];

function EggLabel({ element, children }: { element: EggElement; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span style={{ color: elementColor(element) }}>
        <ElementIcon element={element} className="h-4 w-4" />
      </span>
      {children}
    </span>
  );
}

/** The nine element eggs: element, temperature, how to reach it, and how many Pals hatch per size */
function EggTypesTable() {
  const groups = eggGroups();
  const count = (element: EggElement, size: string) => groups.find((g) => g.element === element && g.size === size)?.pals.length ?? 0;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <caption className="sr-only">Palworld egg types by element, with the temperature each egg wants</caption>
        <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className={th}>
              Egg
            </th>
            <th scope="col" className={th}>
              Element
            </th>
            <th scope="col" className={th}>
              Temperature
            </th>
            <th scope="col" className={th}>
              How to get it there
            </th>
            <th scope="col" className={th}>
              Pals (normal / Large / Huge)
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ELEMENTS.map((element) => {
            const egg = EGG_ELEMENTS[element];
            const temp = TEMPERATURES[egg.temperature];
            return (
              <tr key={element} className="align-top hover:bg-surface-hover">
                <th scope="row" className="px-4 py-3 font-bold">
                  <a href={`#${groups.find((g) => g.element === element)?.id ?? "egg-list"}`} className="hover:text-accent">
                    <EggLabel element={element}>{eggName(element, "normal")}</EggLabel>
                  </a>
                </th>
                <td className="px-4 py-3">{t.elements[element]}</td>
                <td className="px-4 py-3 font-semibold">{temp.label}</td>
                <td className="px-4 py-3 text-muted">{temp.fix}</td>
                <td className="px-4 py-3 tabular-nums">{EGG_SIZE_ORDER.map((s) => count(element, s)).join(" / ")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Base incubation time for each egg size at the common hatch settings, plus the ideal-temperature time */
function IncubationTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">Palworld egg incubation time by egg size and world setting</caption>
        <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
          <tr>
            <th scope="col" className={th}>
              Egg size
            </th>
            <th scope="col" className={th}>
              Pal rarity
            </th>
            {HATCH_SETTINGS.map((h) => (
              <th key={h} scope="col" className={th}>
                Setting {h} h{h === 72 ? " (server default)" : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {EGG_SIZE_ORDER.map((size) => (
            <tr key={size} className="align-top hover:bg-surface-hover">
              <th scope="row" className="px-4 py-3 font-bold">
                {EGG_SIZES[size].label}
              </th>
              <td className="px-4 py-3">{EGG_SIZES[size].rarity}</td>
              {HATCH_SETTINGS.map((h) => (
                <td key={h} className="px-4 py-3">
                  <span className="font-semibold">{formatHours(incubationHours(size, h))}</span>
                  <span className="block text-xs text-muted">
                    {formatHours(incubationHours(size, h, COMFORT.ideal.speed))} at ideal temperature
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Every egg with the Pals that hatch from it */
function EggList() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {eggGroups().map((group) => (
        <div key={group.id} id={group.id} className="scroll-mt-20 rounded-2xl border border-line bg-surface p-4">
          <h3 className="mb-1 font-bold">
            <EggLabel element={group.element}>{group.name}</EggLabel>
          </h3>
          <p className="mb-3 text-xs text-muted">
            {group.pals.length} {group.pals.length === 1 ? "Pal" : "Pals"} · {TEMPERATURES[EGG_ELEMENTS[group.element].temperature].label} ·{" "}
            {formatHours(incubationHours(group.size, 72))} at 72 h
          </p>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {group.pals.map((pal) => (
              <li key={pal.id}>
                <Link href={`/pals/${pal.slug}/`} className="hover:text-accent">
                  {pal.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Data blocks shown after the content section with the given id */
const BLOCKS: Record<string, { id: string; title: string; text: string; node: () => ReactNode }> = {
  "palworld-egg-types": {
    id: "egg-types-table",
    title: "All 9 egg types",
    text: "The element of each egg, the temperature it wants in the incubator and how many Pals hatch from each size.",
    node: () => <EggTypesTable />,
  },
  "egg-incubation-times": {
    id: "incubation-time-table",
    title: "Incubation time by egg size",
    text: "Base time with the egg a little cold or hot, and the time at the ideal temperature, for common values of \"Time (h) to incubate Massive Egg\".",
    node: () => <IncubationTable />,
  },
  "which-pals-hatch-from-each-egg": {
    id: "egg-list",
    title: `All ${eggGroups().length} eggs and their Pals`,
    text: "Click a Pal to see how to breed it.",
    node: () => <EggList />,
  },
};

/**
 * The eggs guide (English only): intro, then the sections from content/eggs.md with data tables
 * after the matching sections, related links and the FAQ.
 */
export default function EggsView() {
  const content = parsePalContent(readFileSync(path.join(process.cwd(), "content", "eggs.md"), "utf8"));
  const faqTitle: [string, string] = [t.home.faqTitleA, t.home.faqTitleB];
  const crumbs = [
    { name: t.pal.home, path: "/" },
    { name: G.label, path: G.path },
  ];
  const toc = [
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
        <h2 className="text-xl font-black tracking-tight">Breed the Pal you want</h2>
        <p className="text-muted">Find the parents for any Pal, plan a breeding route, or try your luck with a Mutated Egg.</p>
        <div className="flex flex-wrap gap-4">
          {[
            ["/", t.nav.calculator],
            ["/breeding-path/", t.nav.path],
            ["/breeding-guide/", t.nav.guide],
            ["/mutations/", "Mutations guide"],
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
