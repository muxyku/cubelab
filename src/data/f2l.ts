import type { AlgSet } from "./types";

// Every row is validated by tests/algs.test.ts: only one slot may change, everything else stays solved.
// slot may change, everything else must stay solved). Failing candidates get dropped.
type Row = [string, string, string]; // name, group, moves

const rows: Row[] = [
  ["Pair in the top layer · insert right", "Pair in top layer", "U R U' R'"],
  ["Pair in the top layer · insert left", "Pair in top layer", "y' U' R' U R"],
  ["Pair in the top layer · insert left (B)", "Pair in top layer", "y' U R' U' R"],
  ["Pair in the top layer · insert right (B)", "Pair in top layer", "U' R U R'"],
  ["Corner and edge split · right", "Pair in top layer", "U' R U' R' U2 R U' R'"],
  ["Corner and edge split · left", "Pair in top layer", "y' U R' U R U2 R' U R"],
  ["Corner and edge split · right (B)", "Pair in top layer", "U' R U2 R' U R U' R'"],
  ["Corner and edge split · left (B)", "Pair in top layer", "y' U R' U2 R U' R' U R"],
  ["Corner on top, edge on top · right", "Pair in top layer", "R U R'"],
  ["Corner on top, edge on top · left", "Pair in top layer", "y' R' U' R"],
  ["Connected pair · front", "Pair in top layer", "R U' R' U R U' R'"],
  ["Connected pair · front (B)", "Pair in top layer", "R U R' U' R U R'"],
  ["Corner in slot, edge on top · A", "Corner in slot", "R U' R' U2 R U R'"],
  ["Corner in slot, edge on top · B", "Corner in slot", "R U2 R' U' R U R'"],
  ["Corner in slot, edge on top · C", "Corner in slot", "R U R' U2 R U R' U' R U R'"],
  ["Corner in slot, edge on top · D", "Corner in slot", "R U' R' U R U2 R' U R U' R'"],
  ["Corner in slot, edge on top · E", "Corner in slot", "R U' R' U' R U R' U2 R U' R'"],
  ["Corner in slot, edge on top · F", "Corner in slot", "R U R' U' R U2 R' U' R U R'"],
  ["Corner in slot, edge on top · left A", "Corner in slot", "y' R' U2 R U R' U' R"],
  ["Corner in slot, edge on top · left B", "Corner in slot", "y' U' R' U2 R U' R' U R"],
  ["Corner in slot, edge on top · left C", "Corner in slot", "y' U' R' U R U' R' U R"],
  ["Edge in slot, corner on top · A", "Edge in slot", "R2 U2 F R2 F' U2 R' U R'"],
  ["Edge in slot, corner on top · B", "Edge in slot", "R' F' R U R U' R' F"],
  ["Edge in slot, corner on top · C", "Edge in slot", "U R U2 R' U R U' R'"],
  ["Edge in slot, corner on top · D", "Edge in slot", "U' R U R' U2 R U' R'"],
  ["Edge in slot, corner on top · E", "Edge in slot", "R U' R' U' F' U' F"],
  ["Both in slot · twisted corner A", "Both in slot", "R U' R' U R U' R' U R U' R'"],
  ["Both in slot · twisted corner B", "Both in slot", "R U' R' U' R U R' U' R U R'"],
  ["Both in slot · flipped edge", "Both in slot", "R U R' U' R U' R' U2 F' U' F"],
  ["Both in slot · swapped", "Both in slot", "R U' R' U F' U2 F U F' U2 F"],
  ["Insert from middle layer · right", "Pair in top layer", "U R U' R' U' F' U F"],
  ["Back-slot extraction", "Edge in slot", "R U R' U' F' U F"],
  ["Front extraction", "Edge in slot", "R' U' R U' R' U R"],
  ["Sledgehammer insert", "Pair in top layer", "R' F R F' U R U' R'"],
  ["Corner twisted · A", "Corner in slot", "R U' R' U F' U' F"],
  ["Corner twisted · B", "Corner in slot", "F' U' F U R U R'"],
  ["Corner twisted · C", "Corner in slot", "R U R' U' R U R' U R U2 R'"],
  ["Corner twisted · D", "Corner in slot", "R U' R' U2 F' U' F"],
  ["Corner twisted · E", "Corner in slot", "R U2 R' U R U' R'"],
];

export const f2lCandidates: Row[] = rows;

export const f2l: AlgSet = {
  id: "f2l",
  title: "F2L: First Two Layers (39 core cases)",
  method: "CFOP",
  stage: "F2L",
  blurb:
    "Pair up a corner with its edge and insert them together. Learn the pattern, then practise recognising it from any angle.",
  view: "net",
  stickering: "full",
  cases: rows.map(([name, group, moves], i) => ({ id: `f2l-${i + 1}`, name, group, algs: [{ moves }] })),
};
