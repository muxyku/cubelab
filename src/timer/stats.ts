export type Penalty = 0 | 2 | "DNF";

export interface Solve {
  id: number;
  ms: number;
  penalty: Penalty;
  scramble: string;
  ts: number;
  mode?: string;
}

/** Time in ms including penalties; DNF is Infinity. */
export const effective = (s: Solve): number => (s.penalty === "DNF" ? Infinity : s.ms + (s.penalty === 2 ? 2000 : 0));

export function formatMs(ms: number | null, penalty: Penalty = 0): string {
  if (ms === null) return "n/a";
  if (!Number.isFinite(ms) || penalty === "DNF") return "DNF";
  const total = Math.round(ms / 10) / 100; // seconds, 2 dp
  const m = Math.floor(total / 60);
  const s = (total - m * 60).toFixed(2);
  const body = m > 0 ? `${m}:${s.padStart(5, "0")}` : s;
  return penalty === 2 ? `${body}+` : body;
}

/** WCA-style trimmed mean: drop the best and worst 5% (at least one each). Returns Infinity for DNF. */
export function trimmedMean(times: number[]): number {
  const n = times.length;
  const trim = Math.max(1, Math.ceil(n * 0.05));
  const dnfs = times.filter((t) => !Number.isFinite(t)).length;
  if (dnfs > trim) return Infinity;
  const sorted = [...times].sort((a, b) => a - b);
  const kept = sorted.slice(trim, n - trim);
  return kept.reduce((a, b) => a + b, 0) / kept.length;
}

/** Average of the last n solves, or null if there are fewer than n. */
export function currentAo(solves: Solve[], n: number): number | null {
  if (solves.length < n) return null;
  return trimmedMean(solves.slice(-n).map(effective));
}

export function bestAo(solves: Solve[], n: number): number | null {
  if (solves.length < n) return null;
  let best = Infinity;
  for (let i = n; i <= solves.length; i++) {
    best = Math.min(best, trimmedMean(solves.slice(i - n, i).map(effective)));
  }
  return best;
}

export function bestSingle(solves: Solve[]): number | null {
  const t = solves.map(effective).filter(Number.isFinite);
  return t.length ? Math.min(...t) : null;
}

export function sessionMean(solves: Solve[]): number | null {
  const t = solves.map(effective).filter(Number.isFinite);
  return t.length ? t.reduce((a, b) => a + b, 0) / t.length : null;
}
