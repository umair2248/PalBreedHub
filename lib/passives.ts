// Palworld passive skills from data/passives.json (built by scripts/build-passives-data.mjs).
// Small enough (~115 entries) to import in client components.

import data from "../data/passives.json";

export const TIERS = ["legendary", "diamond", "gold", "silver", "bronze", "negative"] as const;
export type Tier = (typeof TIERS)[number];

export const CATEGORIES = ["combat", "work", "movement", "utility"] as const;
export type PassiveCategory = (typeof CATEGORIES)[number];

export type ObtainMethod = "randomRoll" | "rareRoll" | "luckyPal" | "mutatedPal" | "worldTreePal" | "natural";

export interface Passive {
  id: string;
  slug: string;
  name: string;
  /** In-game rank: 5 (legendary) down to -3 */
  rank: number;
  tier: Tier;
  category: PassiveCategory;
  /** All effects as English text, e.g. "Attack +30%, Defense +5%" */
  effect: string;
  effects: { type: string; value: number; target: string }[];
  obtain: ObtainMethod[];
  /** Pals that are always born with this passive */
  naturalPals: { slug: string; name: string }[];
}

/** Every passive, best rank first, then by name */
export const passives = data.passives as Passive[];

export const passivesMeta = data.meta;

/** Color of a tier, from the --tier-* variables in app/globals.css (light and dark theme) */
export const tierColor = (tier: Tier) => `var(--tier-${tier})`;

export function tierCounts(): Record<Tier, number> {
  const counts = Object.fromEntries(TIERS.map((t) => [t, 0])) as Record<Tier, number>;
  for (const p of passives) counts[p.tier]++;
  return counts;
}

/** Lowest-to-highest rank shown for a tier in the legend, e.g. "-3 to -1" for negative */
export function tierRanks(tier: Tier): string {
  const ranks = [...new Set(passives.filter((p) => p.tier === tier).map((p) => p.rank))].sort((a, b) => a - b);
  if (ranks.length === 0) return "";
  return ranks.length === 1 ? String(ranks[0]) : `${ranks[0]} – ${ranks[ranks.length - 1]}`;
}
