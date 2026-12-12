// The field's edge (S105, BUILD_VIII row 105): the render's grid ends at rHi (30 kpc) and every texture reads zero
// beyond it, which a stretched picture shows as a hard circle face-on and a hard ellipse inclined. Under the
// illustrative look every emission and every depth of the march is multiplied by a taper over the last `width` kpc
// before `radius` (at most rHi). A display choice of the illustrative look (D275).
//
// The fix pass (S105): the clustered young light (the march's clumped young and middle shares) is what reaches furthest
// out as grain - a ring of saturated flecks round both discs beyond about 15 kpc, where the smooth disc under it is
// already faint and the goals fade softly. It has a taper of its own (the youngGain hook), earlier than the field's, so
// the outer disc is the smooth light alone as it sinks into the sky.

import type { IllFeature } from "./feature";

export const edge: IllFeature = {
  id: "edge",
  label: "edge",
  about: "A taper of all the field's light and dust over the last kpc before the grid's outer radius, so the disc never ends in a hard circle; and an earlier one of the clustered young light alone, so the outer disc fades smooth.",
  controls: [
    {
      key: "radius", label: "edge radius", min: 2, max: 30, step: 0.5, unit: "kpc", default: 30, perTemplate: { milky_way: 17.5, ngc_4414: 16 },
      about: "Where the taper reaches nothing, kpc (at most the grid's 30): a template whose own light ends inside the grid (NGC 4414's disc near 20 kpc) is tapered to its own end. Illustrative.",
    },
    {
      key: "width", label: "edge taper", min: 0, max: 25, step: 0.5, unit: "kpc", default: 8, perTemplate: { milky_way: 8, ngc_4414: 14 },
      about: "The field's light and dust taken smoothly to nothing over this many kpc inside the grid's end (30 kpc); 0 the hard edge. Illustrative.",
    },
    {
      key: "young", label: "young edge", min: 2, max: 30, step: 0.5, unit: "kpc", default: 30, perTemplate: { milky_way: 15.5, ngc_4414: 14 },
      about: "Where the clustered young light's own taper reaches nothing, kpc: beyond it the outer disc is the smooth light alone, without its grain. 30 and a taper of 0: as drawn. Illustrative.",
    },
    {
      key: "youngwidth", label: "young taper", min: 0, max: 25, step: 0.5, unit: "kpc", default: 0, perTemplate: { milky_way: 6, ngc_4414: 8 },
      about: "The clustered young light taken smoothly to nothing over this many kpc inside the young edge; 0 a hard cut there. Illustrative.",
    },
    {
      key: "bulge", label: "bulge haze dimmed", min: 0, max: 0.95, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.75, ngc_4414: 0 },
      about: "The bulge's light (and the dust's, the HII's and the gas's) dimmed by this share round the bar - from none at the centre, full from the radius below, none again from the next - the disc's starlight kept: the pale haze round the bar thinned so the bar stands on a darker ground; 0 none. Illustrative (S106).",
    },
    {
      key: "bulgein", label: "bulge dim from", min: 0.1, max: 6, step: 0.05, unit: "kpc", default: 1, perTemplate: { milky_way: 1.5 },
      about: "The bulge's dimming (above) is full from this radius, kpc (rising smoothly from the centre). Illustrative (S106).",
    },
    {
      key: "bulgeout", label: "bulge dim to", min: 1, max: 20, step: 0.1, unit: "kpc", default: 8, perTemplate: { milky_way: 10 },
      about: "The bulge's dimming has faded to nothing at this radius, kpc (from half of it). Illustrative (S106).",
    },
    {
      key: "grazeRadius", label: "edge radius edge-on", min: 0, max: 30, step: 0.5, unit: "kpc", default: 0, perTemplate: { milky_way: 17, ngc_4414: 9.5 },
      about: "The edge radius handed over to toward edge-on (with the grazing handover, base.grazeFrom to base.grazeTo): the disc's own fall-offs are veils that fade there, so a wide face-on taper would let the smooth disc run on past the lane as a thin band; 0 the face-on radius kept. Face-on nothing moves. Illustrative (S110).",
    },
    {
      key: "grazeWidth", label: "edge taper edge-on", min: 0, max: 25, step: 0.5, unit: "kpc", default: 0, perTemplate: { milky_way: 9, ngc_4414: 4 },
      about: "The edge taper handed over to toward edge-on, kpc (with the edge radius edge-on); 0 with that radius at 0 the face-on taper kept. Illustrative (S110).",
    },
    // S113 (D) as rebuilt at S114 (D): the edge-on bulge - the model's bulge light alone, redrawn as the grazing
    // handover goes on: the same Hernquist profile with its total light kept, on a larger scale and a flattened, boxier
    // spheroidal radius in (R, z) (the bulge hook, at the march's own step point), raised or lowered by stops. S113's
    // cylinder cut (straight sides, a soft rectangle edge-on) is gone. Face-on nothing moves.
    {
      key: "grazeBulge", label: "bulge edge-on", min: -4, max: 4, step: 0.05, unit: "stops", default: 0, perTemplate: { milky_way: 2.5, ngc_4414: -1 },
      about: "The bulge's own light edge-on, in stops (with the grazing handover, base.grazeFrom to base.grazeTo): above 0 a brighter bulge standing over the thin disc, below 0 a fainter one; drawn on the spheroid below. Face-on nothing moves; 0 (with the size at 0) none. Illustrative (S113, S114).",
    },
    {
      key: "grazeBulgeRadius", label: "bulge edge-on size", min: 0, max: 8, step: 0.05, unit: "×", default: 0, perTemplate: { milky_way: 2.5, ngc_4414: 0.4 },
      about: "The edge-on bulge redrawn: the model's Hernquist profile on this many times its scale length along the disc (its total light kept), on the spheroid's flattening and outline below; above 1 a larger, softer bulge, below 1 a smaller, more concentrated one; 0 the model's own shape (only the stops above). Illustrative (S113, S114).",
    },
    {
      key: "grazeBulgeFlat", label: "bulge edge-on flattening", min: 0.2, max: 1.5, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0.8 },
      about: "The edge-on bulge redrawn (with a size above 0): its height over its radius along the disc (1 round, below 1 flattened toward the disc; the total light kept). Illustrative (S114).",
    },
    {
      key: "grazeBulgeBox", label: "bulge edge-on boxiness", min: 2, max: 6, step: 0.1, unit: "", default: 2,
      about: "The edge-on bulge redrawn (with a size above 0): the exponent of its spheroidal radius's superellipse in (R, z), 2 an ellipse, above 2 a smooth boxy outline with rounded corners. Illustrative (S114).",
    },
  ],
  glsl: /* glsl */ `
  uniform float illEdgeRadius;
  uniform float illEdgeWidth;
  uniform float illEdgeYoungRadius;
  uniform float illEdgeYoungWidth;
  uniform vec3 illEdgeBulge;
  float illEdgeRamp(float r, float end, float width) {
    if (width <= 0.0) return r < end ? 1.0 : 0.0;
    return 1.0 - smoothstep(end - width, end, r);
  }
  // S106 (B5): the bulge's dimming at cylindrical radius r (1 none). The edge hook multiplies every emission by it and
  // the light hook gives the disc's starlight it back, so in sum only the bulge (with the dust's, HII's and gas's own
  // light and the depths) is dimmed.
  // S108 (the handover, index.ts illGraze): the dimming's share handed back toward edge-on, where the model's round
  // bulge is the galaxy's shape; the same share in both hooks, so the disc's starlight stays undimmed throughout.
  float illEdgeBulgeAt(float r) {
    float share = illGraze >= 1.0 ? illEdgeBulge.x : illEdgeBulge.x * illGraze;
    return 1.0 - share * smoothstep(0.0, illEdgeBulge.y, r) * (1.0 - smoothstep(0.5 * illEdgeBulge.z, illEdgeBulge.z, r));
  }
  bool illEdgeBulgeOn() { return illEdgeBulge.x > 0.0; }
  // S114 (D): the edge-on bulge (the bulge hook at the march's step point p, the model's scale length a; uniform
  // illEdgeGrazeBulge: x stops, y the size (times a; 0 the model's shape), z the flattening q, w the superellipse
  // exponent e). The model draws L a / (2 pi s (s + a)^3) at s = |p|; redrawn, the same with a' = y a at the spheroidal
  // radius m = (|R|^e + |z / q|^e)^(1/e), over q so the total light is kept, times 2^x; the hook is the ratio of the two,
  // handed in by (1 - illGraze). Exactly 1 face-on. illEdgeGrazeBulgeNorm: 1 / (q times the unit superellipsoid's volume
  // over the unit sphere's), so the redrawn bulge's total light is the model's.
  uniform vec4 illEdgeGrazeBulge;
  uniform float illEdgeGrazeBulgeNorm;
  float illEdgeBulgeShape(vec3 p, float a) {
    if (illGraze >= 1.0 || (illEdgeGrazeBulge.x == 0.0 && illEdgeGrazeBulge.y <= 0.0)) return 1.0;
    float f = exp2(illEdgeGrazeBulge.x);
    if (illEdgeGrazeBulge.y > 0.0 && a > 0.0) {
      float s = max(length(p), 0.02);
      float e = illEdgeGrazeBulge.w;
      vec2 u = abs(vec2(length(p.xz), p.y / illEdgeGrazeBulge.z)) + 1e-6;
      float m = max(pow(pow(u.x, e) + pow(u.y, e), 1.0 / e), 0.02);
      float b = illEdgeGrazeBulge.y * a;
      f *= (b / (m * pow(m + b, 3.0))) / (a / (s * pow(s + a, 3.0))) * illEdgeGrazeBulgeNorm;
    }
    return mix(1.0, f, 1.0 - illGraze);
  }
  // S110 (B1): the taper's end and width handed over toward edge-on (illEdgeGraze: x the radius, y the width; x 0 none),
  // exactly the face-on pair while illGraze is 1.
  uniform vec2 illEdgeGraze;
  vec2 illEdgeEnd() {
    vec2 face = vec2(min(illEdgeRadius, rHi), illEdgeWidth);
    if (illGraze >= 1.0 || illEdgeGraze.x <= 0.0) return face;
    return mix(vec2(min(illEdgeGraze.x, rHi), illEdgeGraze.y), face, illGraze);
  }
  float illEdgeTaper(float r) {
    vec2 end = illEdgeEnd();
    float t = illEdgeRamp(r, end.x, end.y);
    return illEdgeBulgeOn() ? t * illEdgeBulgeAt(r) : t;
  }
  vec3 illEdgeDisc(vec2 rp) { return illEdgeBulgeOn() ? vec3(1.0 / illEdgeBulgeAt(rp.x)) : vec3(1.0); }
  float illEdgeYoung(vec2 rp) { return illEdgeYoungRadius >= rHi && illEdgeYoungWidth <= 0.0 ? 1.0 : illEdgeRamp(rp.x, illEdgeYoungRadius, illEdgeYoungWidth); }
`,
  hooks: { edge: "illEdgeTaper", youngGain: "illEdgeYoung", light: "illEdgeDisc", bulge: "illEdgeBulgeShape" },
  // S108: the disc's light here is the bulge dimming's give-back, paired with the edge hook (handed over inside).
  graze: { light: "keep" },
  uniforms: (p) => ({
    illEdgeRadius: p.radius ?? 30,
    illEdgeWidth: p.width ?? 0,
    illEdgeYoungRadius: p.young ?? 30,
    illEdgeYoungWidth: p.youngwidth ?? 0,
    illEdgeBulge: [p.bulge ?? 0, p.bulgein ?? 1, Math.max(p.bulgeout ?? 8, 0.2)] as [number, number, number],
    illEdgeGraze: [Math.max(p.grazeRadius ?? 0, 0), Math.max(p.grazeWidth ?? 0, 0)] as [number, number],
    illEdgeGrazeBulge: [p.grazeBulge ?? 0, Math.max(p.grazeBulgeRadius ?? 0, 0), Math.max(p.grazeBulgeFlat ?? 1, 0.05), Math.max(p.grazeBulgeBox ?? 2, 1)] as [number, number, number, number],
    illEdgeGrazeBulgeNorm: bulgeNorm(p),
  }),
};

