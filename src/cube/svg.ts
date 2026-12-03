import type { TopView } from "./state";

export const COLOUR: Record<string, string> = {
  W: "#ffffff",
  Y: "#ffd500",
  R: "#c41e3a",
  O: "#ff5800",
  G: "#009b48",
  B: "#0051ba",
};
const GREY = "#c7c7cc";

/** Colour letters on the stickers, for people who find the colours hard to tell apart. */
export const lettersOn = () => {
  try {
    return localStorage.getItem("cubelab-letters") === "1";
  } catch {
    return false;
  }
};
export const letterInk = (ch: string) => ("RBG".includes(ch) ? "#ffffff" : "#1d1d1f");

export interface TopOptions {
  /** Hide the colours of the corners. */
  grey?: boolean;
  /** Circled stickers: t0-t8 (top face), f/b/l/r0-2 (side rows). */
  rings?: Iterable<string>;
}

/** Top-down picture of the cube: the top face plus the first row of each side. Plain SVG, no WebGL. */
export function topSVG(v: TopView, opts: TopOptions = {}): string {
  const rings = new Set(opts.rings ?? []);
  const letters = lettersOn();
  const cell = (ch: string, key: string, x: number, y: number, w: number, h: number, corner: boolean) => {
    const c = opts.grey && corner ? GREY : (COLOUR[ch] ?? GREY);
    const ring = rings.has(key);
    const shown =
      letters && c !== GREY
        ? `<text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" dominant-baseline="central" font-size="${h < 12 ? 7 : 11}" font-weight="700" fill="${letterInk(ch)}">${ch}</text>`
        : "";
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="${ring ? "var(--accent-fill)" : "rgba(0,0,0,.4)"}" stroke-width="${ring ? 3 : 1}"/>${shown}`;
  };
  const step = 22;
  let out = "";
  for (let i = 0; i < 9; i++) {
    out += cell(v.top[i], "t" + i, 14 + (i % 3) * step, 14 + Math.floor(i / 3) * step, 20, 20, i % 2 === 0 && i !== 4);
  }
  for (let i = 0; i < 3; i++) {
    const corner = i !== 1;
    out += cell(v.b[i], "b" + i, 14 + i * step, 1, 20, 9, corner);
    out += cell(v.f[i], "f" + i, 14 + i * step, 84, 20, 9, corner);
    out += cell(v.l[i], "l" + i, 1, 14 + i * step, 9, 20, corner);
    out += cell(v.r[i], "r" + i, 88, 14 + i * step, 9, 20, corner);
  }
  return `<svg viewBox="0 0 98 98" aria-hidden="true">${out}</svg>`;
}
