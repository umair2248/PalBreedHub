import { describe, expect, it } from "vitest";
import { pals } from "./breeding";
import { CATEGORIES, TIERS, passives, tierCounts } from "./passives";

const TIER_RANKS = { legendary: [5], diamond: [4], gold: [3], silver: [2], bronze: [1], negative: [-1, -2, -3] };

describe("passive skills data", () => {
  it("has no duplicate ids, slugs or names", () => {
    for (const field of ["id", "slug", "name"] as const) {
      expect(new Set(passives.map((p) => p[field])).size, field).toBe(passives.length);
    }
  });

  it("gives every passive a tier that matches its rank, a category and an effect", () => {
    for (const p of passives) {
      expect(TIER_RANKS[p.tier], p.name).toContain(p.rank);
      expect(CATEGORIES, p.name).toContain(p.category);
      expect(p.effect, p.name).not.toBe("");
      expect(p.obtain.length, p.name).toBeGreaterThan(0);
    }
  });

  it("only links natural passives to Pals that exist", () => {
    const slugs = new Set(pals.map((p) => p.slug));
    for (const p of passives) for (const pal of p.naturalPals) expect(slugs.has(pal.slug), pal.slug).toBe(true);
  });

  it("covers every tier and the well-known passives with their exact values", () => {
    const counts = tierCounts();
    for (const tier of TIERS) expect(counts[tier], tier).toBeGreaterThan(0);
    const byName = Object.fromEntries(passives.map((p) => [p.name, p]));
    expect(byName["Remarkable Craftsmanship"]).toMatchObject({ tier: "diamond", category: "work", effect: "Work speed +75%" });
    expect(byName["Demon God"]).toMatchObject({ tier: "diamond", effect: "Attack +30%, Defense +5%" });
    expect(byName["Lucky"].obtain).toEqual(["luckyPal"]);
    expect(byName["Legend"].naturalPals.map((p) => p.slug)).toContain("jetragon");
  });

  it("is sorted best tier first", () => {
    const ranks = passives.map((p) => p.rank);
    expect(ranks).toEqual([...ranks].sort((a, b) => b - a));
  });
});
