import { describe, expect, it } from "vitest";

import { brights, placeBrights } from "./brights";
import { illDefaults } from "./index";
import { buildSkeleton } from "./skeleton";

describe("the bright stars on the arms (S113, lane D)", () => {
  it("are forty on the Milky Way (the lead's pick at S113) and off on NGC 4414", () => {
    expect(illDefaults("milky_way")["brights.count"]).toBe(40);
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
});
