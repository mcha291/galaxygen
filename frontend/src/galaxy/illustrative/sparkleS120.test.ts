// S120 (A): the standout stars - the brightest tier's halo sprite and its brightness steps (armsSparkle.ts).
import { describe, expect, it } from "vitest";
import { haloProfile, haloSteps, rng } from "./armsSparkle";

describe("the standout stars' sprite (S120 A, arms.sparklehugehalo)", () => {
  it("is 1 at the centre, falls to nothing at the edge, and the glow share lifts the wing only", () => {
    expect(haloProfile(0, 0)).toBeCloseTo(1, 6);
    expect(haloProfile(0, 0.3)).toBeCloseTo(1, 6);
    expect(haloProfile(1, 0.3)).toBe(0);
    // No glow: the core alone, nothing a few sigma out.
    expect(haloProfile(0.4, 0)).toBeLessThan(1e-6);
    // With a glow the wing carries light, more with a larger share, and falls monotonically.
    expect(haloProfile(0.4, 0.3)).toBeGreaterThan(haloProfile(0.4, 0.15));
    let last = 2;
    for (let r = 0; r <= 1; r += 0.05) {
      const v = haloProfile(r, 0.2);
      expect(v).toBeLessThanOrEqual(last + 1e-12);
      last = v;
    }
  });
});

describe("the standout stars' brightness steps (S120 A)", () => {
  it("ranks the members by weight, the brightest step the fewest, every member once", () => {
    const next = rng(5);
    const weight = Float32Array.from({ length: 700 }, () => next());
    const idx = Uint32Array.from({ length: 700 }, (_, i) => i);
    const steps = haloSteps(idx, weight, 3);
    expect(steps.map((s) => s.length)).toEqual([400, 200, 100]);
    const all = new Set<number>();
    for (const s of steps) for (const i of s) all.add(i);
    expect(all.size).toBe(700);
    // Every member of a step at least as bright as every member of the steps below.
    for (let s = 1; s < 3; s++) {
      const least = Math.min(...Array.from(steps[s], (i) => weight[i]));
      const most = Math.max(...Array.from(steps[s - 1], (i) => weight[i]));
      expect(least).toBeGreaterThanOrEqual(most);
    }
    // One step: every member on it.
    expect(haloSteps(idx, weight, 1).map((s) => s.length)).toEqual([700]);
  });
});