/** The taper's value at radius r, kpc (the GLSL's twin): 1 inside end - width, 0 from end on, smooth between. */
export function edgeRamp(r: number, end: number, width: number): number {
  if (width <= 0) return r < end ? 1 : 0;
  const t = Math.min(1, Math.max(0, (r - (end - width)) / width));
  return 1 - t * t * (3 - 2 * t);
}

/** The unit superellipsoid |R|^e + |z|^e < 1 (revolved about z): its volume over the unit sphere's, by quadrature. */
export function superVolume(e: number): number {
  if (e === 2) return 1;
  const known = VOLUMES.get(e);
  if (known !== undefined) return known;
  const n = 2000;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const R = (i + 0.5) / n;
    sum += R * (1 - R ** e) ** (1 / e);
  }
  const v = (sum / n) * 3;
  if (VOLUMES.size > 64) VOLUMES.clear();
  VOLUMES.set(e, v);
  return v;
}
const VOLUMES = new Map<number, number>();

/** The redrawn bulge's normalisation: its total light the model's (1 / (q times the superellipsoid's volume)). */
export function bulgeNorm(p: Readonly<Record<string, number>>): number {
  const q = Math.max(p.grazeBulgeFlat ?? 1, 0.05);
  const e = Math.max(p.grazeBulgeBox ?? 2, 1);
  return 1 / (q * superVolume(e));
}

/**
 * The edge-on bulge's hook (illEdgeBulgeShape) on the CPU, line for line: the multiplier on the model's bulge light at
 * the scene point (R, z), kpc, the model's scale length a, the grazing weight graze, for the edge's parameters.
 */
export function edgeBulgeShape(R: number, z: number, a: number, graze: number, p: Readonly<Record<string, number>>): number {
  const stops = p.grazeBulge ?? 0;
  const size = Math.max(p.grazeBulgeRadius ?? 0, 0);
  const q = Math.max(p.grazeBulgeFlat ?? 1, 0.05);
  const e = Math.max(p.grazeBulgeBox ?? 2, 1);
  if (graze >= 1 || (stops === 0 && size <= 0)) return 1;
  let f = 2 ** stops;
  if (size > 0 && a > 0) {
    const s = Math.max(Math.hypot(R, z), 0.02);
    const ux = Math.abs(R) + 1e-6;
    const uy = Math.abs(z / q) + 1e-6;
    const m = Math.max((ux ** e + uy ** e) ** (1 / e), 0.02);
    const b = size * a;
    f *= (b / (m * (m + b) ** 3) / (a / (s * (s + a) ** 3))) * bulgeNorm(p);
  }
  return 1 + (f - 1) * (1 - graze);
}
