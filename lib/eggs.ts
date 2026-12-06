// Eggs guide at /eggs/. English only, like the mutations guide: the text is hand-written in
// content/eggs.md and has no translations.
//
// Which egg a Pal hatches from comes from data/pals.json:
//   - the egg's element is the Pal's first (primary) element: Neutral -> Common Egg, Water -> Damp Egg, ...
//   - the egg's size is set by the Pal's rarity: 1-4 a normal egg, 5-7 a Large egg, 8 and up a Huge egg
//     (matches the wiki examples: Splatterina 4 = Dark Egg, Eikthyrdeer 5 = Large Common Egg,
//     Kingpaca 8 = Huge Common Egg).
//
// Incubation time is a share of the world setting "Time (h) to incubate Massive Egg": a normal egg takes
// 1/12 of it, a Large egg 1/2, a Huge egg all of it. The incubator's temperature then speeds it up:
// +50% when the egg "seems very comfortable" and up to +100% at the ideal temperature.

import { pals, type Pal } from "./breeding";

export const EGG_GUIDE = {
  path: "/eggs/",
  title: "Palworld Eggs Guide 1.0: Types, Incubation & Hatching",
  heading: "Palworld Eggs Guide: Types, Incubation & Hatching",
  label: "Eggs",
  description:
    "Every Palworld 1.0 egg type, which Pals hatch from it and how long it takes to incubate, plus how to cool or heat an egg and hatch eggs faster.",
  published: "2026-12-07",
  modified: "2026-12-07",
} as const;

export type EggTemperature = "cool" | "warm" | "hot";

/** The nine element eggs, in Paldeck element order. Temperature is the one the incubator wants. */
export const EGG_ELEMENTS = {
  neutral: { name: "Common", temperature: "warm" },
  fire: { name: "Scorching", temperature: "hot" },
  water: { name: "Damp", temperature: "cool" },
  grass: { name: "Verdant", temperature: "warm" },
  electric: { name: "Electric", temperature: "warm" },
  ice: { name: "Frozen", temperature: "cool" },
  ground: { name: "Rocky", temperature: "hot" },
  dark: { name: "Dark", temperature: "cool" },
  dragon: { name: "Dragon", temperature: "hot" },
} as const satisfies Record<string, { name: string; temperature: EggTemperature }>;

export type EggElement = keyof typeof EGG_ELEMENTS;

export const TEMPERATURES: Record<EggTemperature, { label: string; fix: string }> = {
  cool: { label: "Cool", fix: "A Cooler next to the incubator, a cold biome or night time" },
  warm: { label: "Warm", fix: "A Campfire or Heater nearby in a mild biome" },
  hot: { label: "Hot", fix: "Heater or Campfire next to the incubator, a hot biome or daytime" },
};

export type EggSize = "normal" | "large" | "huge";

export const EGG_SIZES: Record<EggSize, { label: string; rarity: string; share: number }> = {
  normal: { label: "Egg", rarity: "1-4", share: 1 / 12 },
  large: { label: "Large Egg", rarity: "5-7", share: 1 / 2 },
  huge: { label: "Huge Egg", rarity: "8+", share: 1 },
};

export const EGG_SIZE_ORDER: EggSize[] = ["normal", "large", "huge"];

/** Speed-ups from the incubator's temperature message */
export const COMFORT = {
  none: { label: "A little cold / hot", speed: 1 },
  comfortable: { label: "Very comfortable", speed: 1.5 },
  ideal: { label: "Ideal temperature", speed: 2 },
} as const;

/** Values of "Time (h) to incubate Massive Egg" shown in the table: the low presets and the server default */
export const HATCH_SETTINGS = [1, 2, 72] as const;

export function eggSize(rarity: number): EggSize {
  if (rarity >= 8) return "huge";
  if (rarity >= 5) return "large";
  return "normal";
}

export function eggElement(pal: Pal): EggElement {
  const el = pal.elements[0];
  return el in EGG_ELEMENTS ? (el as EggElement) : "neutral";
}

/** "Damp Egg", "Large Damp Egg", "Huge Damp Egg" */
export function eggName(element: EggElement, size: EggSize): string {
  const name = `${EGG_ELEMENTS[element].name} Egg`;
  return size === "normal" ? name : `${size === "large" ? "Large" : "Huge"} ${name}`;
}

export function palEgg(pal: Pal): { element: EggElement; size: EggSize; name: string } {
  const element = eggElement(pal);
  const size = eggSize(pal.rarity);
  return { element, size, name: eggName(element, size) };
}

/** Hours to hatch an egg of `size` for a world setting of `massiveHours`, at a temperature `speed` (1, 1.5, 2) */
export function incubationHours(size: EggSize, massiveHours: number, speed = 1): number {
  if (massiveHours <= 0 || speed <= 0) return 0;
  return (massiveHours * EGG_SIZES[size].share) / speed;
}

/** "5 min", "30 min", "1 h", "1 h 30 min", "36 h" */
export function formatHours(hours: number): string {
  const totalMinutes = Math.round(hours * 60);
  if (totalMinutes < 1) return "<1 min";
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export interface EggGroup {
  id: string;
  name: string;
  element: EggElement;
  size: EggSize;
  pals: Pal[];
}

/** Every egg type with the Pals that hatch from it, by element then size; empty eggs are left out */
export function eggGroups(): EggGroup[] {
  const groups: EggGroup[] = [];
  for (const element of Object.keys(EGG_ELEMENTS) as EggElement[]) {
    for (const size of EGG_SIZE_ORDER) {
      const members = pals
        .filter((p) => eggElement(p) === element && eggSize(p.rarity) === size)
        .sort((a, b) => a.paldeckNumber - b.paldeckNumber || a.name.localeCompare(b.name));
      if (members.length === 0) continue;
      const name = eggName(element, size);
      groups.push({ id: name.toLowerCase().replace(/\s+/g, "-"), name, element, size, pals: members });
    }
  }
  return groups;
}
