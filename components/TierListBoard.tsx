"use client";

import Link from "next/link";
import { useState } from "react";
import { fmt } from "@/lib/i18n/config";
import { ElementIcon, elementColor } from "./ElementIcon";
import { useI18n } from "./I18nProvider";

export interface TierBoardPal {
  slug: string;
  name: string;
  elements: string[];
  tier: "S" | "A" | "B" | "C" | "D";
  reason: string;
}

const TIERS = ["S", "A", "B", "C", "D"] as const;

export const TIER_COLORS: Record<(typeof TIERS)[number], string> = {
  S: "#ef4444",
  A: "#f97316",
  B: "#eab308",
  C: "#22c55e",
  D: "#3b82f6",
};

/** The tier rows (S to D) with a name badge per Pal and an element filter. */
export default function TierListBoard({ pals, elements }: { pals: TierBoardPal[]; elements: string[] }) {
  const { t, href } = useI18n();
  const tl = t.tierList;
  const [element, setElement] = useState<string | null>(null);
  const shown = element ? pals.filter((p) => p.elements.includes(element)) : pals;

  const chip = (value: string | null, label: React.ReactNode, key: string) => {
    const active = element === value;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={active}
        onClick={() => setElement(value)}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
          active ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-muted hover:border-accent hover:text-foreground"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-muted">{tl.filterLabel}</span>
        <div className="flex flex-wrap gap-2">
          {chip(null, tl.all, "all")}
          {elements.map((el) =>
            chip(
              el,
              <>
                <span style={{ color: elementColor(el) }}>
                  <ElementIcon element={el} className="h-3.5 w-3.5" />
                </span>
                {t.elements[el as keyof typeof t.elements] ?? el}
              </>,
              el,
            ),
          )}
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {fmt(tl.count, { count: shown.length, total: pals.length })}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line">
        {TIERS.map((tier) => {
          const row = shown.filter((p) => p.tier === tier);
          return (
            <div key={tier} className="flex border-b border-line last:border-b-0">
              <div
                className="flex w-16 shrink-0 items-center justify-center text-3xl font-black text-white sm:w-20"
                style={{ background: TIER_COLORS[tier] }}
              >
                {tier}
              </div>
              <ul className="flex min-h-16 flex-1 flex-wrap items-center gap-2 bg-surface p-3">
                {row.length === 0 && <li className="text-sm text-muted">{tl.emptyRow}</li>}
                {row.map((p) => {
                  const c = elementColor(p.elements[0] ?? "neutral");
                  return (
                    <li key={p.slug}>
                      <Link
                        href={href(`/pals/${p.slug}/`)}
                        title={p.reason}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-bold transition hover:-translate-y-0.5"
                        style={{
                          borderColor: `color-mix(in srgb, ${c} 45%, transparent)`,
                          background: `color-mix(in srgb, ${c} 12%, transparent)`,
                        }}
                      >
                        <span className="inline-flex gap-0.5">
                          {p.elements.map((el) => (
                            <span key={el} style={{ color: elementColor(el) }}>
                              <ElementIcon element={el} className="h-3.5 w-3.5" />
                            </span>
                          ))}
                        </span>
                        {p.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
