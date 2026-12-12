// S114 (lane C): NGC 4414's broad dust bands (flocArcs.ts) - the controls, the uniforms and the GLSL's place in the
// floc feature. What the bands look like is judged on the frames; here: that nothing of them runs where they are off,
// that the GLSL can compile where it is put, and that the uniforms say what the sliders say.

import { describe, expect, it } from "vitest";

import { floc } from "./floc";
import { ARC_CONTROLS, ARC_GLSL, arcGN, arcHash, arcLevelAt, arcSetAt, arcUniforms } from "./flocArcs";
import { GlslMini } from "./glslMini";
import { sparkBandsOf } from "./floc";
import { SHINE_GLSL } from "./flocShine";
import { illDefaults, paramsOf } from "./index";

const values = (template: string | null, over: Record<string, number> = {}) =>
  floc.uniforms!({ ...paramsOf(floc, illDefaults(template)), ...over }, { template, frame: null }) as Record<string, number[]>;
const v = (over: Record<string, number>) => (k: string) => over[k] ?? ARC_CONTROLS.find((c) => c.key === k)?.default ?? 0;
const UNIFORMS = ["illFlocAcA", "illFlocAcB", "illFlocAcC", "illFlocAcD", "illFlocAcE", "illFlocAcF", "illFlocAcG", "illFlocAcH", "illFlocAcI", "illFlocAcJ", "illFlocAcK"];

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
    expect(glsl).toMatch(/if \(illFlocStyle > 0\.5 && illFlocAcA\.x > 0\.0\) \{\s*vec4 arcs = illFlocArcs\(rp, puffs\);/);
  });

  it("opens the bands' gaps only where the share is set: 0 on both templates as shipped (S117)", () => {
    expect(values("milky_way").illFlocAcF[2]).toBe(0);
    // S117: lane C shipped NGC 4414's gaps at 0.25; two readings called the broken bands camouflage and mud blotches
    // and the lead's picks took the share to 0 (the gaps stay a control).
    expect(values("ngc_4414").illFlocAcF[2]).toBe(0);
    const u = arcUniforms(v({ sweepBreak: 0.4, sweepBreakSize: 300, sweepBreakSoft: 0.2 }), true);
    expect(u.illFlocAcF[2]).toBe(0.4);
    expect(u.illFlocAcF[3]).toBeCloseTo(0.3, 9);
    expect(u.illFlocAcI[1]).toBe(0.2);
    // The gaps' level and edge: none of it runs at a share of 0.
    expect(ARC_GLSL).toContain("if (brk > 0.0 && body > 0.0)");
    expect(ARC_GLSL).toContain("float brk = to > 0.0 ? illFlocAcI.w : illFlocAcF.z;");
  });

  it("reads the bands' place in JavaScript as the GLSL draws it (S117): the same noises, bands and gaps along a radius", () => {
    // The GLSL's own constants in the noises the twin copies.
    expect(SHINE_GLSL).toContain("float a = 6.2831853 * illFlocHash(c);");
    expect(SHINE_GLSL).toContain("return 1.41 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);");
    expect(ARC_GLSL).toContain("float t = (rp.y + 6.2831853 * turn) * runs / 6.2831853 + 61.0 * illFlocHash(vec2(row, 3.3));");
    expect(ARC_GLSL).toContain("v += illFlocAcB.x * (0.65 * illFlocGN(wq + vec2(71.3, 4.9)) + 0.35 * illFlocGN(2.3 * wq + vec2(8.7, 55.1)));");
    for (let i = 0; i < 50; i += 1) {
      const h = arcHash(i * 1.37, i * 0.71 - 3);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(1);
      expect(Math.abs(arcGN(i * 0.37, i * 0.53))).toBeLessThan(1.5);
    }
    // At a lattice point the gradient noise is 0 (as the GLSL's).
    expect(arcGN(3, -2)).toBeCloseTo(0, 12);
    const u = arcUniforms(v({ sweep: 1, sweepGaps: 0, sweepWander: 0, sweepFork: 0 }), true);
    let on = 0;
    let off = 0;
    for (let r = 1; r < 6; r += 0.01) {
      const l = arcLevelAt(u, 0, 0, 10, r * Math.cos(1), r * Math.sin(1));
      expect(l).toBeGreaterThanOrEqual(0);
      expect(l).toBeLessThanOrEqual(1);
      if (l > 0.9) on += 1;
      if (l < 0.1) off += 1;
    }
    expect(on).toBeGreaterThan(50);
    expect(off).toBeGreaterThan(20);
    expect(arcLevelAt(u, 0, 0, 10, 11, 0)).toBe(0);
    expect(arcLevelAt(arcUniforms(v({ sweep: 0 }), true), 0, 0, 10, 3, 0)).toBe(0);
  });

  it("its JavaScript twin is the shader's own formula (S118): the GLSL text run in JavaScript, bias and pieces alike", () => {
    // The GLSL of the floc feature itself (its hash, gradient noise, line noise and illFlocArcSet) run by glslMini up
    // to the band's early exit, against arcSetAt at the same places, for NGC 4414's bands and forks and a reroll.
    const d = paramsOf(floc, illDefaults("ngc_4414"));
    const vv = (p: Record<string, number>) => (k: string) => p[k] ?? (d as Record<string, number>)[k];
    for (const [seedK, seedW, near] of [[0, 0, 0], [37.17 * 12 % 97, 137.508 * 12 * Math.PI / 180, 2.1]]) {
      const u = arcUniforms(vv({ sweepBreak: 0 }), true);
      const outer = 9.5;
      const gl = new GlslMini(floc.glsl ?? "", {
        ...u, illFlocRingA: [0, 0, 0, outer], illFlocRingB: [0, 0, 0, near], illFlocScC: [0, 0, seedK, seedW], illFlocBwA: [0, 0, 0, 1],
      }, { illFlocPx: () => 0.001 });
      expect(gl.has("illFlocArcSet")).toBe(true);
      let compared = 0;
      for (let i = 0; i < 300; i += 1) {
        const r = 0.15 + 9.6 * ((i * 0.6180339887) % 1);
        const phi = 2 * Math.PI * ((i * 0.7548776662) % 1);
        for (const [n, tp, k] of [[u.illFlocAcA[1], u.illFlocAcA[2], 0], [u.illFlocAcH[3], u.illFlocAcI[0], 29]]) {
          const g = gl.run("illFlocArcSet", [[r, phi], n, tp, k, 0], "if (piece <= 0.0 || s > reach)");
          const j = arcSetAt(u, seedK, seedW, outer, r, phi, n, tp, k, near);
          if (!g.locals) {
            // The shader left early (outside the bands' reach): the twin has nothing there either.
            expect(j.piece * j.amt).toBe(0);
            continue;
          }
          compared += 1;
          expect(j.amt).toBeCloseTo(g.locals.amt as number, 9);
          expect(j.piece).toBeCloseTo(g.locals.piece as number, 9);
          expect(j.s).toBeCloseTo(g.locals.s as number, 6);
        }
      }
      expect(compared).toBeGreaterThan(300);
    }
  });

  it("keeps the sharp sparks off the bands on NGC 4414 only (S117)", () => {
    expect(sparkBandsOf(paramsOf(floc, illDefaults("milky_way"))).level).toBeNull();
    expect(sparkBandsOf({ ...paramsOf(floc, illDefaults("ngc_4414")), sparkOffBands: 0 }).level).toBeNull();
    const l = sparkBandsOf({ ...paramsOf(floc, illDefaults("ngc_4414")), sparkOffBands: 1 }).level;
    expect(l).not.toBeNull();
    const at = [0, 1, 2, 3, 4, 5, 6].map((i) => l!(2 + 0.3 * i, 1));
    expect(Math.max(...at)).toBeLessThanOrEqual(1);
    expect(Math.min(...at)).toBeGreaterThanOrEqual(0);
  });
});
