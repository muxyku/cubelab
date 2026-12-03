import type { AlgCase } from "./types";

/** Short text for a case tile. The full name is shown in the detail panel. */
export function shortLabel(setId: string, c: AlgCase, index: number): string {
  if (setId === "oll") return c.name.match(/^OLL (\d+)/)?.[1] ?? c.name;
  if (setId === "pll") return c.name.replace(/ perm$/, "");
  if (setId === "f2l") return String(index + 1);
  if (setId === "coll" || setId === "zbll") return c.name.replace("Anti Sune", "AS").replace("Sune", "S");
  const afterDot = c.name.split(" · ");
  return afterDot.length > 1 ? afterDot[afterDot.length - 1] : c.name;
}
