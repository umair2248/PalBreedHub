import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parsePalContent } from "./content";
import { SUB_TIER_LISTS, subTierEntries, subTierListContent, subTierListPath, subTierListUpdated, type SubTierListKey } from "./sub-tier-lists";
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

describe("sub tier lists", () => {
  const keys = Object.keys(SUB_TIER_LISTS) as SubTierListKey[];

  it("has short, unique titles and descriptions for search results", () => {
    const lists = Object.values(SUB_TIER_LISTS);
    expect(new Set(lists.map((l) => l.slug)).size).toBe(lists.length);
    expect(new Set(lists.map((l) => l.title)).size).toBe(lists.length);
    for (const l of lists) {
      expect(l.title.length, l.slug).toBeLessThanOrEqual(60);
      expect(l.description.length, l.slug).toBeGreaterThan(70);
      expect(l.description.length, l.slug).toBeLessThanOrEqual(160);
      expect(subTierListPath(l)).toMatch(/^\/tier-list\/[a-z-]+\/$/);
    }
  });

  it.each(keys)("%s: lists every Pal once with a reason and explains S tier", (key) => {
    const list = subTierEntries(key);
    const slugs = list.map((e) => e.pal.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const e of list) expect(e.reason.trim(), e.pal.name).not.toBe("");
    expect(tierEntries("S", list).length).toBeGreaterThan(0);
    for (const e of tierEntries("S", list)) expect(e.reason.length, e.pal.name).toBeGreaterThan(80);
    expect(subTierListUpdated(key)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it.each(keys)("%s: has page text with an intro and an FAQ", (key) => {
    const file = path.join(process.cwd(), "content", `${subTierListContent(SUB_TIER_LISTS[key])}.md`);
    const content = parsePalContent(readFileSync(file, "utf8"));
    expect(content.introHtml).toBeTruthy();
    expect(content.faq.length).toBeGreaterThanOrEqual(3);
  });

  it("only puts Pals with level 7+ work in base-work S tier", () => {
    for (const e of tierEntries("S", subTierEntries("baseWork"))) {
      if (e.pal.slug === "anubis") continue; // ranked for being easy to breed early
      expect(Math.max(...Object.values(e.pal.workSuitability)), e.pal.name).toBeGreaterThanOrEqual(7);
    }
  });
});
