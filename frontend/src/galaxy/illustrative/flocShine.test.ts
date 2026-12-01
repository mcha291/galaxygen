// S112 (lane C): the light carved - the swells, the star clouds and the dust's clouds (flocShine.ts), and the view's
// limit they are drawn under.

import { describe, expect, it } from "vitest";

import { floc } from "./floc";
import { FLOC_VIEW, SHINE_CONTROLS, SHINE_GLSL, shineUniforms } from "./flocShine";
import { illDefaults, paramsOf } from "./index";

const values = (template: string | null) => floc.uniforms!(paramsOf(floc, illDefaults(template)), { template, frame: null }) as Record<string, number[]>;

describe("the light carved (S112, lane C)", () => {
  it("draws nothing of it on the Milky Way and all three fields on NGC 4414, the sprinkles off", () => {
    const mw = values("milky_way");
    expect(mw.illFlocShA[0]).toBe(0);
    expect(mw.illFlocMkA[0]).toBe(0);
    expect(mw.illFlocBwA[0]).toBe(0);
    const ngc = values("ngc_4414");
    expect(ngc.illFlocShA[0]).toBeGreaterThan(0);
    expect(ngc.illFlocBwA[0]).toBeGreaterThan(0);
    // What S112's switch-off captures found to read as salt over the dust: off on NGC 4414, each still a slider.
    const d = illDefaults("ngc_4414");
    for (const k of ["litGrain", "cloudCount", "scAmt", "lumps", "puffs"]) expect(d[`floc.${k}`], k).toBe(0);
  });

  it("is the plane style's only: another style draws none of it", () => {
    const lattice = floc.uniforms!({ ...paramsOf(floc, illDefaults("ngc_4414")), style: 0 }, { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(lattice.illFlocShA[0]).toBe(0);
    expect(lattice.illFlocMkA[0]).toBe(0);
    expect(lattice.illFlocBwA[0]).toBe(0);
  });

  it("sets the spiral lattice from a cloud's width and run: whole arms and cells a turn, more of them for smaller clouds", () => {
    const v = (over: Record<string, number>) => (k: string) => over[k] ?? SHINE_CONTROLS.find((c) => c.key === k)?.default ?? 0;
    const pitch = (26 * Math.PI) / 180;
    const wide = shineUniforms(v({ shineSize: 1200 }), true, pitch).illFlocShB;
    const narrow = shineUniforms(v({ shineSize: 300 }), true, pitch).illFlocShB;
    for (const u of [wide, narrow]) {
      expect(Number.isInteger(u[0]) && u[0] >= 1).toBe(true);
      expect(Number.isInteger(u[1]) && u[1] >= 1).toBe(true);
      expect(u[2]).toBeCloseTo(Math.tan(pitch), 12);
    }
    expect(narrow[0]).toBeGreaterThan(wide[0]);
    const long = shineUniforms(v({ shineRun: 6 }), true, pitch).illFlocShB;
    const short = shineUniforms(v({ shineRun: 1.5 }), true, pitch).illFlocShB;
    expect(long[1]).toBeLessThan(short[1]);
  });

  it("hands the march ONE view array, written in place by the layer (the same object at every call)", () => {
    expect(values("ngc_4414").illFlocView).toBe(FLOC_VIEW);
    expect(values("milky_way").illFlocView).toBe(FLOC_VIEW);
    expect(FLOC_VIEW.length).toBe(4);
  });

  it("declares every uniform above its first use, no sampler, and no screen derivative (the GLSL is in vertex shaders too)", () => {
    const glsl = floc.glsl ?? "";
    expect(glsl).toContain(SHINE_GLSL);
    for (const name of ["illFlocView", "illFlocShA", "illFlocShB", "illFlocShC", "illFlocShD", "illFlocShE", "illFlocMkA", "illFlocMkB", "illFlocBwA"]) {
      const declared = glsl.indexOf(`uniform vec4 ${name};`);
      expect(declared, name).toBeGreaterThanOrEqual(0);
      const used = glsl.replace(`uniform vec4 ${name};`, " ".repeat(`uniform vec4 ${name};`.length)).indexOf(name);
      expect(used, name).toBeGreaterThan(declared);
      // every uniform declared has a value
      expect(values("ngc_4414")[name], name).toBeDefined();
    }
    expect(SHINE_GLSL).not.toMatch(/sampler|dFdx|dFdy|fwidth/);
    // The functions the veil calls are defined before the veil.
    for (const f of ["float illFlocMurk(", "vec3 illFlocShine("]) expect(glsl.indexOf(f)).toBeLessThan(glsl.indexOf("vec3 illFlocVeil("));
    // The plane style's ring and the reroll's shift, which the fields read, are declared before them.
    expect(glsl.indexOf("float illFlocRingAt(")).toBeLessThan(glsl.indexOf("float illFlocMurk("));
    expect(glsl.indexOf("uniform vec4 illFlocScC;")).toBeLessThan(glsl.indexOf("float illFlocMurk("));
  });

  it("fades every octave by the view's pixel, and moves with a rerolled seed", () => {
    // Each octave of the swells and of the lobes is weighted by its wavelength over the view's limit.
    expect(SHINE_GLSL.match(/smoothstep\(1\.0, 3\.0, [^;]*\/ px\)/g)?.length).toBeGreaterThanOrEqual(4);
    // The reroll's shift (illFlocScC.z, 0 at the template's own seed) moves the swells, the star clouds and the dust's.
    expect(SHINE_GLSL.match(/illFlocScC\.z/g)?.length).toBeGreaterThanOrEqual(4);
  });
});
