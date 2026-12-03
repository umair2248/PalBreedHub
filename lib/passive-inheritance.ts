// Estimated passive skill inheritance odds for one egg, using the community-datamined Palworld rules
// (palworld.wiki.gg "Breeding"). Not official numbers, so the UI labels the result as an estimate.
//
// 1. The parents' passives are pooled with duplicates removed.
// 2. Inherit roll X (1-4: 40/30/20/10%). The child gets min(X, pool size) passives picked at random from the pool.
// 3. Random roll Y (same odds). If Y > X, the child also gets Y - X random passives.
//
// Random passives can't be most top-tier skills and only rarely match one you want, so they are counted as
// "extra" passives and never as a wanted one. That makes the numbers slightly conservative.

/** Chance of rolling 1, 2, 3 or 4 (index 0-3), used for both the inherit and the random roll */
export const ROLL_ODDS = [0.4, 0.3, 0.2, 0.1] as const;

export const MAX_PASSIVES = 4;

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return result;
}

/** Chance that the random roll adds nothing after an inherit roll of x: P(Y <= x) */
function noRandomExtra(x: number): number {
  return ROLL_ODDS.slice(0, x).reduce((sum, p) => sum + p, 0);
}

export interface InheritanceOdds {
  /** Passives in the combined pool (duplicates removed) */
  poolSize: number;
  /** Chance the child gets every wanted passive (other passives may come along) */
  all: number;
  /** Chance the child gets exactly the wanted passives and nothing else */
  exact: number;
}

/**
 * Odds for one egg. `parentA` and `parentB` are passive ids (up to 4 each), `wanted` the ids you want on the child.
 * Wanted ids that neither parent has make both chances 0.
 */
export function inheritanceOdds(parentA: string[], parentB: string[], wanted: string[]): InheritanceOdds {
  const pool = new Set([...parentA, ...parentB]);
  const want = new Set(wanted);
  const n = pool.size;
  const w = want.size;
  if (w === 0 || n === 0 || [...want].some((id) => !pool.has(id))) {
    return { poolSize: n, all: 0, exact: 0 };
  }

  let all = 0;
  let exact = 0;
  ROLL_ODDS.forEach((pX, i) => {
    const x = i + 1;
    const k = Math.min(x, n);
    // k passives are drawn from n; the w wanted ones must all be among them
    all += (pX * choose(n - w, k - w)) / choose(n, k);
    if (k === w) exact += (pX / choose(n, w)) * noRandomExtra(x);
  });
  return { poolSize: n, all, exact };
}

/** "1 in 8"-style number of eggs for a chance, or null for 0 */
export function eggsPerSuccess(chance: number): number | null {
  return chance > 0 ? Math.max(1, Math.round(1 / chance)) : null;
}

/** Percentage with a sensible number of decimals: 41%, 4.2%, 0.42% */
export function formatChance(chance: number): string {
  const pct = chance * 100;
  if (pct === 0) return "0%";
  if (pct >= 10) return `${Math.round(pct)}%`;
  if (pct >= 1) return `${pct.toFixed(1).replace(/\.0$/, "")}%`;
  return `${pct.toPrecision(2)}%`;
}
