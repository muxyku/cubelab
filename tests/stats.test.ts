import { describe, expect, it } from "vitest";
import {
  bestAo,
  bestSingle,
  currentAo,
  effective,
  formatMs,
  sessionMean,
  trimmedMean,
  type Solve,
} from "../src/timer/stats";

const mk = (ms: number, penalty: Solve["penalty"] = 0): Solve => ({
  id: Math.random(),
  ms,
  penalty,
  scramble: "",
  ts: 0,
});

describe("stats", () => {
  it("applies +2 and DNF", () => {
    expect(effective(mk(10000, 2))).toBe(12000);
    expect(effective(mk(10000, "DNF"))).toBe(Infinity);
  });
  it("ao5 drops best and worst", () => {
    expect(trimmedMean([9000, 10000, 11000, 12000, 20000])).toBeCloseTo(11000);
  });
  it("one DNF in ao5 is dropped as the worst, two make it DNF", () => {
    expect(trimmedMean([9000, 10000, 11000, 12000, Infinity])).toBeCloseTo(11000);
    expect(trimmedMean([9000, 10000, 11000, Infinity, Infinity])).toBe(Infinity);
  });
  it("ao12 trims 1 each side, ao100 trims 5 each side", () => {
    const t12 = Array.from({ length: 12 }, (_, i) => (i + 1) * 1000);
    expect(trimmedMean(t12)).toBeCloseTo(6500);
    const t100 = Array.from({ length: 100 }, (_, i) => (i + 1) * 100);
    expect(trimmedMean(t100)).toBeCloseTo(5050);
    expect(trimmedMean([...t100.slice(0, 95), ...Array(5).fill(Infinity)])).not.toBe(Infinity);
    expect(trimmedMean([...t100.slice(0, 94), ...Array(6).fill(Infinity)])).toBe(Infinity);
  });
  it("returns null until there are enough solves", () => {
    expect(currentAo([mk(1), mk(2)], 5)).toBeNull();
    expect(bestAo([mk(1), mk(2)], 5)).toBeNull();
  });
  it("bestAo finds the best window", () => {
    const s = [20000, 19000, 18000, 17000, 16000, 9000, 9500, 10000, 10500, 11000].map((x) => mk(x));
    expect(bestAo(s, 5)).toBeCloseTo(10000);
    expect(currentAo(s, 5)).toBeCloseTo(10000);
  });
  it("single and mean ignore DNFs", () => {
    const s = [mk(10000), mk(8000, 2), mk(5000, "DNF")];
    expect(bestSingle(s)).toBe(10000);
    expect(sessionMean(s)).toBeCloseTo(10000);
  });
  it("formats times", () => {
    expect(formatMs(12345)).toBe("12.35");
    expect(formatMs(65430)).toBe("1:05.43");
    expect(formatMs(9000, 2)).toBe("9.00+");
    expect(formatMs(9000, "DNF")).toBe("DNF");
    expect(formatMs(null)).toBe("n/a");
  });
});
