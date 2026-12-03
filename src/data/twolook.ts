import type { AlgSet } from "./types";
import { oll } from "./oll";
import { pll } from "./pll";

const pick = (set: AlgSet, ids: string[]) =>
  ids.map((id) => {
    const c = set.cases.find((x) => x.id === id);
    if (!c) throw new Error(`missing case ${id}`);
    return c;
  });

export const twoLookOll: AlgSet = {
  id: "twolook-oll",
  title: "2-look OLL (10 algorithms)",
  method: "CFOP",
  stage: "OLL",
  blurb:
    "Orient the last layer in two steps: first make a yellow cross, then fix the corners. Perfect between beginner and full OLL.",
  view: "LL",
  stickering: "OLL",
  cases: [
    {
      id: "2lo-dot",
      name: "Step 1 · Dot",
      group: "Step 1: yellow cross",
      algs: [{ moves: "F R U R' U' F' f R U R' U' f'" }],
      note: "No yellow edges on top. Do this, then continue with the L-shape or line.",
    },
    {
      id: "2lo-l",
      name: "Step 1 · L-shape",
      group: "Step 1: yellow cross",
      algs: [{ moves: "f R U R' U' f'" }],
      note: "Hold the two yellow edges at the back and left.",
    },
    {
      id: "2lo-line",
      name: "Step 1 · Line",
      group: "Step 1: yellow cross",
      algs: [{ moves: "F R U R' U' F'" }],
      note: "Hold the line horizontally.",
    },
    ...pick(oll, ["oll-27", "oll-26", "oll-21", "oll-22", "oll-23", "oll-24", "oll-25"]).map((c) => ({
      ...c,
      group: "Step 2: orient corners",
    })),
  ],
};

export const twoLookPll: AlgSet = {
  id: "twolook-pll",
  title: "2-look PLL (6 algorithms)",
  method: "CFOP",
  stage: "PLL",
  blurb: "Permute the last layer in two steps: place the corners, then the edges.",
  view: "LL",
  stickering: "PLL",
  cases: [
    ...pick(pll, ["pll-aa", "pll-y"]).map((c) => ({ ...c, group: "Step 1: corners" })),
    ...pick(pll, ["pll-ua", "pll-ub", "pll-h", "pll-z"]).map((c) => ({ ...c, group: "Step 2: edges" })),
  ],
};
