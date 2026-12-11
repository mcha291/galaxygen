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
    for (const name of ["illFlocView", "illFlocShA", "illFlocShB", "illFlocShC", "illFlocShD", "illFlocShE", "illFlocShF", "illFlocShG", "illFlocShH", "illFlocDiscA", "illFlocDiscB", "illFlocMkA", "illFlocMkB", "illFlocBwA"]) {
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

  it("gathers a cloud's light into clumps, holds the clouds up outward and whitens them on NGC 4414 only (S113)", () => {
    const mw = values("milky_way");
    // The Milky Way draws no star cloud: its gain is 0, and the new terms are at their identities there.
    expect(mw.illFlocShF[0]).toBe(0);
    expect(mw.illFlocShE[2]).toBe(0);
    expect(mw.illFlocShE[3]).toBe(0);
    const ngc = values("ngc_4414");
    expect(ngc.illFlocShF[0]).toBeGreaterThan(0);
    expect(ngc.illFlocShF[1]).toBeGreaterThan(0.005);
    expect(ngc.illFlocShE[2]).toBeGreaterThan(0);
    // The clumps' field: every octave under the view's limit, the sum brought to one strength whatever is resolved.
    const clumps = SHINE_GLSL.slice(SHINE_GLSL.indexOf("float illFlocClumps("), SHINE_GLSL.indexOf("float illFlocMurk("));
    expect(clumps).toMatch(/smoothstep\(1\.0, 3\.0, lam \/ px\)/);
    expect(clumps).toMatch(/a \/ sqrt\(w2\)/);
    // The lognormal's mean is kept (exp(k a) over exp(k^2 sigma^2 / 2), sigma 0.35) and its peaks are rounded off.
    expect(SHINE_GLSL).toContain("exp(illFlocShF.z * cl - 0.061 * illFlocShF.z * illFlocShF.z)");
    expect(0.5 * 0.35 * 0.35).toBeCloseTo(0.061, 3);
    // The hold is a share of the fall-off's own stops (floc.ts illFlocFallT), and nothing where the fall-off is off.
    expect(SHINE_GLSL).toContain("illFlocShE.z > 0.0 && illFlocFall.x > 0.0 ? exp2(illFlocFall.x * illFlocShE.z * illFlocFallT(r)) : 1.0");
    const glsl = floc.glsl ?? "";
    expect(glsl.indexOf("float illFlocFallT(")).toBeLessThan(glsl.indexOf("vec3 illFlocShine("));
    expect(glsl.indexOf("uniform vec4 illFlocShF;")).toBeLessThan(glsl.indexOf("float illFlocClumps("));
    expect(glsl.indexOf("float illFlocClumps(")).toBeLessThan(glsl.indexOf("vec3 illFlocShine("));
  });

  it("adds the disc's light through the glow hook on NGC 4414 only: a function of the radius alone, ended at its radius (S113)", () => {
    expect(floc.hooks?.glow).toBe("illFlocDiscGlow");
    // Off on the Milky Way and on another style: the hook adds vec3(0.0), and the sum of the glows is the others' own.
    expect(values("milky_way").illFlocDiscA[0]).toBe(0);
    const lattice = floc.uniforms!({ ...paramsOf(floc, illDefaults("ngc_4414")), style: 0 }, { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(lattice.illFlocDiscA[0]).toBe(0);
    const ngc = values("ngc_4414");
    expect(ngc.illFlocDiscA[0]).toBeGreaterThan(0);
    // The light ends inside the network's outer radius, and no star cloud stands beyond the clouds' end.
    const d = illDefaults("ngc_4414");
    expect(ngc.illFlocShG[3]).toBe(d["floc.discGlowTo"]);
    expect(d["floc.discGlowTo"]).toBeLessThan(d["floc.outerRadius"]);
    expect(ngc.illFlocShG[2]).toBe(d["floc.shineEnd"]);
    const body = SHINE_GLSL.slice(SHINE_GLSL.indexOf("vec3 illFlocDiscGlow(vec2 rp) {"), SHINE_GLSL.indexOf("vec3 illFlocShine("));
    expect(body).toContain("if (illFlocDiscA.x <= 0.0 || r >= rHi) return halo;");
    // Read at every step of the march: no noise, no map read, no view (the costly terms stay in the veil, once a ray).
    expect(body.replace(/\/\/.*$/gm, "")).not.toMatch(/illFlocGN|illFlocVN|illFlocHash|illMap|illFlocPx|illFlocClumps/);
    expect(body).toContain("1.0 - smoothstep(0.75 * illFlocShG.w, illFlocShG.w, r)");
    // The clouds' end and the body's share, in the star clouds' term.
    expect(SHINE_GLSL).toContain("(1.0 - smoothstep(0.84 * illFlocShG.z, illFlocShG.z, r))");
    expect(SHINE_GLSL).toContain("mix(6.0 * (1.0 - exp(-e / 6.0)), 1.0, illFlocShG.y)");
  });

  it("fades every octave by the view's pixel, and moves with a rerolled seed", () => {
    // Each octave of the swells and of the lobes is weighted by its wavelength over the view's limit.
    expect(SHINE_GLSL.match(/smoothstep\(1\.0, 3\.0, [^;]*\/ px\)/g)?.length).toBeGreaterThanOrEqual(4);
    // The reroll's shift (illFlocScC.z, 0 at the template's own seed) moves the swells, the star clouds and the dust's.
    expect(SHINE_GLSL.match(/illFlocScC\.z/g)?.length).toBeGreaterThanOrEqual(4);
  });
});
