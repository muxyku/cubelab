import { isoView, topView } from "./state";

import { COLOUR, letterInk, lettersOn, topSVG } from "./svg";
import type { KPuzzle } from "cubing/kpuzzle";

let kpuzzle: Promise<KPuzzle> | null = null;
async function puzzleAndAlg() {
  const [{ Alg }, { cube3x3x3 }] = await Promise.all([import("cubing/alg"), import("cubing/puzzles")]);
  return { Alg, kp: await (kpuzzle ??= cube3x3x3.kpuzzle()) };
}

/** Last-layer case seen from above with yellow on top, as plain SVG. */
export async function topThumb(alg: string): Promise<string> {
  const { Alg, kp } = await puzzleAndAlg();
  return topSVG(topView(kp.defaultPattern().applyAlg(new Alg(`${alg} z2`).invert())));
}

/** A large three-face picture of a case with yellow on top, drawn as plain SVG (no WebGL). */
export async function isoThumb(alg: string): Promise<string> {
  const { Alg, kp } = await puzzleAndAlg();
  const v = isoView(kp.defaultPattern().applyAlg(new Alg(`${alg} z2`).invert()));
  const u = 22;
  const face = (letters: string, matrix: string) => {
    let cells = "";
    for (let i = 0; i < 9; i++) {
      const x = i % 3;
      const y = Math.floor(i / 3);
      cells += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLOUR[letters[i]]}"/>`;
      if (lettersOn()) {
        cells += `<text x="${x + 0.5}" y="${y + 0.5}" text-anchor="middle" dominant-baseline="central" font-size="0.55" font-weight="700" stroke="none" fill="${letterInk(letters[i])}">${letters[i]}</text>`;
      }
    }
    return `<g transform="${matrix}" stroke="#1d1d1f" stroke-width="0.07" stroke-linejoin="round">${cells}</g>`;
  };
  const cx = 100;
  const s = 0.866 * u;
  const h = 0.5 * u;
  return `<svg viewBox="38 4 124 146" aria-hidden="true">${face(v.u, `matrix(${s} ${h} ${-s} ${h} ${cx} 10)`)}${face(v.f, `matrix(${s} ${h} 0 ${u} ${cx - 3 * s} ${10 + 3 * h})`)}${face(v.r, `matrix(${s} ${-h} 0 ${u} ${cx} ${10 + 6 * h})`)}</svg>`;
}
