import type { SolverEntry } from "../data/solvers";

export interface Records {
  single: number | null; // seconds
  singleRank: number | null;
  average: number | null;
  averageRank: number | null;
  source: "live" | "cache" | "snapshot";
  asOf: string;
}

const TTL = 24 * 60 * 60 * 1000;
const key = (id: string) => `cubelab:wca:${id}`;

export function formatTime(sec: number | null): string {
  if (sec == null) return "n/a";
  if (sec >= 60) {
    const m = Math.floor(sec / 60);
    return `${m}:${(sec - m * 60).toFixed(2).padStart(5, "0")}`;
  }
  return sec.toFixed(2);
}

interface WcaRecord {
  best: number;
  world_rank: number | null;
}
interface WcaPerson {
  personal_records?: Record<string, { single?: WcaRecord; average?: WcaRecord }>;
}

async function fromApi(id: string): Promise<Records> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`https://www.worldcubeassociation.org/api/v0/persons/${id}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`WCA API ${res.status}`);
    const data = (await res.json()) as WcaPerson;
    const pr = data.personal_records?.["333"];
    return {
      single: pr?.single ? pr.single.best / 100 : null,
      singleRank: pr?.single?.world_rank ?? null,
      average: pr?.average ? pr.average.best / 100 : null,
      averageRank: pr?.average?.world_rank ?? null,
      source: "live",
      asOf: new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }),
    };
  } finally {
    clearTimeout(t);
  }
}

/** Live WCA records (official API, CORS-enabled). Cached for 24h; falls back to a dated snapshot. */
export async function getRecords(s: SolverEntry): Promise<Records> {
  try {
    const raw = localStorage.getItem(key(s.wcaId));
    if (raw) {
      const c = JSON.parse(raw) as { ts: number; data: Records };
      if (Date.now() - c.ts < TTL) return { ...c.data, source: "cache" };
    }
  } catch {
    /* ignore corrupt cache */
  }
  try {
    const data = await fromApi(s.wcaId);
    try {
      localStorage.setItem(key(s.wcaId), JSON.stringify({ ts: Date.now(), data }));
    } catch {
      /* storage full or blocked */
    }
    return data;
  } catch {
    const n = s.snapshot;
    return {
      single: n.single,
      singleRank: n.singleRank,
      average: n.average,
      averageRank: n.averageRank,
      source: "snapshot",
      asOf: n.asOf,
    };
  }
}
