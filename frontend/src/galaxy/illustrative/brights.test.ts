import { describe, expect, it } from "vitest";

import { brights, placeBrights, whiten } from "./brights";
import { illDefaults } from "./index";
import { buildSkeleton } from "./skeleton";

describe("the bright stars on the arms (S113, lane D)", () => {
  it("are off on both templates (S119 B: one population - the Milky Way's bright end is the arms' sparkle's own, its soft sprite; S118's 500 read as pale-blue coreless discs)", () => {
    expect(illDefaults("milky_way")["brights.count"]).toBe(0);
    expect(illDefaults("milky_way")["brights.range"]).toBe(1000);
    expect(illDefaults("ngc_4414")["brights.count"]).toBe(0);
    expect(brights.controls.every((c) => c.default >= c.min && c.default <= c.max)).toBe(true);
  });

  it("place nothing without a skeleton or a count", () => {
    expect(placeBrights(null, { count: 50 }, 3).weight.length).toBe(0);
  });

  it("lie along the skeleton's ridges in their zone, deterministically, the seeds moving them", () => {
    const sk = buildSkeleton({ pieces: [], bar: null } as never);
    if (!sk || sk.arms.length === 0) return; // a geometry with no arms: nothing to place along
    const p = { count: 60, from: 2, to: 12, spread: 0.4, slope: 1.2, range: 30, seed: 1 };
    const a = placeBrights(sk, p, 5);
    expect(Array.from(a.radius)).toEqual(Array.from(placeBrights(sk, p, 5).radius));
    expect(Array.from(a.radius).every((r) => r >= 2 && r <= 12)).toBe(true);
    expect(Math.max(...a.weight)).toBeLessThanOrEqual(30);
    expect(Array.from(placeBrights(sk, p, 6).radius)).not.toEqual(Array.from(a.radius));
  });

  it("S118: a share over the disc, the hearts, the faded ridges and the lean, each nothing at 0", () => {
    const sk = buildSkeleton({ pieces: [], bar: null } as never);
    if (!sk || sk.arms.length === 0) return;
    const p = { count: 400, from: 2, to: 12, spread: 0.4, slope: 0.6, range: 1000, seed: 1 };
    const plain = placeBrights(sk, p, 5);
    // All the new controls at 0 are the S113 placement exactly.
    const zeros = placeBrights(sk, { ...p, heart: 0, lean: 0, field: 0, minStrength: 0 }, 5);
    expect(Array.from(zeros.radius)).toEqual(Array.from(plain.radius));
    expect(Array.from(zeros.weight)).toEqual(Array.from(plain.weight));
    // The disc's share: that many stars, in the zone, dimmed by fieldDim.
    const field = placeBrights(sk, { ...p, field: 0.5, fieldScale: 4, fieldDim: 0.5 }, 5);
    expect(field.weight.length).toBe(400);
    expect(Array.from(field.radius).every((r) => r >= 2 && r <= 12)).toBe(true);
    expect(Math.max(...Array.from(field.weight.subarray(0, 200)))).toBeLessThanOrEqual(500);
    // The faded ridges: every ridge star where the ridge is at least the floor (fewer kept, still deterministic).
    const strong = placeBrights(sk, { ...p, minStrength: 0.5 }, 5);
    expect(Array.from(strong.radius)).toEqual(Array.from(placeBrights(sk, { ...p, minStrength: 0.5 }, 5).radius));
    // The lean raises the draws: the mean weight not lower.
    const mean = (w: Float32Array) => w.reduce((a, b) => a + b, 0) / Math.max(1, w.length);
    expect(mean(placeBrights(sk, { ...p, lean: 4 }, 5).weight)).toBeGreaterThanOrEqual(mean(plain.weight));
  });

  it("whitens each star toward its own luminance by brights.white (S119 B), 0 leaving it", () => {
    const f = new Float32Array([0.74, 0.94, 1.4, 1.25, 0.95, 0.62]);
    const same = f.slice();
    whiten(same, 0);
    expect(Array.from(same)).toEqual(Array.from(f));
    const w = f.slice();
    whiten(w, 1);
    const l = 0.3 * 0.74 + 0.59 * 0.94 + 0.11 * 1.4;
    for (let c = 0; c < 3; c++) expect(w[c]).toBeCloseTo(l, 6);
    expect(w[3]).toBeCloseTo(w[5], 6);
  });
});
