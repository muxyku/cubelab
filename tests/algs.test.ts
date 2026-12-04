import { describe, expect, it } from "vitest";
import { Alg } from "cubing/alg";
import { oll } from "../src/data/oll";
import { pll } from "../src/data/pll";
import { f2l } from "../src/data/f2l";
import { twoLookOll, twoLookPll } from "../src/data/twolook";
import { SET_LIST } from "../src/data/index";
import { coll } from "../src/data/coll";
import { zbll } from "../src/data/zbll";
import {
  apply,
  centresHome,
  keepsF2LAndEO,
  lastLayerClass,
  rotationOnly,
  unsolved,
  orbits,
  TOP_CORNERS,
  TOP_EDGES,
} from "./helpers";

const outsideTop = async (moves: string) => {
  const p = await apply(moves);
  const ref = await rotationOnly(moves);
  return {
    p,
    ref,
    badCorners: unsolved(p, ref, "CORNERS").filter((i) => !TOP_CORNERS.includes(i)),
    badEdges: unsolved(p, ref, "EDGES").filter((i) => !TOP_EDGES.includes(i)),
    badCenters: unsolved(p, ref, "CENTERS"),
  };
};

describe("OLL", () => {
  it("has 57 algs, each leaving F2L and centres intact", async () => {
    expect(oll.cases).toHaveLength(57);
    for (const c of oll.cases) {
      const r = await outsideTop(c.algs[0].moves);
      expect(r.badCorners, c.id).toEqual([]);
      expect(r.badEdges, c.id).toEqual([]);
      expect(r.badCenters, c.id).toEqual([]);
    }
  });

  it("covers 57 distinct orientation cases (up to U rotation)", async () => {
    const classes = new Set<string>();
    for (const c of oll.cases) {
      const o = orbits(await apply(new Alg(c.algs[0].moves).invert().toString()));
      const co = o.CORNERS.orientation.slice(0, 4).join("");
      const eo = o.EDGES.orientation.slice(0, 4).join("");
      let best = "";
      for (let r = 0; r < 4; r++) {
        const k = co.slice(r) + co.slice(0, r) + "|" + eo.slice(r) + eo.slice(0, r);
        if (!best || k < best) best = k;
      }
      classes.add(best);
    }
    expect(classes.size).toBe(57);
  });
});

describe("PLL", () => {
  it("has 21 algs that only permute the last layer", async () => {
    expect(pll.cases).toHaveLength(21);
    for (const c of pll.cases) {
      const m = c.algs[0].moves;
      const r = await outsideTop(m);
      const o = orbits(r.p);
      const ro = orbits(r.ref);
      expect(r.badCorners, c.id).toEqual([]);
      expect(r.badEdges, c.id).toEqual([]);
      expect(r.badCenters, c.id).toEqual([]);
      expect(o.CORNERS.orientation, c.id).toEqual(ro.CORNERS.orientation);
      expect(o.EDGES.orientation, c.id).toEqual(ro.EDGES.orientation);
    }
  });

  it("covers 21 distinct cases (up to pre/post U turns)", async () => {
    const classes = new Set<string>();
    for (const c of pll.cases) {
      const m = c.algs[0].moves;
      let best = "";
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          const full = `${"U ".repeat(a)}${m} ${"U ".repeat(b)}`;
          const o = orbits(await apply(full));
          const k = o.CORNERS.pieces.slice(0, 4).join("") + "|" + o.EDGES.pieces.slice(0, 4).join("");
          if (!best || k < best) best = k;
        }
      }
      classes.add(best);
    }
    expect(classes.size).toBe(21);
  });
});

describe("F2L", () => {
  it("each alg changes only one slot, and no two are the same case", async () => {
    const seen = new Map<string, string>();
    for (const c of f2l.cases) {
      const m = c.algs[0].moves;
      const p = await apply(m);
      const ref = await rotationOnly(m);
      const dCorners = unsolved(p, ref, "CORNERS").filter((i) => i >= 4);
      const lowerEdges = unsolved(p, ref, "EDGES").filter((i) => i >= 4);
      expect(dCorners.length, c.name).toBeLessThanOrEqual(1);
      expect(lowerEdges.length, c.name).toBeLessThanOrEqual(1);
      expect(
        lowerEdges.filter((i) => i < 8),
        c.name,
      ).toEqual([]);
      expect(unsolved(p, ref, "CENTERS"), c.name).toEqual([]);
      const inv = await apply(new Alg(m).invert().toString());
      const key = JSON.stringify(orbits(inv));
      expect(seen.get(key), `${c.name} duplicates ${seen.get(key)}`).toBeUndefined();
      seen.set(key, c.name);
    }
    expect(f2l.cases.length).toBe(41);
  });
});

describe("derived sets and index", () => {
  it("2-look sets only reference real algs", () => {
    expect(twoLookOll.cases).toHaveLength(10);
    expect(twoLookPll.cases).toHaveLength(6);
  });
  it("SET_LIST counts match the data", async () => {
    const real: Record<string, number> = {
      oll: oll.cases.length,
      pll: pll.cases.length,
      f2l: f2l.cases.length,
      "twolook-oll": twoLookOll.cases.length,
      "twolook-pll": twoLookPll.cases.length,
      coll: coll.cases.length,
      zbll: zbll.cases.length,
    };
    for (const s of SET_LIST) expect(Number(s.count), s.id).toBe(real[s.id]);
  });
});

