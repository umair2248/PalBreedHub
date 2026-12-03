import { describe, expect, it } from "vitest";
import { getBestWorkers } from "./best-combos";
import { PASSIVE_GUIDES, passiveGuidePath, topTierPassives, workSpeed, workSpeedBoosts, workSpeedPenalties } from "./passive-guides";
import { passives } from "./passives";

const byName = (name: string) => passives.find((p) => p.name === name)!;

describe("passive guides", () => {
  it("has short, unique titles and descriptions for search results", () => {
    const guides = Object.values(PASSIVE_GUIDES);
    expect(new Set(guides.map((g) => g.slug)).size).toBe(guides.length);
    for (const g of guides) {
      expect(g.title.length).toBeLessThanOrEqual(60);
      expect(g.description.length).toBeGreaterThan(70);
      expect(g.description.length).toBeLessThanOrEqual(160);
      expect(passiveGuidePath(g)).toMatch(/^\/passive-skills\/[a-z-]+\/$/);
    }
  });

  it("reads work speed from the effects", () => {
    expect(workSpeed(byName("Remarkable Craftsmanship"))).toBe(75);
    expect(workSpeed(byName("Musclehead"))).toBe(-50);
    expect(workSpeed(byName("Demon God"))).toBe(0);
  });

  it("ranks work speed boosts biggest first and penalties worst first", () => {
    const boosts = workSpeedBoosts();
    expect(boosts.map((p) => p.name).slice(0, 3)).toEqual(["Demon’s Hand", "Remarkable Craftsmanship", "Artisan"]);
    expect(boosts.every((p) => workSpeed(p) > 0)).toBe(true);
    const penalties = workSpeedPenalties();
    expect(penalties[0].name).toBe("Musclehead");
    expect(penalties.every((p) => workSpeed(p) < 0)).toBe(true);
  });

  it("lists every Diamond and Legendary passive, rare rolls first", () => {
    const top = topTierPassives();
    expect(top.length).toBe(passives.filter((p) => p.tier === "diamond" || p.tier === "legendary").length);
    expect(top[0].obtain).toContain("rareRoll");
    expect(top.at(-1)!.obtain).toContain("worldTreePal");
  });

  it("picks the best Handiwork Pals that can be bred", () => {
    const crafters = getBestWorkers("handiwork", 9);
    expect(crafters).toHaveLength(9);
    expect(crafters[0].child.name).toBe("Solenne");
    for (let i = 1; i < crafters.length; i++) expect(crafters[i - 1].work!.level).toBeGreaterThanOrEqual(crafters[i].work!.level);
    for (const c of crafters) expect(c.pairs.length).toBeGreaterThan(0);
    if (process.env.PRINT_CRAFTERS) {
      for (const c of crafters) console.log(c.work!.level, c.child.name, c.child.rarity, c.pairs.map((p) => `${p.parentA.name}+${p.parentB.name}`).join(" | "));
    }
  });
});
