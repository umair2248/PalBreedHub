// Builds data/passives.json: every passive skill a Pal can have in Palworld 1.0.
//
// Source (MIT licensed, read from the game's DT_PassiveSkill table on the dedicated server):
//   - GGarnize/palworld-knowledge: data/passive-skills.json (names, rank, effect values, where each
//     skill can roll) and data/pals.json (natural passives each Pal always has)
// It's the same dataset and Steam build as data/pals.json.
//
// Kept: passives that can roll on Pals (normal, Lucky, mutated or World Tree Pals) plus passives that
// a Pal in data/pals.json always has. Weapon, armor and accessory passives are left out.
//
// Usage: npm run data:passives

import { readFile, writeFile } from "node:fs/promises";

const KNOWLEDGE = "https://raw.githubusercontent.com/GGarnize/palworld-knowledge/HEAD/data";
const PALS_FILE = new URL("../data/pals.json", import.meta.url);
const OUT_FILE = new URL("../data/passives.json", import.meta.url);

// The rank icon shown in-game, from best to worst
const TIERS = { 5: "legendary", 4: "diamond", 3: "gold", 2: "silver", 1: "bronze" };

// Rarely rolled: lotteryWeight 5 against the usual 100
const RARE_WEIGHT = 10;

const ELEMENTS = {
  Normal: "Neutral",
  Fire: "Fire",
  Water: "Water",
  Electricity: "Electric",
  Leaf: "Grass",
  Ice: "Ice",
  Earth: "Ground",
  Dark: "Dark",
  Dragon: "Dragon",
};

// Effect type -> category, label and whether a higher value is better.
// "flag" effects have no number (the game stores 0 or 100 for them).
const STATS = {
  ShotAttack: { category: "combat", label: "Attack" },
  Defense: { category: "combat", label: "Defense" },
  MaxHP: { category: "combat", label: "Max HP" },
  LifeSteal: { category: "combat", label: "Life steal (of damage dealt)" },
  ActiveSkillCoolTime_Decrease: { category: "combat", label: "Active skill cooldown", invert: true },
  AutoHPRegeneRate: { category: "combat", label: "HP regeneration" },
  ReloadSpeedUp: { category: "combat", label: "Reload speed" },
  NonKilling: { category: "combat", flag: "Never brings a target below 1 HP" },
  LeanBackInvalid_ForPassiveSkill: { category: "combat", flag: "Immune to flinch" },
  KnockbackInvalid_ForPassiveSkill: { category: "combat", flag: "Immune to knockback" },
  ExplosionResist: { category: "combat", flag: "Immune to explosion damage" },
  ResistAdditionalEffect_Burn: { category: "combat", flag: "Immune to burn" },
  ResistAdditionalEffect_Poison: { category: "combat", flag: "Immune to poison" },
  CraftSpeed: { category: "work", label: "Work speed" },
  Mining: { category: "work", label: "Mining efficiency" },
  Logging: { category: "work", label: "Logging efficiency" },
  FullStomatch_Decrease: { category: "work", label: "Hunger drain", lowerIsBetter: true },
  Sanity_Decrease: { category: "work", label: "SAN drain", lowerIsBetter: true },
  BreedSpeed: { category: "work", label: "Breeding speed at a Breeding Farm" },
  BreedSpeed_InBaseCamp: { category: "work", label: "Egg production speed at base" },
  PalEggHatchingSpeed: { category: "work", label: "Egg incubation speed at base" },
  WorkSuitabilityAddRank_MonsterFarm: { category: "work", label: "Farming work level", flat: true },
  Nocturnal: { category: "work", flag: "Doesn't sleep, works through the night" },
  NightOwl: { category: "work", flag: "Naps during the day (nocturnal)", bad: true },
  MoveSpeed: { category: "movement", label: "Movement speed" },
  SwimSpeed: { category: "movement", label: "Swim speed" },
  PalSP_Increase: { category: "movement", label: "Max stamina (mounts only)" },
  RideJumpCount_Increase: { category: "movement", label: "Mounted jumps", flat: true },
  PlayerSP_DecreaseRate: { category: "movement", label: "Stamina use", lowerIsBetter: true },
  ShopSellPrice_Money_Increase: { category: "utility", label: "Item sell price" },
  ShopBuyPrice_Money_Increase: { category: "utility", label: "Item buy price", lowerIsBetter: true },
  SelfDeathAddItemDrop: { category: "utility", label: "Item drops from this Pal" },
  WorldTreeDecayImmunity: { category: "utility", flag: "World Tree resources don't vanish when approached" },
};

for (const [game, name] of Object.entries(ELEMENTS)) {
  STATS[`ElementBoost_${game}`] = { category: "combat", label: `${name} damage dealt` };
  STATS[`ElementResist_${game}`] = { category: "combat", label: `${name} damage taken`, invert: true };
}

// Where the computed category reads wrong: Lucky boosts attack and defense as much as work speed
const CATEGORY_OVERRIDES = { Rare: "combat" };

const TARGETS = { ToSelf: "pal", ToTrainer: "player", ToSelfAndTrainer: "palAndPlayer", ToBuildObject: "base" };

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");

