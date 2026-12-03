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
