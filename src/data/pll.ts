import type { AlgSet } from "./types";

type Row = [string, string, string, string[]];

const rows: Row[] = [
  ["Aa", "Aa perm", "Corners only (A)", ["x R' U R' D2 R U' R' D2 R2 x'"]],
  ["Ab", "Ab perm", "Corners only (A)", ["x R2 D2 R U R' D2 R U' R x'"]],
  ["E", "E perm", "Corners only (E)", ["x' R U' R' D R U R' D' R U R' D R U' R' D' x"]],
  ["F", "F perm", "Edges and corners (adjacent)", ["R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"]],
  ["Ga", "Ga perm", "G perms", ["R2 U R' U R' U' R U' R2 D U' R' U R D'"]],
  ["Gb", "Gb perm", "G perms", ["R' U' R U D' R2 U R' U R U' R U' R2 D"]],
  ["Gc", "Gc perm", "G perms", ["R2 U' R U' R U R' U R2 D' U R U' R' D"]],
  ["Gd", "Gd perm", "G perms", ["R U R' U' D R2 U' R U' R' U R' U R2 D'"]],
  ["H", "H perm", "Edges only", ["M2 U M2 U2 M2 U M2"]],
  ["Ja", "Ja perm", "Edges and corners (adjacent)", ["x R2 F R F' R U2 r' U r U2 x'"]],
  ["Jb", "Jb perm", "Edges and corners (adjacent)", ["R U R' F' R U R' U' R' F R2 U' R'"]],
  ["Na", "Na perm", "Edges and corners (diagonal)", ["R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"]],
  ["Nb", "Nb perm", "Edges and corners (diagonal)", ["R' U R U' R' F' U' F R U R' F R' F' R U' R"]],
  ["Ra", "Ra perm", "Edges and corners (adjacent)", ["R U' R' U' R U R D R' U' R D' R' U2 R'"]],
  ["Rb", "Rb perm", "Edges and corners (adjacent)", ["R' U2 R U2 R' F R U R' U' R' F' R2"]],
  ["T", "T perm", "Edges and corners (adjacent)", ["R U R' U' R' F R2 U' R' U' R U R' F'"]],
  ["Ua", "Ua perm", "Edges only", ["R U' R U R U R U' R' U' R2"]],
  ["Ub", "Ub perm", "Edges only", ["R2 U R U R' U' R' U' R' U R'"]],
  ["V", "V perm", "Edges and corners (diagonal)", ["R' U R' U' y R' F' R2 U' R' U R' F R F"]],
  ["Y", "Y perm", "Edges and corners (diagonal)", ["F R U' R' U' R U R' F' R U R' U' R' F R F'"]],
  ["Z", "Z perm", "Edges only", ["M' U M2 U M2 U M' U2 M2"]],
];

export const pll: AlgSet = {
  id: "pll",
  title: "PLL: Permute the Last Layer",
  method: "CFOP",
  stage: "PLL",
  blurb:
    "All 21 cases. The top face is already one colour. These algorithms move the pieces into place and finish the cube.",
  view: "LL",
  stickering: "PLL",
  cases: rows.map(([id, name, group, algs]) => ({
    id: `pll-${id.toLowerCase()}`,
    name,
    group,
    algs: algs.map((moves) => ({ moves })),
  })),
};