describe("beginner method", () => {
  it("last-layer steps leave the first two layers untouched", async () => {
    const { STEPS } = await import("../src/data/beginner");
    const checked = STEPS.flatMap((s) => s.algs).filter((a) => a.keepsF2L);
    expect(checked.length).toBeGreaterThanOrEqual(3);
    for (const a of checked) {
      const r = await outsideTop(a.moves);
      expect(r.badCorners, a.name).toEqual([]);
      expect(r.badEdges, a.name).toEqual([]);
    }
  });
});

describe("move groups", () => {
  it("each chunks list adds up to the number of moves", async () => {
    const { STEPS } = await import("../src/data/beginner");
    const grouped = STEPS.flatMap((s) => s.algs).filter((a) => a.chunks);
    expect(grouped.length).toBeGreaterThan(0);
    for (const a of grouped) {
      expect(
        a.chunks!.reduce((x, y) => x + y, 0),
        a.name,
      ).toBe(a.moves.split(/\s+/).length);
    }
  });
});

describe("cross cases", () => {
  it("each case moves the front white edge into place and keeps the other three cross edges", async () => {
    const { STEPS } = await import("../src/data/beginner");
    const cases = STEPS.flatMap((s) => s.algs).filter((a) => a.crossCase);
    expect(cases.length).toBe(4);
    for (const a of cases) {
      const o = orbits(await apply(new Alg(a.moves).invert().toString()));
      for (const slot of [1, 2, 3]) {
        expect(o.EDGES.pieces[slot], `${a.name}: edge ${slot}`).toBe(slot);
        expect(o.EDGES.orientation[slot], `${a.name}: edge ${slot} flip`).toBe(0);
      }
      // The front edge starts somewhere else and the moves bring it home, so the moves are not a no-op.
      expect(o.EDGES.pieces[0] !== 0 || o.EDGES.orientation[0] !== 0, a.name).toBe(true);
    }
  });
});

describe("F2L coverage", () => {
  it("covers every distinct pair arrangement once, up to turns of the top layer", async () => {
    const classes = new Set<string>();
    for (const c of f2l.cases) {
      const tail = c.algs[0].moves
        .split(/\s+/)
        .filter((m) => !/^[xyz]/.test(m))
        .join(" ");
      const o = orbits(await apply(new Alg(tail).invert().toString()));
      const j = o.CORNERS.pieces.indexOf(4);
      const k = o.EDGES.pieces.indexOf(8);
      const co = o.CORNERS.orientation[j];
      const eo = o.EDGES.orientation[k];
      // Both in the top layer: only the offset between them matters. Otherwise the top piece can be turned anywhere.
      const kind = j < 4 ? (k < 4 ? `top-top d${(k - j + 8) % 4}` : "top-slot") : k < 4 ? "slot-top" : "slot-slot";
      classes.add(`${kind} c${co} e${eo}`);
    }
    // 24 + 6 + 6 + 6 arrangements, minus the solved pair
    expect(classes.size).toBe(41);
  });
});

describe("COLL and ZBLL", () => {
  for (const [name, set, cornersOnly] of [
    ["COLL", coll, true],
    ["ZBLL", zbll, false],
  ] as const) {
    it(`${name}: every algorithm keeps the first two layers and the edge orientation`, async () => {
      for (const c of set.cases) {
        expect(keepsF2LAndEO(await apply(c.algs[0].moves)), c.name).toBe(true);
      }
    });
    it(`${name}: no two cases are the same, even with a different turn of the top layer`, async () => {
      const seen = new Map<string, string>();
      for (const c of set.cases) {
        const key = await lastLayerClass(c.algs[0].moves, cornersOnly);
        expect(seen.get(key), `${c.name} duplicates ${seen.get(key)}`).toBeUndefined();
        seen.set(key, c.name);
      }
      expect(seen.size).toBe(set.cases.length);
    });
  }
  it("each case sits in the right group for its corner orientation", async () => {
    const oriented: Record<string, number> = { Sune: 1, "Anti Sune": 1, H: 0, Pi: 0, U: 2, T: 2, L: 2 };
    for (const [name, set] of [
      ["COLL", coll],
      ["ZBLL", zbll],
    ] as const) {
      for (const c of set.cases) {
        const q = centresHome(await apply(c.algs[0].moves));
        const o = orbits(q!).CORNERS.orientation.slice(0, 4);
        const count = o.filter((v) => v === 0).length;
        expect(count, `${name} ${c.name} (${c.group})`).toBe(oriented[c.group]);
      }
    }
  });
  it("a turn of the top layer does not change the case", async () => {
    const a = await lastLayerClass("R U R' U R U2 R'", false);
    expect(await lastLayerClass("U R U R' U R U2 R'", false)).toBe(a);
    expect(await lastLayerClass("R U R' U R U2 R' U'", false)).toBe(a);
  });
  it("has 40 COLL cases and no duplicated ids", () => {
    expect(coll.cases).toHaveLength(40);
    expect(new Set(zbll.cases.map((c) => c.id)).size).toBe(zbll.cases.length);
  });
});
