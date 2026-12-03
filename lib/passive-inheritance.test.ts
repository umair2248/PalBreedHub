import { describe, expect, it } from "vitest";
import { eggsPerSuccess, formatChance, inheritanceOdds } from "./passive-inheritance";

describe("inheritanceOdds", () => {
  it("always passes down a single pooled passive", () => {
    const odds = inheritanceOdds(["A"], [], ["A"]);
    expect(odds.poolSize).toBe(1);
    expect(odds.all).toBeCloseTo(1);
    // .4*.4 + .3*.7 + .2*.9 + .1*1: no random passive may be added
    expect(odds.exact).toBeCloseTo(0.65);
  });

  it("counts a passive both parents have only once", () => {
    expect(inheritanceOdds(["A", "B"], ["B", "A"], ["A", "B"])).toEqual(inheritanceOdds(["A"], ["B"], ["A", "B"]));
    expect(inheritanceOdds(["A", "B"], ["A"], ["A", "B"]).poolSize).toBe(2);
  });

  it("needs an inherit roll of 2+ for two passives", () => {
    const odds = inheritanceOdds(["A"], ["B"], ["A", "B"]);
    expect(odds.all).toBeCloseTo(0.6);
    expect(odds.exact).toBeCloseTo(0.3 * 0.7 + 0.2 * 0.9 + 0.1);
  });

  it("gives 10% for a clean 4-passive pool", () => {
    const odds = inheritanceOdds(["A", "B"], ["C", "D"], ["A", "B", "C", "D"]);
    expect(odds.all).toBeCloseTo(0.1);
    expect(odds.exact).toBeCloseTo(0.1);
  });

  it("drops sharply with unwanted passives in the pool", () => {
    const odds = inheritanceOdds(["A", "B", "C", "D"], ["E", "F", "G", "H"], ["A", "B", "C", "D"]);
    expect(odds.all).toBeCloseTo(0.1 / 70);
    expect(inheritanceOdds(["A", "B", "C", "D"], [], ["A"]).all).toBeCloseTo(0.5);
  });

  it("is 0 when nothing is wanted or a wanted passive isn't on a parent", () => {
    expect(inheritanceOdds(["A"], ["B"], []).all).toBe(0);
    expect(inheritanceOdds(["A"], ["B"], ["Z"]).all).toBe(0);
    expect(inheritanceOdds([], [], ["A"]).exact).toBe(0);
  });

  it("never gives exact above all", () => {
    const ids = ["A", "B", "C", "D", "E", "F"];
    for (let w = 1; w <= 4; w++) {
      const odds = inheritanceOdds(ids.slice(0, 3), ids.slice(3), ids.slice(0, w));
      expect(odds.exact).toBeLessThanOrEqual(odds.all + 1e-12);
    }
  });
});

describe("formatting", () => {
  it("formats chances", () => {
    expect(formatChance(0.6)).toBe("60%");
    expect(formatChance(0.042)).toBe("4.2%");
    expect(formatChance(0.01)).toBe("1%");
    expect(formatChance(0.1 / 70)).toBe("0.14%");
    expect(formatChance(0)).toBe("0%");
  });

  it("turns a chance into eggs per success", () => {
    expect(eggsPerSuccess(0.1)).toBe(10);
    expect(eggsPerSuccess(0.65)).toBe(2);
    expect(eggsPerSuccess(1)).toBe(1);
    expect(eggsPerSuccess(0)).toBeNull();
  });
});
