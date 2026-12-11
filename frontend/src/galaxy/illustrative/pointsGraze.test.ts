// S117 (B): the sparkle's per-point edge-on fade (points.ts illPointsGraze, arms.sparklegrazein / out / r) and the
// field stars' own brightness law (armsSparkle.ts fieldStars: sparklefieldslope / range).
import { describe, expect, it } from "vitest";
import { fieldStars } from "./armsSparkle";
import { illDefaults } from "./index";
import { points } from "./points";

describe("the sparkle's per-point edge-on fade (S117, B)", () => {
  it("is off on NGC 4414 and on the Milky Way in place of the camera-level fade", () => {
    const n = illDefaults("ngc_4414");
    expect(n["arms.sparklegrazein"]).toBe(0);
    expect(n["arms.sparklegrazeout"]).toBe(0);
    const m = illDefaults("milky_way");
    expect(m["arms.sparklegraze"]).toBe(0);
    expect(m["arms.sparklegrazein"]).toBeGreaterThan(m["arms.sparklegrazeout"]);
  });

  it("is a uniform of the points' GLSL read by the points hook, a no-op at zero", () => {
    const glsl = points.glsl ?? "";
    expect(glsl).toContain("uniform vec4 illPointsGraze;");
    expect(glsl).toMatch(/float illPointsAt\(vec2 rp\) \{\s*float g = illPointsGrazeAt\(rp\.x\);/);
    expect(glsl).toContain("if (illPointsGraze.x <= 0.0 && illPointsGraze.y <= 0.0) return 1.0;");
  });
});

describe("the field stars' own brightness law (S117, B)", () => {
  const s = { slope: 1.3, range: 400, heightPc: 60, fieldEdge: 13.5, fieldScale: 10, fieldDim: 0.6 } as never;
  it("is the arms' law, capped at 20, while its controls are 0", () => {
    const a = fieldStars(2000, s, 7);
    const b = fieldStars(2000, { ...(s as object), fieldSlope: 0, fieldRange: 0 } as never, 7);
    expect(b.weight).toEqual(a.weight);
    expect(Math.max(...a.weight)).toBeLessThanOrEqual(20 * 0.6 + 1e-6);
  });

  it("spreads wider with a smaller slope and a larger range", () => {
    const a = fieldStars(2000, s, 7);
    const b = fieldStars(2000, { ...(s as object), fieldSlope: 0.8, fieldRange: 100 } as never, 7);
    expect(Math.max(...b.weight)).toBeGreaterThan(Math.max(...a.weight));
  });
});
