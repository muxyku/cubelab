// cubing/scramble and cubing/search run their heavy work in a Web Worker and are only imported on demand.
export type Mode = "333" | "oll" | "pll";

export interface Scramble {
  text: string;
  hint?: string;
}

const FACES = ["U", "D", "L", "R", "F", "B"];
const MODS = ["", "'", "2"];

/** Last-resort scramble if the worker cannot start (e.g. very old browser). Not random-state. */
export function fallbackScramble(): string {
  const out: { face: number; text: string }[] = [];
  while (out.length < 22) {
    const face = Math.floor(Math.random() * 6);
    const axis = face >> 1;
    const last = out[out.length - 1];
    const before = out[out.length - 2];
    if (last && last.face === face) continue; // never the same face twice in a row
    if (last && before && last.face >> 1 === axis && before.face >> 1 === axis) continue; // no third move on one axis
    out.push({ face, text: FACES[face] + MODS[Math.floor(Math.random() * 3)] });
  }
  return out.map((m) => m.text).join(" ");
}

async function randomState333(): Promise<string> {
  const { randomScrambleForEvent } = await import("cubing/scramble");
  return (await randomScrambleForEvent("333")).toString();
}

/** cubing writes half turns as R2’; scrambles conventionally use R2. */
export const tidy = (alg: string) => alg.replace(/2'/g, "2");

const pickRandom = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

async function lastLayerCase(kind: "oll" | "pll"): Promise<Scramble> {
  const { Alg } = await import("cubing/alg");
  const set = kind === "oll" ? (await import("../data/oll")).oll : (await import("../data/pll")).pll;
  const c = pickRandom(set.cases);
  const moves = c.algs[0].moves;
  const auf = pickRandom(["", "U", "U'", "U2"]);
  const hint = `${c.name}`;
  if (!/(^|\s)[xyz]/.test(moves)) {
    // Setting the case up is just the inverse of its algorithm (plus a random AUF).
    return { text: tidy(`${new Alg(moves).invert().toString()} ${auf}`.trim()), hint };
  }
  // Algorithms with cube rotations: let the solver find a rotation-free setup for the same state.
  const [{ experimentalSolve3x3x3IgnoringCenters }, { cube3x3x3 }] = await Promise.all([
    import("cubing/search"),
    import("cubing/puzzles"),
  ]);
  const kp = await cube3x3x3.kpuzzle();
  let pattern = kp.defaultPattern().applyAlg(new Alg(moves).invert());
  if (auf) pattern = pattern.applyAlg(new Alg(auf));
  const solution = await experimentalSolve3x3x3IgnoringCenters(pattern);
  return { text: tidy(solution.invert().toString()), hint };
}

export async function makeScramble(mode: Mode): Promise<Scramble> {
  try {
    if (mode === "333") return { text: await randomState333() };
    return await lastLayerCase(mode);
  } catch (err) {
    console.warn("Scramble worker failed, using fallback", err);
    return { text: fallbackScramble() };
  }
}
