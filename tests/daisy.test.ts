import { describe, expect, it } from "vitest";
import { Alg } from "cubing/alg";
import type { KPattern } from "cubing/kpuzzle";
import { apply, orbits } from "./helpers";

/** The guide's white cross, followed by the rules exactly as a beginner would: daisy first, then drop each petal. */
const FACES = ["F", "R", "B", "L"];
const turnFrame = (moves: string, k: number) => moves.replace(/[FRBL]/g, (c) => FACES[(FACES.indexOf(c) + k) % 4]);
const COLUMN = ["F", "R", "B", "L"]; // slots UF UR UB UL and DF DR DB DL

const edges = (p: KPattern) => orbits(p).EDGES;
const isPetal = (p: KPattern, slot: number) => {
  const e = edges(p);
  return slot < 4 && e.pieces[slot] >= 4 && e.pieces[slot] <= 7 && e.orientation[slot] === 0;
};
const petalPieces = (p: KPattern) => [0, 1, 2, 3].filter((s) => isPetal(p, s)).map((s) => edges(p).pieces[s]);
const go = (p: KPattern, moves: string) => p.applyAlg(new Alg(moves));

function rules(p: KPattern, piece: number): { p: KPattern; ok: boolean } {
  const e = edges(p);
  const slot = e.pieces.indexOf(piece);
  const ori = e.orientation[slot];
  const had = petalPieces(p);
  const done = (q: KPattern) => {
    const now = petalPieces(q);
    return now.includes(piece) && had.every((h) => now.includes(h));
  };
  const tryAll = (variants: string[], frames: number[]) => {
    for (const f of frames)
      for (const pre of ["", "U", "U2", "U'"])
        for (const dpre of ["", "D", "D2", "D'"])
          for (const v of variants) {
            const q = go(p, `${pre} ${dpre} ${turnFrame(v, f)}`);
            if (done(q)) return q;
          }
    return null;
  };
  let q: KPattern | null = null;
  if (slot >= 4 && slot <= 7 && ori === 0) q = tryAll(["F2"], [0, 1, 2, 3]);
  else if (slot >= 4 && slot <= 7) q = tryAll(["R' D R F'"], [0, 1, 2, 3]);
  else if (slot >= 8) q = tryAll(["F'", "U' R U"], [0, 1, 2, 3]);
  else {
    // In the top layer with white facing sideways: turn the face above it once, which drops it to the middle layer.
    const dropped = go(p, COLUMN[slot]);
    const again = rules(dropped, piece);
    return again.ok ? again : { p, ok: false };
  }
  return q ? { p: q, ok: true } : { p, ok: false };
}

function solveCross(start: KPattern): boolean {
  let p = start;
  for (let i = 0; i < 40 && petalPieces(p).length < 4; i++) {
    const e = edges(p);
    const piece = [4, 5, 6, 7].find((w) => !petalPieces(p).includes(w))!;
    void e;
    const r = rules(p, piece);
    if (!r.ok) return false;
    p = r.p;
  }
  if (petalPieces(p).length < 4) return false;
  for (let n = 0; n < 4; n++) {
    let moved = false;
    for (const u of ["", "U", "U2", "U'"]) {
      const q = go(p, u);
      const e = edges(q);
      const s = [0, 1, 2, 3].find((slot) => isPetal(q, slot) && e.pieces[slot] - 4 === slot);
      if (s !== undefined) {
        p = go(q, `${COLUMN[s]}2`);
        moved = true;
        break;
      }
    }
    if (!moved) return false;
  }
  const e = edges(p);
  return [4, 5, 6, 7].every((s) => e.pieces[s] === s && e.orientation[s] === 0);
}

describe("white cross rules", () => {
  it("the daisy rules and the drop step finish the cross from any scramble", async () => {
    const rnd = (() => {
      let s = 12345;
      return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    })();
    const faces = ["R", "U", "F", "L", "D", "B"];
    const suffix = ["", "'", "2"];
    for (let n = 0; n < 300; n++) {
      const scramble = Array.from(
        { length: 25 },
        () => faces[Math.floor(rnd() * 6)] + suffix[Math.floor(rnd() * 3)],
      ).join(" ");
      expect(solveCross(await apply(scramble)), scramble).toBe(true);
    }
  });
});
