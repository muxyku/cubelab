import { isoView } from "./state";

const COLOUR: Record<string, string> = {
  W: "#ffffff",
  Y: "#ffd500",
  R: "#c41e3a",
  O: "#ff5800",
  G: "#009b48",
  B: "#0051ba",
};

/** A large three-face picture of a case with yellow on top, drawn as plain SVG (no WebGL). */
export async function isoThumb(alg: string): Promise<string> {
  const [{ Alg }, { cube3x3x3 }] = await Promise.all([import("cubing/alg"), import("cubing/puzzles")]);
  const kp = await cube3x3x3.kpuzzle();
  const v = isoView(kp.defaultPattern().applyAlg(new Alg(`${alg} z2`).invert()));
  const u = 22;
  const face = (letters: string, matrix: string) => {
    let cells = "";
    for (let i = 0; i < 9; i++) {
      cells += `<rect x="${i % 3}" y="${Math.floor(i / 3)}" width="1" height="1" fill="${COLOUR[letters[i]]}"/>`;
    }
    return `<g transform="${matrix}" stroke="#1d1d1f" stroke-width="0.07" stroke-linejoin="round">${cells}</g>`;
  };
  const cx = 100;
  const s = 0.866 * u;
  const h = 0.5 * u;
  return `<svg viewBox="38 4 124 146" aria-hidden="true">${face(v.u, `matrix(${s} ${h} ${-s} ${h} ${cx} 10)`)}${face(v.f, `matrix(${s} ${h} 0 ${u} ${cx - 3 * s} ${10 + 3 * h})`)}${face(v.r, `matrix(${s} ${-h} 0 ${u} ${cx} ${10 + 6 * h})`)}</svg>`;
}
