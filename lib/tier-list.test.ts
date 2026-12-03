import { describe, expect, it } from "vitest";
import tierData from "../data/tier-list.json";
import { TIER_LIST_TIERS, tierEntries, tierList, tierListElements } from "./tier-list";

describe("tier list data", () => {
  it("only uses the five tiers", () => {
    for (const key of Object.keys(tierData.tiers)) expect(TIER_LIST_TIERS).toContain(key);
  });

  it("lists every Pal once", () => {
    const slugs = tierList.map((e) => e.pal.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("explains every S-tier pick", () => {
    expect(tierEntries("S").length).toBeGreaterThan(0);
    for (const e of tierEntries("S")) expect(e.reason.length, e.pal.name).toBeGreaterThan(80);
  });

  it("gives every Pal a reason", () => {
    for (const e of tierList) expect(e.reason.trim(), e.pal.name).not.toBe("");
  });

  it("has a valid update date", () => {
    expect(tierData.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("lists the elements of ranked Pals", () => {
    expect(tierListElements()).toContain("dragon");
  });
});
