// The passive skill guides under /passive-skills/. English only: the text is hand-written in
// content/{content}.md and has no translations, so the pages are not built for other languages.

import { passives, type ObtainMethod, type Passive } from "./passives";

export interface PassiveGuide {
  /** URL segment under /passive-skills/ */
  slug: string;
  /** content/{content}.md */
  content: string;
  /** <title> and Open Graph title */
  title: string;
  /** H1 */
  heading: string;
  /** Short name for breadcrumbs and links */
  label: string;
  description: string;
  published: string;
  modified: string;
}

export const PASSIVE_GUIDES = {
  crafting: {
    slug: "best-crafting-passives",
    content: "best-crafting-passives",
    title: "Best Crafting Passives in Palworld 1.0 (Work Speed Build)",
    heading: "Best Crafting Passives in Palworld 1.0 (Work Speed Build)",
    label: "Best Crafting Passives",
    description:
      "The best crafting and work speed passives in Palworld 1.0, ranked from game data, the best Handiwork Pals to use and how to breed the perfect crafter.",
    published: "2026-11-26",
    modified: "2026-11-26",
  },
  diamond: {
    slug: "how-to-get-diamond-passives",
    content: "diamond-passives",
    title: "How to Get Diamond Passives in Palworld 1.0",
    heading: "How to Get Diamond Passives in Palworld 1.0",
    label: "How to Get Diamond Passives",
    description:
      "Every Diamond and Legendary passive in Palworld 1.0 with its exact effect and where it comes from, plus a step-by-step breeding method to put them on any Pal.",
    published: "2026-11-26",
    modified: "2026-11-26",
  },
} as const satisfies Record<string, PassiveGuide>;

export type PassiveGuideKey = keyof typeof PASSIVE_GUIDES;

export const passiveGuidePath = (guide: PassiveGuide) => `/passive-skills/${guide.slug}/`;

/** Work speed change of a passive in percent (0 when it doesn't touch work speed) */
export function workSpeed(passive: Passive): number {
  return passive.effects.filter((e) => e.type === "CraftSpeed" && e.target === "pal").reduce((sum, e) => sum + e.value, 0);
}

/** Passives that raise a Pal's own work speed, biggest boost first */
export function workSpeedBoosts(): Passive[] {
  return passives.filter((p) => workSpeed(p) > 0).sort((a, b) => workSpeed(b) - workSpeed(a) || b.rank - a.rank);
}

/** Passives that lower a Pal's work speed, biggest penalty first */
export function workSpeedPenalties(): Passive[] {
  return passives.filter((p) => workSpeed(p) < 0).sort((a, b) => workSpeed(a) - workSpeed(b) || a.name.localeCompare(b.name));
}

const OBTAIN_ORDER: ObtainMethod[] = ["rareRoll", "luckyPal", "natural", "mutatedPal", "worldTreePal", "randomRoll"];
const obtainIndex = (p: Passive) => Math.min(...p.obtain.map((o) => OBTAIN_ORDER.indexOf(o)));

/** Every Diamond and Legendary passive, grouped by where it comes from, then by name */
export function topTierPassives(): Passive[] {
  return passives
    .filter((p) => p.tier === "diamond" || p.tier === "legendary")
    .sort((a, b) => obtainIndex(a) - obtainIndex(b) || a.name.localeCompare(b.name));
}
