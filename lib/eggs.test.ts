import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getPal, pals } from "./breeding";
import { hasPageContent, parsePageContent } from "./content";
import { COMFORT, eggGroups, eggName, eggSize, formatHours, incubationHours, palEgg } from "./eggs";

function eggOf(slug: string): string {
  const pal = getPal(slug);
  if (!pal) throw new Error(`missing ${slug}`);
  return palEgg(pal).name;
}

describe("egg types", () => {
  it("sizes eggs by rarity: 1-4 normal, 5-7 Large, 8+ Huge", () => {
    expect([1, 4, 5, 7, 8, 10, 20].map(eggSize)).toEqual(["normal", "normal", "large", "large", "huge", "huge", "huge"]);
  });

  it("names eggs after the first element", () => {
    expect(eggName("neutral", "normal")).toBe("Common Egg");
    expect(eggName("water", "large")).toBe("Large Damp Egg");
    expect(eggName("dragon", "huge")).toBe("Huge Dragon Egg");
  });

  it("matches the wiki examples", () => {
    expect(eggOf("lamball")).toBe("Common Egg");
    expect(eggOf("pengullet")).toBe("Damp Egg"); // Water/Ice hatches from its first element
    expect(eggOf("splatterina")).toBe("Dark Egg");
    expect(eggOf("eikthyrdeer")).toBe("Large Common Egg");
    expect(eggOf("kingpaca")).toBe("Huge Common Egg");
    expect(eggOf("grizzbolt")).toBe("Huge Electric Egg");
    expect(eggOf("jetragon")).toBe("Huge Dragon Egg");
  });

  it("puts every Pal in exactly one egg group", () => {
    const groups = eggGroups();
    expect(groups.reduce((n, g) => n + g.pals.length, 0)).toBe(pals.length);
    expect(new Set(groups.map((g) => g.id)).size).toBe(groups.length);
    expect(groups.length).toBeLessThanOrEqual(27);
  });
});

describe("incubation time", () => {
  it("is 1/12, 1/2 and all of the Massive Egg setting (the numbers in the FAQ)", () => {
    expect(incubationHours("normal", 72)).toBe(6);
    expect(incubationHours("large", 72)).toBe(36);
    expect(incubationHours("huge", 72)).toBe(72);
  });

  it("halves at the ideal temperature, two thirds when very comfortable", () => {
    expect(incubationHours("huge", 72, COMFORT.ideal.speed)).toBe(36);
    expect(incubationHours("large", 72, COMFORT.comfortable.speed)).toBe(24);
    expect(incubationHours("huge", 0)).toBe(0);
  });

  it("formats durations", () => {
    expect(formatHours(incubationHours("normal", 1))).toBe("5 min");
    expect(formatHours(incubationHours("normal", 2))).toBe("10 min");
    expect(formatHours(1.5)).toBe("1 h 30 min");
    expect(formatHours(36)).toBe("36 h");
    expect(formatHours(0.001)).toBe("<1 min");
  });
});

describe("eggs guide content", () => {
  it("keeps the headings the data tables are inserted after, and an FAQ", () => {
    expect(hasPageContent("eggs")).toBe(true);
    const content = parsePageContent(readFileSync(path.join(process.cwd(), "content", "eggs.md"), "utf8"));
    const ids = content.sections.map((s) => s.id);
    expect(ids).toContain("palworld-egg-types");
    expect(ids).toContain("egg-incubation-times");
    expect(ids).toContain("which-pals-hatch-from-each-egg");
    expect(content.faq.length).toBeGreaterThanOrEqual(4);
  });
});
