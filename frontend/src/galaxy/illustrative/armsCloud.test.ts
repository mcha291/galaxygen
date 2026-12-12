// S116 (B): the ribbon's cloudlets (a veil on the arms' crest) and the disc light's reach.
import { describe, expect, it } from "vitest";
import { CLOUD_TEAL, arms, cloudUniforms } from "./arms";
import { illGlsl } from "./index";

describe("the arms' cloudlets and reach (S116 B)", () => {
  it("are off at their defaults: gain 0 and power 0", () => {
    const u = cloudUniforms({});
    expect(u.illArmsCloud[0]).toBe(0);
    expect(u.illArmsReach[0]).toBe(0);
  });

  it("clamp the cover and the crest below 1 and the size above 0", () => {
    const u = cloudUniforms({ cloud: 2, cloudsize: 0, cloudcover: 5, cloudcrest: 5 });
    expect(u.illArmsCloud[1]).toBeCloseTo(1 / 0.02, 6);
    expect(u.illArmsCloud[2]).toBeLessThan(1);
    expect(u.illArmsCloud[3]).toBeLessThan(1);
  });

  it("take their noise offset from the skeleton's seed (a rerolled galaxy has its own cloudlets)", () => {
    expect(cloudUniforms({ skelseed: 23 }).illArmsCloudSeed).not.toEqual(cloudUniforms({ skelseed: 24 }).illArmsCloudSeed);
    expect(cloudUniforms({ skelseed: 23 }).illArmsCloudSeed).toEqual(cloudUniforms({ skelseed: 23 }).illArmsCloudSeed);
  });

  it("tint toward a teal of unit mean, greener and bluer than red", () => {
    const t = cloudUniforms({ cloudteal: 1 }).illArmsCloudTint;
    expect((t[0] + t[1] + t[2]) / 3).toBeCloseTo(1, 6);
    expect(t[0]).toBeLessThan(t[1]);
    expect(CLOUD_TEAL[2]).toBeGreaterThan(CLOUD_TEAL[0]);
  });

  it("draw the cloudlets as a veil (once per ray, faded at the grazing handover) and the reach in the light", () => {
    expect(arms.hooks?.veil).toBe("illArmsCloudMul");
    const g = illGlsl(true);
    expect(g).toContain("illGrazeMul3(illArmsCloudMul(rp))");
    expect(g).toContain("illArmsShaped(rp) * illArmsBarLight(rp) * illArmsReachMul(rp)");
  });

  it("keep off the drawn bar only when asked (S116 B2), through a prototype of the bar's outline radius", () => {
    expect(cloudUniforms({}).illArmsCloudBar).toEqual([0, 1.5]);
    expect(cloudUniforms({ cloudbar: 2, cloudbarreach: 0 }).illArmsCloudBar).toEqual([1, 0.1]);
    const g = arms.glsl ?? "";
    expect(g.indexOf("float illArmsCloudBarE(vec2 rp);")).toBeLessThan(g.indexOf("vec3 illArmsCloudMul(vec2 rp)"));
    expect(g).toContain("float illArmsCloudBarE(vec2 rp) { return illArmsBarAdd.x > 0.0 ? illArmsBarAddE(rp) : 1e9; }");
    for (const key of ["cloudbar", "cloudbarreach"]) expect(arms.controls.find((x) => x.key === key)?.perTemplate?.ngc_4414).toBeUndefined();
  });

  it("fray, soften and let down the outer puffs only when asked (S116 B2)", () => {
    expect(cloudUniforms({}).illArmsCloudOut).toEqual([0, 0, 0, 0]);
    expect(cloudUniforms({ cloudfray: 0.4, cloudsoft: 3, cloudfall: -1, cloudout: 9 }).illArmsCloudOut).toEqual([0.4, 1, 0, 9]);
    const g = arms.glsl ?? "";
    expect(g).toContain("uniform vec4 illArmsCloudOut;");
    // At all zeros the S116 (B) body, term for term.
    expect(g).toContain("p = 0.55 * smoothstep(k, 1.0, n1) + 0.3 * smoothstep(k, 1.0, n2) * (0.4 + n1) + 0.25 * smoothstep(k, 1.0, n3) * (0.3 + n1 + n2) * 0.6;");
    for (const key of ["cloudfray", "cloudsoft", "cloudfall", "cloudout", "sparklegraze"]) {
      const c = arms.controls.find((x) => x.key === key);
      expect(c).toBeDefined();
      expect(c?.perTemplate?.ngc_4414).toBeUndefined();
    }
  });

  it("are controls of the arms with a value on the Milky Way only (NGC 4414 at the defaults)", () => {
    for (const key of ["cloud", "reach"]) {
      const c = arms.controls.find((x) => x.key === key);
      expect(c).toBeDefined();
      expect(c?.default).toBe(0);
      expect(c?.perTemplate?.ngc_4414).toBeUndefined();
    }
  });
});

describe("the outer disc's grey-lavender tint (S118 B)", () => {
  it("is off at its default: no switch, an identity tint", () => {
    const u = cloudUniforms({});
    expect(u.illArmsOuterAt[2]).toBe(0);
    expect(u.illArmsOuterTint).toEqual([1, 1, 1]);
  });

  it("tints toward less blue and a little more red, of unit mean, between its radii", () => {
    const u = cloudUniforms({ outertint: 1, outertintfrom: 9, outertintto: 18 });
    const t = u.illArmsOuterTint;
    expect((t[0] + t[1] + t[2]) / 3).toBeCloseTo(1, 6);
    expect(t[0]).toBeGreaterThan(t[2]);
    expect(u.illArmsOuterAt).toEqual([9, 18, 1]);
  });

  it("keeps its full radius beyond its start", () => {
    expect(cloudUniforms({ outertint: 0.5, outertintfrom: 12, outertintto: 5 }).illArmsOuterAt[1]).toBeGreaterThan(12);
  });
});
