import { get, set } from "idb-keyval";
import type { Solve } from "./stats";

export interface Session {
  id: string;
  name: string;
}
export interface DB {
  v: 1;
  sessions: Session[];
  active: string;
  solves: Record<string, Solve[]>;
}

const KEY = "cubelab:timer:v1";

const fresh = (): DB => ({ v: 1, sessions: [{ id: "s1", name: "Session 1" }], active: "s1", solves: { s1: [] } });

/** IndexedDB first (no 5 MB cap); falls back to localStorage where IndexedDB is blocked. */
export async function loadDB(): Promise<DB> {
  try {
    const v = await get<DB>(KEY);
    if (v?.v === 1) return v;
  } catch {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as DB;
    } catch {
      /* ignore */
    }
  }
  return fresh();
}

export async function saveDB(db: DB): Promise<void> {
  try {
    await set(KEY, db);
  } catch {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      /* storage unavailable */
    }
  }
}

export function exportJSON(db: DB): string {
  return JSON.stringify(db, null, 2);
}

export function exportCSV(db: DB): string {
  const rows = ["session,time_ms,penalty,scramble,timestamp"];
  for (const s of db.sessions) {
    for (const x of db.solves[s.id] ?? []) {
      rows.push(
        [JSON.stringify(s.name), x.ms, x.penalty, JSON.stringify(x.scramble), new Date(x.ts).toISOString()].join(","),
      );
    }
  }
  return rows.join("\n");
}

/** Merge an exported file into the current data. Throws on files that are not CubeLab exports. */
export function importJSON(db: DB, text: string): DB {
  const incoming = JSON.parse(text) as DB;
  if (incoming?.v !== 1 || !Array.isArray(incoming.sessions) || typeof incoming.solves !== "object") {
    throw new Error("That file is not a CubeLab export.");
  }
  const out: DB = structuredClone(db);
  for (const s of incoming.sessions) {
    let id = s.id;
    while (out.sessions.some((x) => x.id === id)) id = `${s.id}-${Math.random().toString(36).slice(2, 6)}`;
    out.sessions.push({ id, name: s.name });
    out.solves[id] = (incoming.solves[s.id] ?? []).map((x) => ({ ...x }));
  }
  return out;
}
