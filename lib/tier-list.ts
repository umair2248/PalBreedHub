// Palworld 1.0 tier lists. The ranks are hand-picked in data/tier-list.json (the main list) and
// data/tier-lists/*.json (the sub lists); this file joins them with the Pal data.

import tierData from "../data/tier-list.json";
import { getPal, type Pal } from "./breeding";

export const TIER_LIST_TIERS = ["S", "A", "B", "C", "D"] as const;
export type TierListTier = (typeof TIER_LIST_TIERS)[number];

export interface TierListEntry {
  pal: Pal;
  tier: TierListTier;
  reason: string;
}

/** Shape of a tier list data file */
export interface TierListData {
  updated: string;
  tiers: Partial<Record<string, { slug: string; reason: string }[]>>;
}

/** Every ranked Pal, in tier order and in the order listed in the file. Throws on unknown slugs and tiers. */
export function buildTierList(data: TierListData, file: string): TierListEntry[] {
  for (const key of Object.keys(data.tiers)) {
    if (!(TIER_LIST_TIERS as readonly string[]).includes(key)) throw new Error(`${file}: unknown tier "${key}"`);
  }
  return TIER_LIST_TIERS.flatMap((tier) =>
    (data.tiers[tier] ?? []).map(({ slug, reason }) => {
      const pal = getPal(slug);
      if (!pal) throw new Error(`${file}: unknown Pal slug "${slug}" in tier ${tier}`);
      return { pal, tier, reason };
    }),
  );
}

/** Elements that at least one Pal in the list has, in a fixed order */
export function elementsOf(list: TierListEntry[]): string[] {
  const order = ["neutral", "fire", "water", "grass", "electric", "ice", "ground", "dark", "dragon"];
  const used = new Set(list.flatMap((e) => e.pal.elements));
  return order.filter((el) => used.has(el));
}

/** Date the main list's ranks were last changed (YYYY-MM-DD) */
export const TIER_LIST_UPDATED: string = tierData.updated;

export const tierList: TierListEntry[] = buildTierList(tierData, "data/tier-list.json");

export function tierEntries(tier: TierListTier, list: TierListEntry[] = tierList): TierListEntry[] {
  return list.filter((e) => e.tier === tier);
}

/** Elements that at least one Pal in the main list has */
export function tierListElements(): string[] {
  return elementsOf(tierList);
}
