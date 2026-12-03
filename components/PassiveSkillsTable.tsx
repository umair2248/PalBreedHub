"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { fmt } from "../lib/i18n/config";
import { CATEGORIES, TIERS, passives, tierColor, type Passive, type Tier } from "../lib/passives";
import { useI18n } from "./I18nProvider";

const inputClass =
  "h-11 rounded-xl border border-line bg-surface-2 px-3 text-base font-normal text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15";

type SortKey = "tier" | "name";

const SORTS: Record<SortKey, (a: Passive, b: Passive) => number> = {
  tier: (a, b) => b.rank - a.rank || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
};

export function TierBadge({ tier, label }: { tier: Tier; label: string }) {
  const color = tierColor(tier);
  return (
    <span
      className="inline-flex w-fit items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold"
      style={{ color, borderColor: color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}
    >
      {label}
    </span>
  );
}

/** Searchable, filterable, sortable table of every passive skill. The full list is server-rendered. */
export default function PassiveSkillsTable() {
  const { t, href, locale } = useI18n();
  const p = t.passives;
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<Tier | "">("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortKey>("tier");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return passives
      .filter(
        (s) =>
          (!q || s.name.toLowerCase().includes(q) || s.effect.toLowerCase().includes(q)) &&
          (!tier || s.tier === tier) &&
          (!category || s.category === category),
      )
      .sort(SORTS[sort]);
  }, [search, tier, category, sort]);

  const filtering = search || tier || category || sort !== "tier";

  return (
    <div className="flex flex-col gap-4">
      <div className="panel grid gap-3 p-4 sm:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
          {p.search}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={p.searchPlaceholder}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
          {p.tier}
          <select value={tier} onChange={(e) => setTier(e.target.value as Tier | "")} className={inputClass}>
            <option value="">{p.allTiers}</option>
            {TIERS.map((key) => (
              <option key={key} value={key}>
                {p.tiers[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
          {p.category}
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            <option value="">{p.allCategories}</option>
            {CATEGORIES.map((key) => (
              <option key={key} value={key}>
                {p.categories[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
          {p.sortBy}
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={inputClass}>
            <option value="tier">{p.sortTier}</option>
            <option value="name">{p.sortName}</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-4" role="group" aria-label={p.tier}>
          {TIERS.map((key) => {
            const on = tier === key;
            const color = tierColor(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => setTier(on ? "" : key)}
                className="rounded-full border px-3 py-1 text-sm font-semibold transition"
                style={{
                  color,
                  borderColor: on ? color : "var(--line)",
                  background: on ? `color-mix(in srgb, ${color} 15%, transparent)` : "transparent",
                }}
              >
                {p.tiers[key]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p aria-live="polite" data-testid="passive-count">
          {filtered.length === passives.length
            ? fmt(p.count, { count: passives.length })
            : fmt(p.countOf, { count: filtered.length, total: passives.length })}
          {locale !== "en" && <span className="ml-2">· {p.effectNote}</span>}
        </p>
        {filtering && (
          <button
            type="button"
            className="font-medium hover:text-accent"
            onClick={() => {
              setSearch("");
              setTier("");
              setCategory("");
              setSort("tier");
            }}
          >
            {p.clear}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong bg-surface p-10 text-center text-muted">{p.none}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm" data-testid="passive-table">
            <caption className="sr-only">{t.pages.passives.heading}</caption>
            <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold">
                  {p.colName}
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  {p.tier}
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  {p.category}
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  {p.colEffect}
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  {p.colObtain}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((s) => (
                <tr key={s.id} id={s.slug} className="scroll-mt-24 align-top hover:bg-surface-hover">
                  <th scope="row" className="px-4 py-3 font-bold">
                    {s.name}
                  </th>
                  <td className="px-4 py-3">
                    <TierBadge tier={s.tier} label={p.tiers[s.tier]} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{p.categories[s.category]}</td>
                  <td className="px-4 py-3">{s.effect}</td>
                  <td className="px-4 py-3 text-muted">
                    <ul className="flex flex-col gap-1">
                      {s.obtain
                        .filter((o) => o !== "natural")
                        .map((o) => (
                          <li key={o}>{p.obtain[o]}</li>
                        ))}
                      {s.naturalPals.length > 0 && (
                        <li>
                          {p.obtain.natural}:{" "}
                          {s.naturalPals.map((pal, i) => (
                            <span key={pal.slug}>
                              {i > 0 && ", "}
                              <Link href={href(`/pals/${pal.slug}/`)} className="font-medium text-accent hover:underline">
                                {pal.name}
                              </Link>
                            </span>
                          ))}
                        </li>
                      )}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
