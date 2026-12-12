import { describe, expect, it } from "vitest";

import { FLUX_POINTS_SHADER } from "../FluxPoints";
import { DUST_ONCE_CALL, dustOnce, illustrativePointsVertex, occurrences } from "./index";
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
