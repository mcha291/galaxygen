// S114 (lane C): NGC 4414's broad dust bands (flocArcs.ts) - the controls, the uniforms and the GLSL's place in the
// floc feature. What the bands look like is judged on the frames; here: that nothing of them runs where they are off,
// that the GLSL can compile where it is put, and that the uniforms say what the sliders say.

import { describe, expect, it } from "vitest";

import { floc } from "./floc";
import { ARC_CONTROLS, ARC_GLSL, arcUniforms } from "./flocArcs";
import { SHINE_GLSL } from "./flocShine";
import { illDefaults, paramsOf } from "./index";

const values = (template: string | null, over: Record<string, number> = {}) =>
  floc.uniforms!({ ...paramsOf(floc, illDefaults(template)), ...over }, { template, frame: null }) as Record<string, number[]>;
const v = (over: Record<string, number>) => (k: string) => over[k] ?? ARC_CONTROLS.find((c) => c.key === k)?.default ?? 0;
const UNIFORMS = ["illFlocAcA", "illFlocAcB", "illFlocAcC", "illFlocAcD", "illFlocAcE", "illFlocAcF", "illFlocAcG", "illFlocAcH", "illFlocAcI"];

describe("the broad dust bands (S114, lane C)", () => {
  it("draws none on the Milky Way, none in another style, and bands on NGC 4414", () => {
    expect(values("milky_way").illFlocAcA[0]).toBe(0);
    expect(values(null).illFlocAcA[0]).toBe(0);
    expect(values("ngc_4414").illFlocAcA[0]).toBeGreaterThan(0);
    expect(values("ngc_4414", { style: 0 }).illFlocAcA[0]).toBe(0);
    // The Milky Way's value of every control is the control's own default: a per-template value is NGC 4414's only.
    for (const c of ARC_CONTROLS) expect(Object.keys(c.perTemplate ?? {}).filter((t) => t !== "ngc_4414"), c.key).toEqual([]);
  });

  it("names every control once, each a slider of the floc feature with its default inside its range", () => {
    const keys = floc.controls.map((c) => c.key);
    for (const c of ARC_CONTROLS) {
      expect(keys.filter((k) => k === c.key).length, c.key).toBe(1);
      expect(c.key.startsWith("sweep"), c.key).toBe(true);
      for (const value of [c.default, ...Object.values(c.perTemplate ?? {})]) {
        expect(value, c.key).toBeGreaterThanOrEqual(c.min);
        expect(value, c.key).toBeLessThanOrEqual(c.max);
      }
    }
  });

  it("hands the march whole windings a turn, the pitch's tangent, half the width and sizes in kpc", () => {
    const u = arcUniforms(v({ sweep: 1, sweepCount: 9.4, sweepPitch: 14, sweepWidth: 0.4, sweepRagSize: 300, sweepKnotSize: 200, sweepWanderSize: 2000, sweepFeatherWidth: 100, sweepFeatherAngle: 20 }), true);
    expect(u.illFlocAcA[0]).toBe(1);
    expect(u.illFlocAcA[1]).toBe(9);
    expect(u.illFlocAcA[2]).toBeCloseTo(Math.tan((14 * Math.PI) / 180), 12);
    expect(u.illFlocAcA[3]).toBeCloseTo(0.2, 12);
    expect(u.illFlocAcB[1]).toBeCloseTo(2, 12);
    expect(u.illFlocAcC[1]).toBeCloseTo(0.3, 12);
    expect(u.illFlocAcC[3]).toBeCloseTo(0.2, 12);
    expect(u.illFlocAcG[2]).toBeCloseTo(Math.tan((20 * Math.PI) / 180), 12);
    expect(u.illFlocAcG[3]).toBeCloseTo(0.1, 12);
    // Off outside the plane style whatever the depth; every array four numbers, all finite.
    const off = arcUniforms(v({ sweep: 2 }), false);
    expect(off.illFlocAcA[0]).toBe(0);
    for (const name of UNIFORMS) {
      expect(u[name]?.length, name).toBe(4);
      for (const x of u[name]) expect(Number.isFinite(x), name).toBe(true);
    }
    expect(Object.keys(u).sort()).toEqual([...UNIFORMS].sort());
  });

  it("keeps the uniforms safe at the sliders' ends (no zero size, no zero width)", () => {
    const lo = arcUniforms((k) => ARC_CONTROLS.find((c) => c.key === k)!.min, true);
    expect(lo.illFlocAcA[1]).toBeGreaterThanOrEqual(2);
    expect(lo.illFlocAcA[3]).toBeGreaterThan(0);
    for (const [name, i] of [["illFlocAcB", 1], ["illFlocAcB", 2], ["illFlocAcC", 1], ["illFlocAcC", 3], ["illFlocAcD", 3], ["illFlocAcE", 0], ["illFlocAcE", 1], ["illFlocAcG", 3], ["illFlocAcH", 0]] as const) {
      expect(lo[name][i], `${name}[${i}]`).toBeGreaterThan(0);
    }
  });

  it("puts the GLSL after the light's (it calls its noises) and before the veil, every uniform declared above its use", () => {
    const glsl = floc.glsl ?? "";
    const at = glsl.indexOf(ARC_GLSL);
    expect(at).toBeGreaterThan(glsl.indexOf(SHINE_GLSL));
    expect(at).toBeLessThan(glsl.indexOf("vec3 illFlocVeil(vec2 rp)"));
    for (const name of UNIFORMS) {
      const declared = glsl.indexOf(`uniform vec4 ${name};`);
      expect(declared, name).toBeGreaterThanOrEqual(0);
      expect(glsl.indexOf(`${name}.`), name).toBeGreaterThan(declared);
      expect(glsl.split(`uniform vec4 ${name};`).length, name).toBe(2);
    }
    // In the vertex shaders too (FluxPoints): no sampler, no screen derivative.
    expect(ARC_GLSL).not.toMatch(/sampler|dFdx|dFdy|fwidth|texture\(/);
    // The veil calls the bands only in the plane style and only while they are on.
    expect(glsl).toMatch(/if \(illFlocStyle > 0\.5 && illFlocAcA\.x > 0\.0\) \{\s*vec4 arcs = illFlocArcs\(rp\);/);
  });

  it("opens the bands' gaps only where the share is set: 0 on the Milky Way, NGC 4414's own (S117)", () => {
    expect(values("milky_way").illFlocAcF[2]).toBe(0);
    expect(values("ngc_4414").illFlocAcF[2]).toBeGreaterThan(0);
    const u = arcUniforms(v({ sweepBreak: 0.4, sweepBreakSize: 300, sweepBreakSoft: 0.2 }), true);
    expect(u.illFlocAcF[2]).toBe(0.4);
    expect(u.illFlocAcF[3]).toBeCloseTo(0.3, 9);
    expect(u.illFlocAcI[1]).toBe(0.2);
    // The gaps' level and edge: none of it runs at a share of 0.
    expect(ARC_GLSL).toContain("if (illFlocAcF.z > 0.0 && body > 0.0)");
  });
});
