"use client";

import { useId, useState } from "react";
import {
  MUTATION_CAKES,
  averageEggsToFirst,
  chanceOfAtLeastOne,
  eggsForChance,
  expectedMutations,
  formatPercent,
  type MutationCake,
} from "../lib/mutation";

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-surface-2 px-3 text-base font-normal text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15";

type CakeChoice = MutationCake | "custom";

const TARGETS = [0.5, 0.9, 0.99];

function formatCount(n: number): string {
  if (!Number.isFinite(n)) return "–";
  return n.toLocaleString("en-US", { maximumFractionDigits: n < 10 ? 2 : 1 });
}

/** Whole number from a text field, clamped to [min, max]; empty or invalid input gives min */
function toInt(value: string, min: number, max: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
}

/**
 * Mutation calculator: pick the cake (or a custom per-egg chance) and how many eggs you will hatch,
 * and see the chance of at least one Mutated Egg and how many eggs you need for 50/90/99%.
 */
export default function MutationCalculator() {
  const id = useId();
  const [cake, setCake] = useState<CakeChoice>("cake");
  const [custom, setCustom] = useState("1");
  const [farms, setFarms] = useState("1");
  const [eggsPerFarm, setEggsPerFarm] = useState("50");

  const customPct = Math.min(100, Math.max(0, Number(custom) || 0));
  const p = cake === "custom" ? customPct / 100 : MUTATION_CAKES[cake].chance;
  const eggs = toInt(farms, 1, 100) * toInt(eggsPerFarm, 1, 100000);
  const chance = chanceOfAtLeastOne(p, eggs);

  const choices: { value: CakeChoice; label: string; note: string }[] = [
    ...(Object.keys(MUTATION_CAKES) as MutationCake[]).map((key) => ({
      value: key,
      label: MUTATION_CAKES[key].label,
      note: `about ${formatPercent(MUTATION_CAKES[key].chance)} per egg`,
    })),
    { value: "custom", label: "Custom chance", note: "your own % per egg" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" data-testid="mutation-calculator">
      <form className="panel flex flex-col gap-5 p-5" onSubmit={(e) => e.preventDefault()} aria-label="Mutation calculator settings">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-bold uppercase tracking-widest text-accent">1. Cake in the Breeding Farm</legend>
          {choices.map((c) => (
            <label
              key={c.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                cake === c.value ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"
              }`}
            >
              <input
                type="radio"
                name={`${id}-cake`}
                value={c.value}
                checked={cake === c.value}
                onChange={() => setCake(c.value)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span className="flex flex-col">
                <span className="font-semibold">{c.label}</span>
                <span className="text-sm text-muted">{c.note}</span>
              </span>
            </label>
          ))}
          {cake === "custom" && (
            <label className="mt-1 flex flex-col gap-1 text-sm font-semibold text-muted">
              Mutation chance per egg (%)
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step={0.1}
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                className={inputClass}
              />
            </label>
          )}
        </fieldset>

        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-bold uppercase tracking-widest text-accent">2. How many eggs</legend>
          <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
            Breeding Farms
            <input type="number" inputMode="numeric" min={1} max={100} value={farms} onChange={(e) => setFarms(e.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
            Eggs from each farm
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              value={eggsPerFarm}
              onChange={(e) => setEggsPerFarm(e.target.value)}
              className={inputClass}
            />
          </label>
          <p className="text-sm text-muted sm:col-span-2">
            Total: <strong className="text-foreground">{eggs.toLocaleString("en-US")}</strong> eggs. A Vegetable Cake lays 2 eggs at once, so count both.
          </p>
        </fieldset>
      </form>

      <section className="panel flex flex-col gap-5 p-5" aria-live="polite" aria-label="Mutation odds">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-bold uppercase tracking-widest text-accent">Chance of at least one Mutated Egg</h3>
          <p className="text-5xl font-black tracking-tight" data-testid="mutation-chance">
            {formatPercent(chance)}
          </p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div className="btn-primary h-full rounded-full transition-[width]" style={{ width: `${Math.min(100, chance * 100)}%` }} />
          </div>
          <p className="mt-1 text-sm text-muted">
            From {eggs.toLocaleString("en-US")} eggs at {formatPercent(p)} each.
          </p>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <dt className="text-sm text-muted">Mutated eggs on average</dt>
            <dd className="text-2xl font-black" data-testid="mutation-expected">
              {formatCount(expectedMutations(p, eggs))}
            </dd>
          </div>
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <dt className="text-sm text-muted">Eggs per mutation on average</dt>
            <dd className="text-2xl font-black">{formatCount(averageEggsToFirst(p))}</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold">Eggs you need for a mutation</h3>
          <ul className="grid gap-2 sm:grid-cols-3">
            {TARGETS.map((target) => (
              <li key={target} className="flex flex-col rounded-xl border border-line p-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">{formatPercent(target)} chance</span>
                <span className="text-xl font-black">{formatCount(eggsForChance(p, target))}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted">
          Each egg rolls on its own, so a long dry streak does not make the next egg more likely to mutate. Pocketpair has not published the exact
          rate; these odds use the community-tested values for Palworld 1.0.
        </p>
      </section>
    </div>
  );
}
