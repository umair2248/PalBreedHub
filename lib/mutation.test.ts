import { describe, expect, it } from "vitest";
import { hasPageContent, parsePageContent } from "./content";
import {
  MUTATION_CAKES,
  averageEggsToFirst,
  chanceOfAtLeastOne,
  eggsForChance,
  expectedMutations,
  formatPercent,
  mutationPassives,
} from "./mutation";
import { readFileSync } from "node:fs";
import path from "node:path";

describe("mutation odds", () => {
  it("uses about 1% per egg, 3% with an Extravagant Vegetable Cake", () => {
    expect(MUTATION_CAKES.cake.chance).toBe(0.01);
    expect(MUTATION_CAKES.extravagant.chance).toBe(0.03);
  });

  it("gives the chance of at least one Mutated Egg", () => {
    expect(chanceOfAtLeastOne(0.01, 1)).toBeCloseTo(0.01);
    expect(chanceOfAtLeastOne(0.01, 100)).toBeCloseTo(0.634, 3);
    expect(chanceOfAtLeastOne(0.03, 100)).toBeCloseTo(0.9524, 3);
    expect(chanceOfAtLeastOne(0.01, 0)).toBe(0);
    expect(chanceOfAtLeastOne(0, 500)).toBe(0);
    expect(chanceOfAtLeastOne(1, 1)).toBe(1);
  });

  it("finds the fewest eggs for a target chance (the numbers quoted in the FAQ)", () => {
    expect([0.5, 0.9, 0.99].map((t) => eggsForChance(0.01, t))).toEqual([69, 230, 459]);
    expect([0.5, 0.9, 0.99].map((t) => eggsForChance(0.03, t))).toEqual([23, 76, 152]);
    expect(eggsForChance(0, 0.5)).toBe(Infinity);
    expect(eggsForChance(0.01, 1)).toBe(Infinity);
    expect(eggsForChance(1, 0.99)).toBe(1);
    // The count really reaches the target and one egg fewer does not
    const n = eggsForChance(0.01, 0.9);
    expect(chanceOfAtLeastOne(0.01, n)).toBeGreaterThanOrEqual(0.9);
    expect(chanceOfAtLeastOne(0.01, n - 1)).toBeLessThan(0.9);
  });

  it("averages", () => {
    expect(expectedMutations(0.03, 200)).toBeCloseTo(6);
    expect(averageEggsToFirst(0.01)).toBeCloseTo(100);
    expect(averageEggsToFirst(0)).toBe(Infinity);
  });

  it("formats percentages", () => {
    expect(formatPercent(0.01)).toBe("1%");
    expect(formatPercent(0.03)).toBe("3%");
    expect(formatPercent(0.005)).toBe("0.5%");
    expect(formatPercent(0.634)).toBe("63.4%");
    expect(formatPercent(0.2)).toBe("20%");
    expect(formatPercent(0.9999)).toBe(">99.9%");
    expect(formatPercent(0.0001)).toBe("<0.1%");
    expect(formatPercent(0)).toBe("0%");
  });
});

describe("mutation guide content", () => {
  it("lists the five mutation-only passives from the game data", () => {
    expect(mutationPassives().map((p) => p.name).sort()).toEqual(["Babysitter", "Heavily Armored", "Idiosyncratic", "Immortality", "Sky Strider"]);
  });

  it("keeps the headings the data tables are inserted after, and an FAQ", () => {
    expect(hasPageContent("mutations")).toBe(true);
    const content = parsePageContent(readFileSync(path.join(process.cwd(), "content", "mutations.md"), "utf8"));
    const ids = content.sections.map((s) => s.id);
    expect(ids).toContain("mutation-chance-per-egg");
    expect(ids).toContain("mutation-only-passive-skills");
    expect(content.faq.length).toBeGreaterThanOrEqual(4);
  });
});