/** One effect as readable English, e.g. "Attack +30%" or "Player mining efficiency +25%". */
function effectText(effect, stat) {
  if (stat.flag) return stat.flag;
  // "invert" stats store a reduction as a positive number (cooldown -30% is stored as 30)
  const value = stat.invert ? -effect.value : effect.value;
  const label =
    effect.target === "ToTrainer"
      ? `Player ${/^[A-Z]{2}/.test(stat.label) ? stat.label : stat.label.charAt(0).toLowerCase() + stat.label.slice(1)}`
      : effect.target === "ToSelfAndTrainer" && !stat.flag
        ? `${stat.label} (Pal and player)`
        : stat.label;
  return `${label} ${signed(value)}${stat.flat ? "" : "%"}`;
}

/** How good an effect is for the Pal's owner: positive = helps, negative = hurts. */
function goodness(effect, stat) {
  if (stat.flag) return stat.bad ? -1 : 1;
  const value = stat.invert ? -effect.value : effect.value;
  return stat.lowerIsBetter || stat.invert ? -value : value;
}

/** The category of the effect that helps most (or, for purely negative passives, hurts most). */
function categoryOf(effects) {
  const scored = effects.map(({ effect, stat }) => ({ stat, score: goodness(effect, stat) }));
  const best = scored.reduce((a, b) => (b.score > a.score ? b : a));
  if (best.score > 0) return best.stat.category;
  return scored.reduce((a, b) => (Math.abs(b.score) > Math.abs(a.score) ? b : a)).stat.category;
}

const [skills, knowledgePals, build, ours] = await Promise.all([
  getJson(`${KNOWLEDGE}/passive-skills.json`),
  getJson(`${KNOWLEDGE}/pals.json`),
  getJson(`${KNOWLEDGE}/build.json`),
  readFile(PALS_FILE, "utf8").then(JSON.parse),
]);

// Natural passives of the Pals on this site
const ourPals = new Map(ours.pals.map((p) => [p.id, p]));
const naturalPals = new Map();
for (const pal of knowledgePals) {
  if (!ourPals.has(pal.id)) continue;
  for (const id of pal.naturalPassives ?? []) {
    const { slug, name } = ourPals.get(pal.id);
    naturalPals.set(id, [...(naturalPals.get(id) ?? []), { slug, name }]);
  }
}

const errors = [];
const passives = [];

for (const skill of skills) {
  const a = skill.availability;
  const rolls = a.pal || a.rarePal || a.mutationPal || a.worldTreePal;
  const natural = naturalPals.get(skill.id) ?? [];
  if (skill.category !== "SortDisplayable" || (!rolls && natural.length === 0)) continue;

  const name = skill.name?.enUS?.trim();
  if (!name) {
    errors.push(`${skill.id}: no English name`);
    continue;
  }

  const effects = skill.effects.map((effect) => {
    const stat = STATS[effect.type];
    if (!stat) errors.push(`${skill.id}: unknown effect type ${effect.type} (add it to STATS)`);
    if (!TARGETS[effect.target]) errors.push(`${skill.id}: unknown effect target ${effect.target}`);
    return { effect, stat: stat ?? { category: "utility", label: effect.type } };
  });
  if (effects.length === 0) errors.push(`${skill.id}: no effects`);

  const obtain = [];
  if (a.pal) obtain.push(skill.lotteryWeight < RARE_WEIGHT ? "rareRoll" : "randomRoll");
  if (a.rarePal) obtain.push("luckyPal");
  if (a.mutationPal) obtain.push("mutatedPal");
  if (a.worldTreePal) obtain.push("worldTreePal");
  if (natural.length > 0) obtain.push("natural");

  passives.push({
    id: skill.id,
    slug: slugify(name),
    name,
    rank: skill.rank,
    tier: TIERS[skill.rank] ?? "negative",
    category: CATEGORY_OVERRIDES[skill.id] ?? categoryOf(effects),
    effect: effects.map(({ effect, stat }) => effectText(effect, stat)).join(", "),
    effects: effects.map(({ effect }) => ({ type: effect.type, value: effect.value, target: TARGETS[effect.target] })),
    obtain,
    naturalPals: natural.sort((x, y) => x.name.localeCompare(y.name)),
  });
}

// No duplicates: the page uses the id as a React key and the slug as an anchor
for (const field of ["id", "slug", "name"]) {
  const seen = new Set();
  for (const p of passives) {
    if (seen.has(p[field])) errors.push(`duplicate ${field}: ${p[field]}`);
    seen.add(p[field]);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

passives.sort((x, y) => y.rank - x.rank || x.name.localeCompare(y.name));

const data = {
  meta: {
    game: "Palworld",
    steamBuildId: build.steamBuildId,
    extractedAt: build.generatedAtUtc,
    generatedAt: new Date().toISOString(),
    count: passives.length,
    sources: [
      {
        name: "palworld-knowledge",
        url: "https://github.com/GGarnize/palworld-knowledge",
        license: "MIT, Copyright (c) 2026 GGarnize",
      },
    ],
    notice: "Palworld and all passive skill names are the property of Pocketpair, Inc.",
  },
  passives,
};

await writeFile(OUT_FILE, `${JSON.stringify(data, null, 2)}\n`);
const byTier = Object.groupBy(passives, (p) => p.tier);
console.log(
  `Wrote ${passives.length} passives (build ${build.steamBuildId}): ` +
    Object.entries(byTier)
      .map(([tier, list]) => `${list.length} ${tier}`)
      .join(", "),
);
