// Mutations guide and mutation calculator at /mutations/. English only, like the passive guides:
// the text is hand-written in content/mutations.md and has no translations.
//
// Pocketpair has not published the mutation rate. The odds below are the community-tested values
// for Palworld 1.0: every egg laid at a Breeding Farm has about a 1% chance to be a Mutated Egg,
// about 3% with an Extravagant Vegetable Cake. Each egg is an independent roll.

import { passives, type Passive } from "./passives";

export const MUTATION_GUIDE = {
  path: "/mutations/",
  title: "Palworld Mutations Guide & Mutation Calculator",
  heading: "Palworld Mutations Guide & Mutation Calculator",
  label: "Mutations",
  description:
    "How mutations work in Palworld 1.0: Mutated Egg odds per egg, the Extravagant Vegetable Cake, mutation-only passives and a free mutation calculator.",
  published: "2026-12-06",
  modified: "2026-12-06",
} as const;

/** The cake in the Breeding Farm, which sets the chance that each egg is a Mutated Egg */
export const MUTATION_CAKES = {
  cake: { label: "Cake or Vegetable Cake", chance: 0.01 },
  extravagant: { label: "Extravagant Vegetable Cake", chance: 0.03 },
} as const;

export type MutationCake = keyof typeof MUTATION_CAKES;

/** Chance that at least one of `eggs` eggs is mutated, when each egg mutates with chance `p` (0-1) */
export function chanceOfAtLeastOne(p: number, eggs: number): number {
  if (p <= 0 || eggs <= 0) return 0;
  if (p >= 1) return 1;
  return 1 - Math.pow(1 - p, Math.floor(eggs));
}

/** Average number of mutated eggs among `eggs` eggs */
export function expectedMutations(p: number, eggs: number): number {
  return Math.max(0, p) * Math.max(0, Math.floor(eggs));
}

/** Fewest eggs for at least a `target` (0-1) chance of one or more mutated eggs; Infinity if impossible */
export function eggsForChance(p: number, target: number): number {
  if (target <= 0) return 0;
  if (p >= 1) return 1;
  if (p <= 0 || target >= 1) return Infinity;
  return Math.ceil(Math.log(1 - target) / Math.log(1 - p));
}

/** Average eggs until the first mutated egg (the mean of a geometric distribution) */
export function averageEggsToFirst(p: number): number {
  return p > 0 ? 1 / Math.min(p, 1) : Infinity;
}

/** "63.4%", "0.5%", "<0.1%", ">99.9%" */
export function formatPercent(p: number): string {
  if (p <= 0) return "0%";
  if (p >= 1) return "100%";
  const pct = p * 100;
  if (pct < 0.1) return "<0.1%";
  if (pct > 99.9) return ">99.9%";
  return `${pct.toFixed(pct < 10 ? 2 : 1).replace(/\.?0+$/, "")}%`;
}

/** Passives that only roll on mutated Pals, best first */
export function mutationPassives(): Passive[] {
  return passives.filter((p) => p.obtain.includes("mutatedPal"));
}
