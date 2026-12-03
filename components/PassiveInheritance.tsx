"use client";

// Optional "Passive skills" section of the breeding calculator. Loaded lazily by BreedingCalculator
// the first time it's opened, so the passive data stays out of the main calculator bundle.

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { fmt } from "../lib/i18n/config";
import { MAX_PASSIVES, eggsPerSuccess, formatChance, inheritanceOdds } from "../lib/passive-inheritance";
import { TIERS, passives, tierColor, type Passive } from "../lib/passives";
import { useI18n } from "./I18nProvider";

const byId = new Map(passives.map((p) => [p.id, p]));

const selectClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-foreground outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15 disabled:opacity-60";

function PassiveChip({
  passive,
  onClick,
  label,
  active = true,
  pressed,
}: {
  passive: Passive;
  onClick: () => void;
  label: string;
  active?: boolean;
  pressed?: boolean;
}) {
  const color = tierColor(passive.tier);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={passive.effect}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold transition hover:opacity-80 ${
        active ? "" : "line-through opacity-50"
      }`}
      style={{ color, borderColor: color, background: `color-mix(in srgb, ${color} ${active ? 12 : 4}%, transparent)` }}
    >
      {passive.name}
      {pressed === undefined && <span aria-hidden="true">×</span>}
    </button>
  );
}

function ParentPassives({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const full = value.length >= MAX_PASSIVES;
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface-2 p-3">
      <label htmlFor={id} className="text-sm font-semibold">
        {fmt(t.inherit.parentPassives, { parent: label })}{" "}
        <span className="font-normal text-muted">
          ({value.length}/{MAX_PASSIVES})
        </span>
      </label>
      <select
        id={id}
        className={selectClass}
        value=""
        disabled={full}
        onChange={(e) => {
          if (e.target.value) onChange([...value, e.target.value]);
        }}
      >
        <option value="">{full ? t.inherit.full : t.inherit.add}</option>
        {TIERS.map((tier) => (
          <optgroup key={tier} label={t.passives.tiers[tier]}>
            {passives
              .filter((p) => p.tier === tier && !value.includes(p.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((pid) => {
            const p = byId.get(pid)!;
            return (
              <PassiveChip
                key={pid}
                passive={p}
                label={fmt(t.inherit.remove, { name: p.name })}
                onClick={() => onChange(value.filter((x) => x !== pid))}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function Result({ label, chance }: { label: string; chance: number }) {
  const { t } = useI18n();
  const eggs = eggsPerSuccess(chance);
  return (
    <div className="flex flex-col gap-0.5 rounded-xl border border-line bg-surface p-3">
      <span className="text-xs font-semibold text-muted">{label}</span>
      <span className="text-2xl font-extrabold text-accent" data-testid="inherit-chance">
        {formatChance(chance)}
      </span>
      {eggs && <span className="text-xs text-muted">{fmt(t.inherit.eggs, { count: eggs.toLocaleString() })}</span>}
    </div>
  );
}

export default function PassiveInheritance() {
  const { t, href } = useI18n();
  const it = t.inherit;
  const [parentA, setParentA] = useState<string[]>([]);
  const [parentB, setParentB] = useState<string[]>([]);
  // Passives whose default "wanted" state was flipped (negatives start unwanted, everything else wanted)
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const [showHow, setShowHow] = useState(false);
  const howId = useId();

  const pool = useMemo(() => [...new Set([...parentA, ...parentB])].map((id) => byId.get(id)!), [parentA, parentB]);
  const isWanted = (p: Passive) => (p.tier !== "negative") !== flipped.has(p.id);
  const wanted = pool.filter(isWanted).map((p) => p.id);
  const odds = inheritanceOdds(parentA, parentB, wanted);
  const unwanted = pool.length - wanted.length;

  function toggle(pid: string) {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) next.delete(pid);
      else next.add(pid);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-gold px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-gold">
          {it.estimate}
        </span>
        <p className="flex-1 text-sm text-muted">{it.intro}</p>
        <button
          type="button"
          onClick={() => setShowHow((v) => !v)}
          aria-expanded={showHow}
          aria-controls={howId}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-accent transition hover:bg-surface-hover"
        >
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-xs font-bold"
          >
            ?
          </span>
          {it.howTitle}
        </button>
      </div>

      {showHow && (
        <div id={howId} role="note" className="rounded-xl border border-line bg-surface-2 p-4 text-sm leading-relaxed">
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>{it.how1}</li>
            <li>{it.how2}</li>
            <li>{it.how3}</li>
            <li>{it.how4}</li>
          </ol>
          <p className="mt-2 text-xs text-muted">{it.howNote}</p>
          <Link href={href("/breeding-guide/#passing-down-passive-skills")} className="mt-2 inline-block text-xs font-semibold text-accent hover:underline">
            {it.guideLink}
          </Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <ParentPassives label={t.calc.parent1} value={parentA} onChange={setParentA} />
        <ParentPassives label={t.calc.parent2} value={parentB} onChange={setParentB} />
      </div>

      {pool.length === 0 ? (
        <p className="text-sm text-muted">{it.pickPassives}</p>
      ) : (
        <div className="flex flex-col gap-3 border-t border-line pt-4" aria-live="polite">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">{it.wantTitle}</span>
            <span className="text-xs text-muted">{it.wantHint}</span>
            <div className="flex flex-wrap gap-1.5">
              {pool.map((p) => (
                <PassiveChip
                  key={p.id}
                  passive={p}
                  active={isWanted(p)}
                  pressed={isWanted(p)}
                  label={p.name}
                  onClick={() => toggle(p.id)}
                />
              ))}
            </div>
          </div>

          {wanted.length === 0 ? (
            <p className="text-sm text-muted">{it.pickWanted}</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Result label={fmt(it.allLabel, { count: wanted.length })} chance={odds.all} />
              <Result label={it.exactLabel} chance={odds.exact} />
            </div>
          )}

          {unwanted > 0 && wanted.length > 0 && <p className="text-xs text-muted">{fmt(it.unwantedTip, { count: unwanted })}</p>}

          <button
            type="button"
            onClick={() => {
              setParentA([]);
              setParentB([]);
              setFlipped(new Set());
            }}
            className="w-fit self-end rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition hover:bg-surface-hover hover:text-foreground"
          >
            <span aria-hidden="true">↺</span> {it.clear}
          </button>
        </div>
      )}
    </div>
  );
}
