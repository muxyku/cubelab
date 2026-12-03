import { Alg } from "cubing/alg";
import { cube3x3x3 } from "cubing/puzzles";
import type { KPattern, KPuzzle } from "cubing/kpuzzle";

let kp: KPuzzle | null = null;
export async function puzzle(): Promise<KPuzzle> {
  kp ??= await cube3x3x3.kpuzzle();
  return kp;
}

export async function apply(moves: string): Promise<KPattern> {
  const k = await puzzle();
  return k.defaultPattern().applyAlg(new Alg(moves));
}

/** Reference pattern: only the rotations of the alg applied (so y/x moves are accounted for). */
export async function rotationOnly(moves: string): Promise<KPattern> {
  const k = await puzzle();
  const kept = moves
    .split(/\s+/)
    .filter((m) => /^[xyz]/.test(m))
    .join(" ");
  return k.defaultPattern().applyAlg(new Alg(kept));
}

type Orbit = { pieces: number[]; orientation: number[] };
export function orbits(p: KPattern): Record<string, Orbit> {
  return p.patternData as unknown as Record<string, Orbit>;
}

// Slot indices in cubing's 3x3x3 definition
// CORNERS: UFR URB UBL ULF DRF DFL DLB DBR   (first 4 are the top layer)
// EDGES:   UF UR UB UL DF DR DB DL FR FL BR BL  (first 4 top, next 4 bottom, last 4 middle)
export const TOP_CORNERS = [0, 1, 2, 3];
export const TOP_EDGES = [0, 1, 2, 3];
export const BOTTOM_CORNERS = [4, 5, 6, 7];
export const BOTTOM_EDGES = [4, 5, 6, 7];
export const MIDDLE_EDGES = [8, 9, 10, 11];

export function unsolved(p: KPattern, ref: KPattern, orbit: "CORNERS" | "EDGES" | "CENTERS"): number[] {
  const a = orbits(p)[orbit];
  const b = orbits(ref)[orbit];
  const out: number[] = [];
  for (let i = 0; i < a.pieces.length; i++) {
    if (a.pieces[i] !== b.pieces[i] || a.orientation[i] !== b.orientation[i]) out.push(i);
  }
  return out;
}

const ROTATIONS = [
  "",
  "x",
  "x2",
  "x'",
  "y",
  "y x",
  "y x2",
  "y x'",
  "y2",
  "y2 x",
  "y2 x2",
  "y2 x'",
  "y'",
  "y' x",
  "y' x2",
  "y' x'",
  "z",
  "z x",
  "z x2",
  "z x'",
  "z'",
  "z' x",
  "z' x2",
  "z' x'",
];

/** Turns a pattern so the centres are back home (slices and wide moves leave a whole-cube rotation). */
export function centresHome(p: KPattern): KPattern | null {
  for (const r of ROTATIONS) {
    const q = r ? p.applyAlg(new Alg(r)) : p;
    if (orbits(q).CENTERS.pieces.every((v, i) => v === i)) return q;
  }
  return null;
}

/** The first two layers are solved and the last-layer edges are oriented. */
export function keepsF2LAndEO(p: KPattern): boolean {
  const q = centresHome(p);
  if (!q) return false;
  const o = orbits(q);
  for (let i = 4; i < 8; i++) if (o.CORNERS.pieces[i] !== i || o.CORNERS.orientation[i] !== 0) return false;
  for (let i = 4; i < 12; i++) if (o.EDGES.pieces[i] !== i || o.EDGES.orientation[i] !== 0) return false;
  return o.EDGES.orientation.slice(0, 4).every((v) => v === 0);
}

/** Identifies a last-layer case up to turns of the top layer before and after the algorithm. */
export async function lastLayerClass(moves: string, cornersOnly: boolean): Promise<string> {
  const k = await puzzle();
  const inv = new Alg(moves).invert();
  const base = k.algToTransformation(inv);
  let best = "";
  for (const a of ["", "U", "U2", "U'"]) {
    for (const b of ["", "U", "U2", "U'"]) {
      let t = k.defaultPattern().applyAlg(new Alg(a)).applyTransformation(base);
      t = centresHome(t) ?? t;
      t = t.applyAlg(new Alg(b));
      const o = orbits(t);
      const key = JSON.stringify(cornersOnly ? [o.CORNERS] : [o.CORNERS, o.EDGES]);
      if (best === "" || key < best) best = key;
    }
  }
  return best;
}
