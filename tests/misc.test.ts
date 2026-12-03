import { describe, expect, it } from "vitest";
import { fallbackScramble, tidy } from "../src/timer/scramble";
import { exportCSV, importJSON, type DB } from "../src/timer/store";
import { SOLVERS } from "../src/data/solvers";
import { STEPS } from "../src/data/beginner";

const db = (): DB => ({
  v: 1,
  sessions: [{ id: "s1", name: "Main" }],
  active: "s1",
  solves: { s1: [{ id: 1, ms: 9876, penalty: 0, scramble: "R U", ts: 0 }] },
});

describe("scramble helpers", () => {
  it("fallback scramble has 22 legal moves with no repeated face or triple axis", () => {
    for (let i = 0; i < 200; i++) {
      const moves = fallbackScramble().split(" ");
      expect(moves).toHaveLength(22);
      for (let j = 0; j < moves.length; j++) {
        expect(moves[j]).toMatch(/^[UDLRFB](2|')?$/);
        if (j > 0) expect(moves[j][0]).not.toBe(moves[j - 1][0]);
        if (j > 1) {
          const axis = (m: string) => "UDLRFB".indexOf(m[0]) >> 1;
          expect(axis(moves[j]) === axis(moves[j - 1]) && axis(moves[j]) === axis(moves[j - 2])).toBe(false);
        }
      }
    }
  });
  it("writes half turns as 2", () => {
    expect(tidy("R2' U2' F'")).toBe("R2 U2 F'");
  });
});

describe("timer storage", () => {
  it("imports a valid export as a new session without touching existing data", () => {
    const merged = importJSON(db(), JSON.stringify(db()));
    expect(merged.sessions).toHaveLength(2);
    expect(new Set(merged.sessions.map((s) => s.id)).size).toBe(2);
    expect(Object.values(merged.solves).flat()).toHaveLength(2);
  });
  it("rejects files that are not exports", () => {
    expect(() => importJSON(db(), JSON.stringify({ hello: "world" }))).toThrow(/not a CubeLab export/);
    expect(() => importJSON(db(), "not json")).toThrow();
  });
  it("exports CSV with one row per solve", () => {
    const lines = exportCSV(db()).split("\n");
    expect(lines[0]).toBe("session,time_ms,penalty,scramble,timestamp");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain("9876");
  });
});

describe("content data", () => {
  it("solvers have valid unique WCA IDs, sources and ranks", () => {
    const ids = SOLVERS.map((s) => s.wcaId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SOLVERS) {
      expect(s.wcaId, s.name).toMatch(/^\d{4}[A-Z]{4}\d{2}$/);
      expect(s.sources.length, s.name).toBeGreaterThan(0);
      for (const src of s.sources) expect(src.url, s.name).toMatch(/^https:\/\//);
      expect(s.snapshot.averageRank, s.name).toBeGreaterThan(0);
      expect(s.methods.length, s.name).toBeGreaterThan(0);
    }
  });
  it("copy has no emojis or em dashes", () => {
    const text = JSON.stringify([STEPS, SOLVERS]);
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(text).not.toMatch(/\u2014/);
  });
});
