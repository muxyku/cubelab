import type { KPattern } from "cubing/kpuzzle";

/** Colours as letters: W Y R O G B. */
const CENTRE = ["W", "O", "G", "R", "B", "Y"]; // U L F R B D
const CORNER: string[][] = [
  ["W", "R", "G"], // UFR (clockwise from the U/D sticker)
  ["W", "B", "R"], // URB
  ["W", "O", "B"], // UBL
  ["W", "G", "O"], // ULF
  ["Y", "G", "R"], // DRF
  ["Y", "O", "G"], // DFL
  ["Y", "B", "O"], // DLB
  ["Y", "R", "B"], // DBR
];
const EDGE: string[][] = [
  ["W", "G"], // UF
  ["W", "R"], // UR
  ["W", "B"], // UB
  ["W", "O"], // UL
  ["Y", "G"],
  ["Y", "R"],
  ["Y", "B"],
  ["Y", "O"],
  ["G", "R"],
  ["G", "O"],
  ["B", "R"],
  ["B", "O"],
];

export interface TopView {
  /** Top face, row by row from the back-left. */
  top: string;
  /** First row of each side face, as seen from above (front and back left to right, left and right back to front). */
  f: string;
  b: string;
  l: string;
  r: string;
}

type Orbit = { pieces: number[]; orientation: number[] };

/** The top face and the first row of each side, read from a cubing pattern. */
export function topView(pattern: KPattern): TopView {
  const data = pattern.patternData as unknown as Record<string, Orbit>;
  const corners = data.CORNERS;
  const edges = data.EDGES;
  const centres = data.CENTERS;
  const corner = (slot: number, k: number) => CORNER[corners.pieces[slot]][(3 + k - corners.orientation[slot]) % 3];
  const edge = (slot: number, k: number) => EDGE[edges.pieces[slot]][(k + edges.orientation[slot]) % 2];
  // corner slots: UFR 0, URB 1, UBL 2, ULF 3; edge slots: UF 0, UR 1, UB 2, UL 3
  const top = [
    corner(2, 0),
    edge(2, 0),
    corner(1, 0),
    edge(3, 0),
    CENTRE[centres.pieces[0]],
    edge(1, 0),
    corner(3, 0),
    edge(0, 0),
    corner(0, 0),
  ].join("");
  return {
    top,
    f: [corner(3, 1), edge(0, 1), corner(0, 2)].join(""),
    b: [corner(2, 2), edge(2, 1), corner(1, 1)].join(""),
    l: [corner(2, 1), edge(3, 1), corner(3, 2)].join(""),
    r: [corner(1, 2), edge(1, 1), corner(0, 1)].join(""),
  };
}

export interface IsoView {
  /** Top, front and right faces, nine letters each, row by row as seen from outside the cube. */
  u: string;
  f: string;
  r: string;
}

/** The three faces you see from the front-right-top corner. */
export function isoView(pattern: KPattern): IsoView {
  const data = pattern.patternData as unknown as Record<string, Orbit>;
  const corners = data.CORNERS;
  const edges = data.EDGES;
  const centres = data.CENTERS;
  const corner = (slot: number, k: number) => CORNER[corners.pieces[slot]][(3 + k - corners.orientation[slot]) % 3];
  const edge = (slot: number, k: number) => EDGE[edges.pieces[slot]][(k + edges.orientation[slot]) % 2];
  return {
    u: topView(pattern).top,
    f: [
      corner(3, 1),
      edge(0, 1),
      corner(0, 2),
      edge(9, 0),
      CENTRE[centres.pieces[2]],
      edge(8, 0),
      corner(5, 2),
      edge(4, 1),
      corner(4, 1),
    ].join(""),
    r: [
      corner(0, 1),
      edge(1, 1),
      corner(1, 2),
      edge(8, 1),
      CENTRE[centres.pieces[3]],
      edge(10, 1),
      corner(4, 2),
      edge(5, 1),
      corner(7, 1),
    ].join(""),
  };
}
