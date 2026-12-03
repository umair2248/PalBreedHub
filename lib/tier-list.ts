// Palworld 1.0 tier list. The ranks are hand-picked in data/tier-list.json; this file joins them with the Pal data.

import tierData from "../data/tier-list.json";
import { getPal, type Pal } from "./breeding";

export const TIER_LIST_TIERS = ["S", "A", "B", "C", "D"] as const;
export type TierListTier = (typeof TIER_LIST_TIERS)[number];

export interface TierListEntry {
  pal: Pal;
  tier: TierListTier;
  reason: string;
}

/** Date the ranks were last changed (YYYY-MM-DD) */
export const TIER_LIST_UPDATED: string = tierData.updated;

const raw = tierData.tiers as Record<TierListTier, { slug: string; reason: string }[]>;

/** Every ranked Pal, in tier order and in the order listed in the JSON file. Throws on unknown slugs. */
export const tierList: TierListEntry[] = TIER_LIST_TIERS.flatMap((tier) =>
  (raw[tier] ?? []).map(({ slug, reason }) => {
    const pal = getPal(slug);
    if (!pal) throw new Error(`data/tier-list.json: unknown Pal slug "${slug}" in tier ${tier}`);
    return { pal, tier, reason };
  }),
);

export function tierEntries(tier: TierListTier): TierListEntry[] {
  return tierList.filter((e) => e.tier === tier);
}

/** Elements that at least one ranked Pal has, in a fixed order */
export function tierListElements(): string[] {
  const order = ["neutral", "fire", "water", "grass", "electric", "ice", "ground", "dark", "dragon"];
  const used = new Set(tierList.flatMap((e) => e.pal.elements));
  return order.filter((el) => used.has(el));
}
