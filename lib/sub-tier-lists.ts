// Sub tier lists under /tier-list/{slug}/ (flying mounts, ground mounts, base work, combat).
// English only, like the passive guides: the ranks live in data/tier-lists/{slug}.json and the
// hand-written text in content/tier-list-{slug}.md, which have no translations.

import baseWork from "../data/tier-lists/base-work.json";
import combat from "../data/tier-lists/combat.json";
import flyingMounts from "../data/tier-lists/flying-mounts.json";
import groundMounts from "../data/tier-lists/ground-mounts.json";
import { buildTierList, type TierListData, type TierListEntry } from "./tier-list";

export interface SubTierList {
  /** URL segment under /tier-list/ */
  slug: string;
  /** <title> and Open Graph title */
  title: string;
  /** H1 */
  heading: string;
  /** Short name for breadcrumbs and links */
  label: string;
  description: string;
  published: string;
  /** What the S to D tiers mean on this list */
  tierText: Record<"S" | "A" | "B" | "C" | "D", string>;
}

export const SUB_TIER_LISTS = {
  flyingMounts: {
    slug: "flying-mounts",
    title: "Best Flying Mounts in Palworld 1.0 (Tier List)",
    heading: "Best Flying Mounts in Palworld 1.0 - Tier List",
    label: "Flying Mounts",
    description:
      "Every flying mount in Palworld 1.0 ranked from S to D, from Jetragon down to the first gliders, with why each one is there and how to get the best ones.",
    published: "2026-12-04",
    tierText: {
      S: "The fastest flyers in the game. Your end-game ride.",
      A: "Fast flyers that you can ride for most of the late game.",
      B: "Good mid-game flyers, often with useful base work.",
      C: "Early flyers. Ride them until you can breed better.",
      D: "Gliders only. They slow your fall but cannot fly.",
    },
  },
  groundMounts: {
    slug: "ground-mounts",
    title: "Best Ground Mounts in Palworld 1.0 (Tier List)",
    heading: "Best Ground Mounts in Palworld 1.0 - Tier List",
    label: "Ground Mounts",
    description:
      "The best ground mounts in Palworld 1.0 ranked from S to D: speed, jumps and what each mount does at your base, from Paladius down to your first Rushoar.",
    published: "2026-12-04",
    tierText: {
      S: "The fastest mounts on the ground. Nothing outruns them.",
      A: "Fast mounts with a big extra, like a double jump or a gun.",
      B: "Good mounts for the early and mid game.",
      C: "Early mounts that are fine for a while.",
      D: "Your first mounts. Replace them soon.",
    },
  },
  baseWork: {
    slug: "base-work",
    title: "Best Base Workers in Palworld 1.0 (Tier List)",
    heading: "Best Base Pals in Palworld 1.0 - Work Tier List",
    label: "Base Work",
    description:
      "The best base Pals in Palworld 1.0 ranked from S to D by their work levels from the game data: crafting, mining, kindling, farming, power and more.",
    published: "2026-12-04",
    tierText: {
      S: "Level 7-8 in a key job, or many strong jobs at once.",
      A: "Top worker for one job or a strong all-rounder.",
      B: "Good mid-game workers that stay useful.",
      C: "Early workers. Swap them out as you go.",
      D: "Level 1 work only. Day-one helpers.",
    },
  },
  combat: {
    slug: "combat",
    title: "Best Combat Pals in Palworld 1.0 (Tier List)",
    heading: "Best Combat Pals in Palworld 1.0 - PvE Tier List",
    label: "Combat",
    description:
      "The strongest fighting Pals in Palworld 1.0 ranked from S to D for bosses, towers and raids, with why each pick is there and how to breed the best ones.",
    published: "2026-12-04",
    tierText: {
      S: "Carry boss, tower and raid fights almost on their own.",
      A: "Excellent fighters, often the best for one element.",
      B: "Strong mid-game fighters that still work late.",
      C: "Good early fighters. Replace them later.",
      D: "Weak fighters. Better used for something else.",
    },
  },
} as const satisfies Record<string, SubTierList>;

export type SubTierListKey = keyof typeof SUB_TIER_LISTS;

const DATA: Record<SubTierListKey, TierListData> = { flyingMounts, groundMounts, baseWork, combat };

export const subTierListPath = (list: SubTierList) => `/tier-list/${list.slug}/`;

/** content/{file}.md for the list */
export const subTierListContent = (list: SubTierList) => `tier-list-${list.slug}`;

/** Date the list's ranks were last changed (YYYY-MM-DD) */
export const subTierListUpdated = (key: SubTierListKey): string => DATA[key].updated;

const cache = new Map<SubTierListKey, TierListEntry[]>();

/** Every ranked Pal on the list, in tier order */
export function subTierEntries(key: SubTierListKey): TierListEntry[] {
  let list = cache.get(key);
  if (!list) {
    list = buildTierList(DATA[key], `data/tier-lists/${SUB_TIER_LISTS[key].slug}.json`);
    cache.set(key, list);
  }
  return list;
}
