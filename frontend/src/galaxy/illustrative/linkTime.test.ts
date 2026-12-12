import { ShaderMaterial } from "three";
import { describe, expect, it } from "vitest";

import { fieldFragment } from "../FieldVolume";
import { FLUX_POINTS_SHADER } from "../FluxPoints";
import { DUST_ONCE_CALL, createRuntime, dustOnce, illDefaults, illGlsl, illInert, illTrack, illustrativeFragment, illustrativePointsVertex, occurrences, updateRuntime } from "./index";
import { sharpVertex } from "./sharpSparks";

// S120 (lane D, ruling 186): the shaders' cold link time. The D3D compiler inlines a function at every call site, so
// FluxPoints' three calls of dustTo were three copies of the dust loop with the layer's A_V inside (142 s of link cold).
describe("the points' dust column once (S120)", () => {
  it("calls dustTo once in the illustrative points' main, and the three branches read that value", () => {
    const vert = illustrativePointsVertex(FLUX_POINTS_SHADER.vertex);
    const main = vert.slice(vert.indexOf("  void main() {"));
    expect(occurrences(main, "dustTo(")).toBe(1);
    expect(main).toContain("vec3 illDustTau = dustOn > 0.5 ? dustTo(position) : vec3(0.0);");
    expect(occurrences(main, "light *= exp(-illDustTau);")).toBe(3);
    expect(occurrences(main, DUST_ONCE_CALL)).toBe(0);
  });

  it("leaves the physical look's shader as FluxPoints wrote it", () => {
    expect(occurrences(FLUX_POINTS_SHADER.vertex, DUST_ONCE_CALL)).toBe(3);
    expect(FLUX_POINTS_SHADER.vertex).not.toContain("illDustTau");
  });

  it("refuses a vertex text whose calls have moved", () => {
    expect(() => dustOnce(FLUX_POINTS_SHADER.vertex.replace(DUST_ONCE_CALL, "light *= 1.0;"))).toThrow(/dustTo called 2 times/);
  });

  it("keeps the sharp sparks' own single call (their main is theirs; FluxPoints' main is renamed and unused)", () => {
    const v = sharpVertex();
    const main = v.slice(v.lastIndexOf("  void main() {"));
    expect(occurrences(main, "exp(-dustTo(position))")).toBe(1);
  });
});

// S120 (lane D): floc is about four fifths of the march's link; on a template where it draws nothing (the Milky Way's
// preset) its hooks are left out of the text - the same light, a far shorter link - and put back with one relink.
describe("inert features left out of the shaders' text (S120)", () => {
  const ctx = (template: string) => ({ template, frame: null });
  it("finds floc inert on the Milky Way's preset and not on NGC 4414's", () => {
    expect(illInert(illDefaults("milky_way"), ctx("milky_way"))).toEqual(["floc"]);
    expect(illInert(illDefaults("ngc_4414"), ctx("ngc_4414"))).toEqual([]);
    expect(illInert({ ...illDefaults("milky_way"), "floc.depth": 0.05 }, ctx("milky_way"))).toEqual([]);
    expect(illInert({ ...illDefaults("milky_way"), "floc.nucleus": 0.1 }, ctx("milky_way"))).toEqual([]);
  });

  it("composes the hooks without the inert feature and keeps every other", () => {
    const g = illGlsl(true, ["floc"]);
    expect(g).toContain("  vec3 illVeil(vec2 rp) { return illGrazeMul3(illLanesVeil(rp)) * illGrazeMul3(illArmsCloudMul(rp)); }");
    expect(g).toContain("  float illDustAv(vec2 rp) { return illLanesAv(rp); }");
    expect(g).not.toMatch(/return [^;]*illFlocVeil\(rp\)/);
    expect(illGlsl(true)).toMatch(/illGrazeMul3\(illFlocVeil\(rp\)\)/);
    expect(illustrativeFragment(fieldFragment(), ["floc"])).not.toMatch(/return [^;]*illFlocAv\(rp\)/);
  });

  it("rebuilds a tracked material once when floc comes back on, and not on a move that keeps it inert", () => {
    const runtime = createRuntime(illDefaults("milky_way"), ctx("milky_way"));
    expect(runtime.inert).toEqual(["floc"]);
    const material = new ShaderMaterial();
    const texts: string[][] = [];
    illTrack(runtime, material, (inert) => texts.push([...inert]));
    const v0 = material.version;
    updateRuntime(runtime, { ...illDefaults("milky_way"), "lanes.depth": 1 }, ctx("milky_way"));
    expect(texts).toEqual([]);
    updateRuntime(runtime, { ...illDefaults("milky_way"), "floc.depth": 1 }, ctx("milky_way"));
    expect(texts).toEqual([[]]);
    expect(material.version).toBe(v0 + 1);
    material.dispose();
    updateRuntime(runtime, illDefaults("milky_way"), ctx("milky_way"));
    expect(texts).toEqual([[]]);
  });
});
