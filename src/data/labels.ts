import type { AlgCase } from "./types";

/** Short text for a case tile. The full name is shown in the detail panel. */
export function shortLabel(setId: string, c: AlgCase, index: number): string {
  if (setId === "oll") {
    const num = c.name.match(/^OLL (\d+)/)?.[1] ?? c.name;
    const nick = c.name.split(" · ")[1]?.replace(/\s*\(.*\)$/, "");
    return nick ? `${num} · ${nick}` : num;
  }
  if (setId === "pll") return c.name.replace(/ perm$/, "");
  if (setId === "f2l") return String(index + 1);
  if (setId === "coll" || setId === "zbll") return c.name.replace("Anti Sune", "AS").replace("Sune", "S");
  const afterDot = c.name.split(" · ");
  return afterDot.length > 1 ? afterDot[afterDot.length - 1] : c.name;
}
