import type { AlgSet } from "./types";

export interface SetMeta {
  id: string;
  label: string;
  method: AlgSet["method"];
  level: "Beginner" | "Intermediate" | "Advanced";
  count: string;
}

export const SET_LIST: SetMeta[] = [
  { id: "twolook-oll", label: "2-look OLL", method: "CFOP", level: "Intermediate", count: "10" },
  { id: "twolook-pll", label: "2-look PLL", method: "CFOP", level: "Intermediate", count: "6" },
  { id: "f2l", label: "F2L", method: "CFOP", level: "Intermediate", count: "41" },
  { id: "oll", label: "Full OLL", method: "CFOP", level: "Advanced", count: "57" },
  { id: "pll", label: "Full PLL", method: "CFOP", level: "Advanced", count: "21" },
  { id: "coll", label: "COLL", method: "CFOP", level: "Advanced", count: "40" },
  { id: "zbll", label: "ZBLL", method: "CFOP", level: "Advanced", count: "472" },
];

const loaders: Record<string, () => Promise<AlgSet>> = {
  oll: () => import("./oll").then((m) => m.oll),
  pll: () => import("./pll").then((m) => m.pll),
  f2l: () => import("./f2l").then((m) => m.f2l),
  coll: () => import("./coll").then((m) => m.coll),
  zbll: () => import("./zbll").then((m) => m.zbll),
  "twolook-oll": () => import("./twolook").then((m) => m.twoLookOll),
  "twolook-pll": () => import("./twolook").then((m) => m.twoLookPll),
};

export function loadSet(id: string): Promise<AlgSet> {
  const l = loaders[id];
  if (!l) throw new Error(`Unknown algorithm set: ${id}`);
  return l();
}
