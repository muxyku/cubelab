import type { AlgSet } from "./types";

// All 41 F2L cases: one per distinct arrangement of the corner and edge, up to turns of the top layer.
// tests/algs.test.ts checks that every row solves exactly one slot and that no two rows are the same case.
type Row = [string, string, string]; // name, group, moves

const rows: Row[] = [
  ["Case 1", "Corner and edge in the top layer", "R U R' U2 R U R' U' R U R'"],
  ["Case 2", "Corner and edge in the top layer", "R U2 R' U' R U R'"],
  ["Case 3", "Corner and edge in the top layer", "R U2 R' U R U' R'"],
  ["Case 4", "Corner and edge in the top layer", "R U' R' U2 R U R'"],
  ["Case 5", "Corner and edge in the top layer", "F' U2 F U F' U' F"],
  ["Case 6", "Corner and edge in the top layer", "U2 F2 U2 F U F' U F2"],
  ["Case 7", "Corner and edge in the top layer", "U2 R U R' F' U' F"],
  ["Case 8", "Corner and edge in the top layer", "U' F' U2 F2 R' F' R"],
  ["Case 9", "Corner and edge in the top layer", "R U' R' U' R U R' U' R U R'"],
  ["Case 10", "Corner and edge in the top layer", "U' R U' R' U R U R'"],
  ["Case 11", "Corner and edge in the top layer", "R U R'"],
  ["Case 12", "Corner and edge in the top layer", "U' R U R' U R U R'"],
  ["Case 13", "Corner and edge in the top layer", "U' F' U F"],
  ["Case 14", "Corner and edge in the top layer", "R U' R' U2 F' U' F"],
  ["Case 15", "Corner and edge in the top layer", "R2 U2 F R2 F' U2 R2"],
  ["Case 16", "Corner and edge in the top layer", "U F' U' F U F' U2 F"],
  ["Case 17", "Corner and edge in the top layer", "R U' R U2 R2 U' R2 U' R2"],
  ["Case 18", "Corner and edge in the top layer", "U R U' R'"],
  ["Case 19", "Corner and edge in the top layer", "U' R U R' U2 R U' R'"],
  ["Case 20", "Corner and edge in the top layer", "U' R U2 R' U' R U2 R'"],
  ["Case 21", "Corner and edge in the top layer", "U F' U F U' F' U' F"],
  ["Case 22", "Corner and edge in the top layer", "F U2 F2 U' F2 U' F'"],
  ["Case 23", "Corner and edge in the top layer", "R U' R' U F' U' F"],
  ["Case 24", "Corner and edge in the top layer", "F' U' F"],
  ["Case 25", "Corner in the top layer, edge in the slot", "R U' R' U R U' R' U R U' R'"],
  ["Case 26", "Corner in the top layer, edge in the slot", "R U' R' F' U2 F"],
  ["Case 27", "Corner in the top layer, edge in the slot", "U R U R' U2 R U R'"],
  ["Case 28", "Corner in the top layer, edge in the slot", "U F' U' F U' R U R'"],
  ["Case 29", "Corner in the top layer, edge in the slot", "U' R U' R' U2 R U' R'"],
  ["Case 30", "Corner in the top layer, edge in the slot", "R U' R' U' F' U' F"],
  ["Case 31", "Corner in the slot, edge in the top layer", "F' U' F U R U R'"],
  ["Case 32", "Corner in the slot, edge in the top layer", "U R U' R' U' F' U F"],
  ["Case 33", "Corner in the slot, edge in the top layer", "R U' R' U R U' R'"],
  ["Case 34", "Corner in the slot, edge in the top layer", "R' F R F' U R U' R'"],
  ["Case 35", "Corner in the slot, edge in the top layer", "R U R' U' R U R'"],
  ["Case 36", "Corner in the slot, edge in the top layer", "R U2 R' F' U2 F"],
  ["Case 37", "Both in the slot", "R2 U2 F R2 F' U2 R' U R'"],
  ["Case 38", "Both in the slot", "R U' R' U' R U R' U2 R U' R'"],
  ["Case 39", "Both in the slot", "R F U R U' R' F' U' R'"],
  ["Case 40", "Both in the slot", "R U' R' U R U2 R' U R U' R'"],
  ["Case 41", "Both in the slot", "R U R' U' R U' R' U2 F' U' F"],
];

export const f2lCandidates: Row[] = rows;

export const f2l: AlgSet = {
  id: "f2l",
  title: "F2L: First Two Layers (41 cases)",
  method: "CFOP",
  stage: "F2L",
  blurb:
    "Pair up a corner with its edge and insert them together. Learn the pattern, then practise recognising it from any angle.",
  view: "iso",
  stickering: "full",
  cases: rows.map(([name, group, moves], i) => ({ id: `f2l-${i + 1}`, name, group, algs: [{ moves }] })),
};
