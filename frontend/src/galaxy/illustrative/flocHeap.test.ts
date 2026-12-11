// S116 (lane C): NGC 4414's heaps (flocHeap.ts) - the controls, the uniforms and the GLSL's place in the floc
// feature. What the heaps look like is judged on the frames; here: that nothing of them runs where they are off,
// that the GLSL can compile where it is put, and that the uniforms say what the sliders say.

import { describe, expect, it } from "vitest";

import { floc } from "./floc";
import { FINE_GLSL } from "./flocFine";
import { HEAP_CONTROLS, HEAP_GLSL, heapUniforms } from "./flocHeap";
import { illDefaults, paramsOf } from "./index";

const values = (template: string | null, over: Record<string, number> = {}) =>
  floc.uniforms!({ ...paramsOf(floc, illDefaults(template)), ...over }, { template, frame: null }) as Record<string, number[]>;
const v = (over: Record<string, number>) => (k: string) => over[k] ?? HEAP_CONTROLS.find((c) => c.key === k)?.default ?? 0;
const UNIFORMS = ["illFlocHpA", "illFlocHpB", "illFlocHpC", "illFlocHpD", "illFlocHpE", "illFlocHpF"];

describe("the heaps (S116, lane C)", () => {
  it("draws none on the Milky Way, none in another style, and both the light and the dust on NGC 4414", () => {
    for (const t of ["milky_way", null]) {
      expect(values(t).illFlocHpA[0]).toBe(0);
      expect(values(t).illFlocHpD[0]).toBe(0);
    }
    expect(values("ngc_4414").illFlocHpA[0]).toBeGreaterThan(0);
    expect(values("ngc_4414").illFlocHpD[0]).toBeGreaterThan(0);
    expect(values("ngc_4414", { style: 0 }).illFlocHpA[0]).toBe(0);
    expect(values("ngc_4414", { style: 0 }).illFlocHpD[0]).toBe(0);
    expect(values("ngc_4414", { heap: 0.7, heapDust: 0.4 }).illFlocHpA[0]).toBe(0.7);
    expect(values("ngc_4414", { heap: 0.7, heapDust: 0.4 }).illFlocHpD[0]).toBe(0.4);
    // The Milky Way's value of every control is the control's own default: a per-template value is NGC 4414's only.
    for (const c of HEAP_CONTROLS) expect(Object.keys(c.perTemplate ?? {}).filter((t) => t !== "ngc_4414"), c.key).toEqual([]);
    // The two switches are off by default: a template without a preset draws no heap.
    expect(HEAP_CONTROLS.find((c) => c.key === "heap")!.default).toBe(0);
    expect(HEAP_CONTROLS.find((c) => c.key === "heapDust")!.default).toBe(0);
  });

  it("names every control once, each a slider of the floc feature with its default inside its range", () => {
    const keys = floc.controls.map((c) => c.key);
    for (const c of HEAP_CONTROLS) {
      expect(keys.filter((k) => k === c.key).length, c.key).toBe(1);
      expect(c.key.startsWith("heap"), c.key).toBe(true);
      for (const value of [c.default, ...Object.values(c.perTemplate ?? {})]) {
        expect(value, c.key).toBeGreaterThanOrEqual(c.min);
        expect(value, c.key).toBeLessThanOrEqual(c.max);
      }
    }
  });

  it("hands the march sizes in kpc and the sliders' own values", () => {
    const u = heapUniforms(v({ heap: 0.5, heapDust: 0.3, heapCell: 400, heapGap: 80, heapFrom: 1, heapTo: 8, heapLimit: 3 }), true);
    expect(u.illFlocHpA.slice(0, 2)).toEqual([0.5, 0.4]);
    expect(u.illFlocHpD.slice(0, 2)).toEqual([0.3, 0.08]);
    expect(u.illFlocHpE.slice(0, 2)).toEqual([1, 8]);
    expect(u.illFlocHpF[1]).toBe(3);
    // Off in another style whatever the sliders say.
    const off = heapUniforms(v({ heap: 0.5, heapDust: 0.3 }), false);
    expect(off.illFlocHpA[0]).toBe(0);
    expect(off.illFlocHpD[0]).toBe(0);
  });

  it("keeps the uniforms safe at the sliders' ends (no zero size, a blob inside the search, a stretch the search covers)", () => {
    const lo = heapUniforms((k) => HEAP_CONTROLS.find((c) => c.key === k)!.min, true);
    for (const [name, i] of [["illFlocHpA", 1], ["illFlocHpA", 2], ["illFlocHpB", 0], ["illFlocHpC", 3], ["illFlocHpD", 1], ["illFlocHpD", 2], ["illFlocHpE", 0], ["illFlocHpE", 1], ["illFlocHpF", 1]] as const) {
      expect(lo[name][i], `${name}[${i}]`).toBeGreaterThan(0);
    }
    expect(lo.illFlocHpA[3]).toBeGreaterThanOrEqual(1);
    const hi = heapUniforms((k) => HEAP_CONTROLS.find((c) => c.key === k)!.max, true);
    // The search covers a cell and a half each way, and a point is jittered within its cell's inner 0.8: the largest
    // blob's radius (the mean times one plus the spread, times the cover's ceiling 1.3) stays inside it at the
    // level's own spacing only while the stretch and the ratio stay bounded.
    expect(hi.illFlocHpA[3]).toBeLessThanOrEqual(1.5);
    expect(hi.illFlocHpA[2]).toBeLessThan(1);
    expect(hi.illFlocHpB[0]).toBeLessThanOrEqual(0.8);
    expect(hi.illFlocHpB[1]).toBeLessThan(1);
  });

  it("puts the GLSL after the net's (it reads its hash) and before the veil, every uniform declared above its use", () => {
    const glsl = floc.glsl ?? "";
    const at = glsl.indexOf(HEAP_GLSL);
    expect(at).toBeGreaterThan(glsl.indexOf(FINE_GLSL));
    expect(at).toBeLessThan(glsl.indexOf("vec3 illFlocVeil(vec2 rp)"));
    for (const name of UNIFORMS) {
      const declared = glsl.indexOf(`uniform vec4 ${name};`);
      expect(declared, name).toBeGreaterThanOrEqual(0);
      expect(glsl.indexOf(`${name}.`), name).toBeGreaterThan(declared);
      expect(glsl.split(`uniform vec4 ${name};`).length, name).toBe(2);
    }
    // In the vertex shaders too (FluxPoints): no sampler, no screen derivative.
    expect(HEAP_GLSL).not.toMatch(/sampler|dFdx|dFdy|fwidth|texture\(/);
    // Every function it calls from the rest of the feature is defined above it.
    for (const f of ["float illFlocPx(", "vec2 illFlocFnPt("]) {
      expect(glsl.indexOf(f), f).toBeGreaterThanOrEqual(0);
      expect(glsl.indexOf(f), f).toBeLessThan(at);
    }
    // The veil calls the heaps only in the plane style and only while their light or their dust is on.
    expect(glsl).toMatch(/bool heapsOn = illFlocStyle > 0\.5 && \(illFlocHpA\.x > 0\.0 \|\| illFlocHpD\.x > 0\.0\);\s*if \(heapsOn\) \{\s*heaps = illFlocHeaps\(rp, dense\);/);
    expect(glsl).toMatch(/if \(heapsOn\) veil \*= heaps\.y/);
  });
});
