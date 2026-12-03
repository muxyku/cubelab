import type { AlgSet } from "./types";

// Algorithms come from the community lists collected in moishy-cubing (MIT), which took them from SpeedCubeDB.
// tests/algs.test.ts checks every row on a virtual cube: it keeps the first two layers and the edge orientation.
type Row = [string, string, string, string]; // id, name, group, moves

const rows: Row[] = [
  ["s-1", "Sune 1", "Sune", "R U R' U R U2 R'"],
  ["s-2", "Sune 2", "Sune", "U2 R U R' U R2 D R' U2 R D' R2"],
  ["s-3", "Sune 3", "Sune", "L' R U R' U' L U2 R U2 R'"],
  ["s-4", "Sune 4", "Sune", "U' R U R' U R U' R D R' U' R D' R2"],
  ["s-5", "Sune 5", "Sune", "R U' L' U R' U' L"],
  ["s-6", "Sune 6", "Sune", "U2 R U R' F' R U R' U R U2 R' F R U' R'"],
  ["as-1", "Anti Sune 1", "Anti Sune", "U R U2 R' U' R U' R'"],
  ["as-2", "Anti Sune 2", "Anti Sune", "U2 R2 D R' U R D' R' U R' U' R U' R'"],
  ["as-3", "Anti Sune 3", "Anti Sune", "U2 R2 D R' U2 R D' R2 U' R U' R'"],
  ["as-4", "Anti Sune 4", "Anti Sune", "U2 R' U' R U' R2 D' R U2 R' D R2"],
  ["as-5", "Anti Sune 5", "Anti Sune", "U2 r' F R F' r U R'"],
  ["as-6", "Anti Sune 6", "Anti Sune", "R U' R' U2 R U' R' U2 R' D' R U R' D R"],
  ["l-1", "L 1", "L", "U' R U R' U R U' R' U R U' R' U R U2 R'"],
  ["l-2", "L 2", "L", "R' U2 R' D' R U2 R' D R2"],
  ["l-3", "L 3", "L", "U R U2 R D R' U2 R D' R2"],
  ["l-4", "L 4", "L", "U F R' F' r U R U' r'"],
  ["l-5", "L 5", "L", "U2 F' r U R' U' r' F R"],
  ["l-6", "L 6", "L", "U r U2 R2 F R F' R U2 r'"],
  ["u-1", "U 1", "U", "R' U' R U' R' U2 R2 U R' U R U2 R'"],
  ["u-2", "U 2", "U", "R' F R U' R' U' R U R' F' R U R' U' R' F R F' R"],
  ["u-3", "U 3", "U", "U2 R2 D R' U2 R D' R' U2 R'"],
  ["u-4", "U 4", "U", "F R U' R' U R U R' U R U' R' F'"],
  ["u-5", "U 5", "U", "R2 D' R U2 R' D R U2 R"],
  ["u-6", "U 6", "U", "R2 D' R U R' D R U R U' R' U' R"],
  ["t-1", "T 1", "T", "R U2 R' U' R U' R2 U2 R U R' U R"],
  ["t-2", "T 2", "T", "R' U R U2 R' L' U R U' L"],
  ["t-3", "T 3", "T", "U R' F' r U R U' r' F"],
  ["t-4", "T 4", "T", "U2 F R U R' U' R U' R' U' R U R' F'"],
  ["t-5", "T 5", "T", "U' r U R' U' r' F R F'"],
  ["t-6", "T 6", "T", "R' U R2 D r' U2 r D' R2 U' R"],
  ["pi-1", "Pi 1", "Pi", "R U2 R2 U' R2 U' R2 U2 R"],
  ["pi-2", "Pi 2", "Pi", "U F U R U' R' U R U' R2 F' R U R U' R'"],
  ["pi-3", "Pi 3", "Pi", "R' U' F' R U R' U' R' F R2 U2 R' U2 R"],
  ["pi-4", "Pi 4", "Pi", "R U R' U' R' F R2 U R' U' R U R' U' F'"],
  ["pi-5", "Pi 5", "Pi", "R U' L' U R' U L U L' U L"],
  ["pi-6", "Pi 6", "Pi", "R' F' U' F U' R U S' R' U R S"],
  ["h-1", "H 1", "H", "R U R' U R U' R' U R U2 R'"],
  ["h-2", "H 2", "H", "F R U' R' U R U2 R' U' R U R' U' F'"],
  ["h-3", "H 3", "H", "R U R' U R U L' U R' U' L"],
  ["h-4", "H 4", "H", "U F R U R' U' R U R' U' R U R' U' F'"],
];

export const coll: AlgSet = {
  id: "coll",
  title: "COLL: Corners of the Last Layer (40 cases)",
  method: "CFOP",
  stage: "COLL",
  blurb:
    "Solve all four last-layer corners in one algorithm when the edges are already oriented. This leaves an EPLL, which is a U perm, an H perm, a Z perm or a skip.",
  view: "LL",
  stickering: "full",
  cases: rows.map(([id, name, group, moves]) => ({
    id: `coll-${id}`,
    name,
    group,
    algs: [{ moves }],
  })),
};
