// S120 (A): the standout stars - the brightest tier's halo sprite and its brightness steps (armsSparkle.ts).
import { describe, expect, it } from "vitest";
import { bunchNoise, haloProfile, haloSteps, rng, spacedTop, topTier, unlifted } from "./armsSparkle";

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

describe("the standout stars spread (S120 A second pass, arms.sparklehugespace)", () => {
  it("takes the brightest by rank, none within the spacing of another, never a field star", () => {
    const next = rng(9);
    const n = 2000;
    const positions = new Float32Array((n + 100) * 3);
    for (let i = 0; i < n + 100; i++) {
      positions[3 * i] = 4 * next();
      positions[3 * i + 2] = 4 * next();
    }
    const rank = Float32Array.from({ length: n + 100 }, () => next());
    const t = spacedTop(new Uint8Array(n + 100), rank, n, 0.02, positions, 0.3);
    const chosen = Array.from(t.keys()).filter((i) => t[i] === 2);
    expect(chosen.length).toBeGreaterThan(0);
    expect(chosen.length).toBeLessThanOrEqual(40);
    expect(chosen.every((i) => i < n)).toBe(true);
    for (const a of chosen) for (const b of chosen) if (a < b) expect(Math.hypot(positions[3 * a] - positions[3 * b], positions[3 * a + 2] - positions[3 * b + 2])).toBeGreaterThanOrEqual(0.3);
    // The brightest arm point is always taken; spacing 0 is topTier on the rank.
    let best = 0;
    for (let i = 1; i < n; i++) if (rank[i] > rank[best]) best = i;
    expect(t[best]).toBe(2);
    expect(Array.from(spacedTop(new Uint8Array(n + 100), rank, n, 0.02, positions, 0))).toEqual(Array.from(topTier(new Uint8Array(n + 100), rank, n, 0.02)));
  });

  it("divides the bunches' lift back out of the weights, and leaves them at bunchBright 0", () => {
    const positions = Float32Array.from([1, 0, -2, 3, 0, 1.5]);
    const w = Float32Array.from([2, 5]);
    expect(Array.from(unlifted(w, positions, 2, 0, 400))).toEqual([2, 5]);
    const u = unlifted(w, positions, 2, 1.2, 1200);
    for (let i = 0; i < 2; i++) {
      const lift = Math.max(0.2, 1 + 1.2 * (2 * bunchNoise(positions[3 * i] / 1.2, -positions[3 * i + 2] / 1.2) - 1));
      expect(u[i]).toBeCloseTo(w[i] / lift, 5);
    }
  });
});
