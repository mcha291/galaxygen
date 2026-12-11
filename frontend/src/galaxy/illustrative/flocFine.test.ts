// S115 (lane C): NGC 4414's fine net (flocFine.ts) - the controls, the uniforms and the GLSL's place in the floc
// feature. What the net looks like is judged on the frames; here: that nothing of it runs where it is off, that the
// GLSL can compile where it is put, and that the uniforms say what the sliders say.

import { describe, expect, it } from "vitest";

import { floc } from "./floc";
import { ARC_GLSL } from "./flocArcs";
import { FINE_CONTROLS, FINE_GLSL, fineUniforms } from "./flocFine";
import { illDefaults, paramsOf } from "./index";

const values = (template: string | null, over: Record<string, number> = {}) =>
  floc.uniforms!({ ...paramsOf(floc, illDefaults(template)), ...over }, { template, frame: null }) as Record<string, number[]>;
const v = (over: Record<string, number>) => (k: string) => over[k] ?? FINE_CONTROLS.find((c) => c.key === k)?.default ?? 0;
const UNIFORMS = ["illFlocFnA", "illFlocFnB", "illFlocFnC", "illFlocFnD", "illFlocFnE", "illFlocFnF", "illFlocFnG"];

describe("the fine net (S115, lane C)", () => {
  it("draws none on the Milky Way, none in another style, and none on NGC 4414 as shipped (S116: flocHeap.ts's heaps took its heaps' place), each on by its slider", () => {
    for (const t of ["milky_way", null]) {
      expect(values(t).illFlocFnA[0]).toBe(0);
      expect(values(t).illFlocFnC[0]).toBe(0);
    }
    expect(values("ngc_4414").illFlocFnA[0]).toBe(0);
    expect(values("ngc_4414").illFlocFnC[0]).toBe(0);
    expect(values("ngc_4414", { fineLight: 0.4 }).illFlocFnC[0]).toBe(0.4);
    expect(values("ngc_4414", { fine: 0.3 }).illFlocFnA[0]).toBe(0.3);
    expect(values("ngc_4414", { fine: 0.3, style: 0 }).illFlocFnA[0]).toBe(0);
    expect(values("ngc_4414", { fineLight: 0.4, style: 0 }).illFlocFnC[0]).toBe(0);
    // The Milky Way's value of every control is the control's own default: a per-template value is NGC 4414's only.
    for (const c of FINE_CONTROLS) expect(Object.keys(c.perTemplate ?? {}).filter((t) => t !== "ngc_4414"), c.key).toEqual([]);
    // The two switches are off by default: a template without a preset draws no net.
    expect(FINE_CONTROLS.find((c) => c.key === "fine")!.default).toBe(0);
    expect(FINE_CONTROLS.find((c) => c.key === "fineLight")!.default).toBe(0);
  });

  it("names every control once, each a slider of the floc feature with its default inside its range", () => {
    const keys = floc.controls.map((c) => c.key);
    for (const c of FINE_CONTROLS) {
      expect(keys.filter((k) => k === c.key).length, c.key).toBe(1);
      expect(c.key.startsWith("fine"), c.key).toBe(true);
      for (const value of [c.default, ...Object.values(c.perTemplate ?? {})]) {
        expect(value, c.key).toBeGreaterThanOrEqual(c.min);
        expect(value, c.key).toBeLessThanOrEqual(c.max);
      }
    }
  });

  it("hands the march sizes in kpc and the sliders' own values", () => {
    const u = fineUniforms(v({ fine: 1.5, fineCell: 300, fineWidth: 0.1, fineOpen: 0.4, fineLight: 0.7, fineLimit: 3, fineFrom: 1, fineTo: 8 }), true);
    expect(u.illFlocFnA).toEqual([1.5, 0.3, 0.1, 0.4]);
    expect(u.illFlocFnC[0]).toBe(0.7);
    expect(u.illFlocFnD[3]).toBe(3);
    expect(u.illFlocFnE.slice(0, 2)).toEqual([1, 8]);
    // Off in another style whatever the sliders say.
    const off = fineUniforms(v({ fine: 1.5, fineLight: 0.7 }), false);
    expect(off.illFlocFnA[0]).toBe(0);
    expect(off.illFlocFnC[0]).toBe(0);
  });

  it("keeps the uniforms safe at the sliders' ends (no zero size, no zero width, a stretch of at least 1)", () => {
    const lo = fineUniforms((k) => FINE_CONTROLS.find((c) => c.key === k)!.min, true);
    for (const [name, i] of [["illFlocFnA", 1], ["illFlocFnA", 2], ["illFlocFnB", 2], ["illFlocFnC", 1], ["illFlocFnD", 3], ["illFlocFnE", 0], ["illFlocFnE", 1], ["illFlocFnE", 2]] as const) {
      expect(lo[name][i], `${name}[${i}]`).toBeGreaterThan(0);
    }
    expect(lo.illFlocFnB[1]).toBeGreaterThanOrEqual(1);
    const hi = fineUniforms((k) => FINE_CONTROLS.find((c) => c.key === k)!.max, true);
    // The search covers a cell and a half each way: the stretch stays where that finds the nearest points.
    expect(hi.illFlocFnB[1]).toBeLessThanOrEqual(2.5);
    expect(hi.illFlocFnB[2]).toBeLessThan(1);
  });

  it("puts the GLSL after the bands' (it reads their pitch) and before the veil, every uniform declared above its use", () => {
    const glsl = floc.glsl ?? "";
    const at = glsl.indexOf(FINE_GLSL);
    expect(at).toBeGreaterThan(glsl.indexOf(ARC_GLSL));
    expect(at).toBeLessThan(glsl.indexOf("vec3 illFlocVeil(vec2 rp)"));
    for (const name of UNIFORMS) {
      const declared = glsl.indexOf(`uniform vec4 ${name};`);
      expect(declared, name).toBeGreaterThanOrEqual(0);
      expect(glsl.indexOf(`${name}.`), name).toBeGreaterThan(declared);
      expect(glsl.split(`uniform vec4 ${name};`).length, name).toBe(2);
    }
    // In the vertex shaders too (FluxPoints): no sampler, no screen derivative.
    expect(FINE_GLSL).not.toMatch(/sampler|dFdx|dFdy|fwidth|texture\(/);
    // Every function it calls from the rest of the feature is defined above it.
    for (const f of ["float illFlocPx(", "float illFlocGN(", "float illFlocVN("]) {
      expect(glsl.indexOf(f), f).toBeGreaterThanOrEqual(0);
      expect(glsl.indexOf(f), f).toBeLessThan(at);
    }
    // The veil calls the net only in the plane style and only while the net or its heaps are on.
    expect(glsl).toMatch(/if \(illFlocStyle > 0\.5 && \(illFlocFnA\.x > 0\.0 \|\| illFlocFnC\.x > 0\.0\)\) \{\s*fine = illFlocFine\(rp, dense\);/);
  });
});
