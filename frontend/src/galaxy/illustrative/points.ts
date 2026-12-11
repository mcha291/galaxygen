// The points' edge (S108, builder H): under the illustrative look the field is tapered to nothing at the edge's radius
// (edge.ts: NGC 4414's at 11 kpc), but the star-first mode's points (its stars and clusters, FluxPoints) kept their
// whole light out to the grid's end, so large blue sprites spread to the frame's corners over a field that had already
// ended. Here each such point's light is multiplied by the field's own edge taper at the point's cylindrical radius (the
// `points` hook, index.ts; read in FluxPoints' vertex shader only, and only by the materials GalaxyTab marks illEdged:
// the field mode's knots are drawn as before), so the points fade with the field. The taper is the edge's (its radius and width sliders), without its
// bulge dimming (the points are the disc's stars, whose light the march gives back the bulge's share of). Display-only
// (D275): no published number moves; the physical look's points are untouched.

import type { IllFeature } from "./feature";

export const points: IllFeature = {
  id: "points",
  label: "points",
  about: "The star-first mode's points (its stars and clusters) faded with the field's edge taper.",
  controls: [
    {
      key: "edge", label: "points' edge", min: 0, max: 1, step: 0.01, unit: "×", default: 1,
      about: "How much of the field's edge taper (the edge's radius and width) the points take: 1 they fade with the field, 0 their whole light to the grid's end as before. Illustrative (S108).",
    },
  ],
  // The edge's GLSL (edge.ts, earlier in the registry) declares illEdgeRamp, illEdgeEnd, illEdgeRadius and illEdgeWidth.
  // S108 (J4): illPointsCap, the brightest a point's light may be (its largest channel, in the frame's linear units),
  // the sparkle's own (SparkleLayer: arms.sparklecap) - set per material by FluxPoints' illCap, 0 (none) everywhere else.
  // Up close the arm grain's points grow bright as 1 / depth^2 and the bloom spreads the brightest into soft discs.
  glsl: /* glsl */ `
  uniform float illPointsEdge;
  uniform float illPointsCap;
  vec3 illPointsCapped(vec3 light) {
    if (illPointsCap <= 0.0) return light;
    float m = max(light.r, max(light.g, light.b));
    return m > illPointsCap ? light * (illPointsCap / m) : light;
  }
  // S110 (B2): the taper's end and width as the field's own (edge.ts illEdgeEnd: handed over toward edge-on with the
  // point's sight line, the face-on pair exactly while illGraze is 1), so the points end where the edge-on field does.
  // S117 (B): a material's own per-point edge-on fade (the sparkle's: SparkleLayer hands FluxPoints a runtime with
  // this uniform added; absent elsewhere, read as 0: no fade) - each point's light handed over toward edge-on by its
  // own grazing weight (illGraze, pointsPlace.ts), by the share x inside radius z (kpc) rising or falling to the share
  // y from w outward: the inner points (the bar's piled grain) can go while the outer disc keeps a thin scatter.
  uniform vec4 illPointsGraze;
  float illPointsGrazeAt(float r) {
    if (illPointsGraze.x <= 0.0 && illPointsGraze.y <= 0.0) return 1.0;
    float share = mix(illPointsGraze.x, illPointsGraze.y, smoothstep(illPointsGraze.z, max(illPointsGraze.w, illPointsGraze.z + 1e-3), r));
    return mix(1.0, illGraze, share);
  }
  float illPointsAt(vec2 rp) {
    float g = illPointsGrazeAt(rp.x);
    if (illPointsEdge <= 0.0) return g;
    vec2 end = illEdgeEnd();
    return g * mix(1.0, illEdgeRamp(rp.x, end.x, end.y), illPointsEdge);
  }
`,
  hooks: { points: "illPointsAt" },
  uniforms: (p) => ({ illPointsEdge: p.edge ?? 1, illPointsCap: 0 }),
};
