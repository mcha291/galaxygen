// S116 (C): NGC 4414's HEAPS - rounded cream heaps of light, each a clump of smaller round lumps, and the fine dust
// as what is LEFT where the heaps do not reach. A helper of floc.ts (its controls, uniforms and GLSL are spliced into
// the floc feature, as flocArcs.ts's, flocShine.ts's and flocFine.ts's are): display-only structure of the viewer's
// own, drawn in the march per ray (no map, no rebuild).
//
// Four attempts drew the fine dust as a THING laid over the light (S113's line mesh: hair scratches; the `murk`
// clouds: flakes; a ridged noise: worms; S115's cellular net, flocFine.ts: cracked mud, hairlines, flagstones). In
// the photograph the dust is the complement of the light: the eye reads round soft-shouldered heaps (cauliflower),
// and the dark between them is irregular, pinches out where two heaps touch and pools where none stands. So this
// builds the LIGHT - a smooth union of round blobs about jittered points, in five sizes:
//   - the largest size is never drawn: it says where heaps gather (their level m, lowered on a dust band - the
//     existing bands, flocArcs.ts - so heaps stand dense between the bands and sparse inside them);
//   - the second is the heaps themselves, each blob's radius its own and scaled by m (a blob under its own share of
//     m is absent: irregular gaps, not a tiling);
//   - the three finer sizes cling to the union so far (a finer blob shrinks to nothing a share of its size away from
//     it): they scallop a heap's outline, bridge a narrow gap, and never float alone in the dust (dots);
//   - the union is smooth (an exponential smooth-min of the blobs' distances), so two blobs that touch merge without
//     a border: no cell wall, no line, nothing of one width.
// The heap is lit as a body: a soft shoulder at its edge, flat inside, its top swelling in soft Gaussian lumps of
// every size (no disc, no rim: discs read as frogspawn and pebbles in the offline prototype). The dust is a smooth
// function of how far the sample stands OUTSIDE the union: faint brown in a narrow gap, deep only in a pool.
// Prototyped offline first (galaxygen-lead/s116/c/proto_final.py, sheets p1-p12 beside the photograph's crop): what
// failed there - every blob its own brightness or outline (polka dots, bubble wrap, pebbles); one size on a grid
// (caviar); large soft blobs with wide soft gaps (cotton wool); a field bent by a warp (sheared smears).
// A level is drawn only where its blobs are larger than a few pixels (the view's limit, as flocShine.ts's), and no
// shoulder or gap is thinner than a pixel. Everything is off with `heap` 0 and `heapDust` 0: the veil is then
// S115's, bit for bit (the Milky Way's is never touched).
// AS SHIPPED AT S116 (NGC 4414): `heap` 1.0, `heapDust` 0.04, `heapFrom` 3, `heapTo` 7, `heapLevel` 0.12 (the lead's
// picks; the builder's own were `heap` 1.3, `heapDust` 0.15), the gatherings 300 pc (heaps 150 pc, lumps 75, 37 and
// 19), the cover 0.42. What the variants showed (galaxygen-lead/s116/c/sheets): at the cover the offline sheet liked
// (0.75) every blob merges between the bands and nothing is seen; deep dust with a weak light (`heapDust` 0.4,
// `heap` 0.4) is dark torn flakes - the gaps become the figure; a soft wide gap with strong lumps (`heapGap` 150,
// `heapLump` 2) is pale spots on stone; the heaps must be the brighter thing (`heap` about 1 or more, the level
// low) and the gaps thin and brown. The star clouds' long streaks (flocShine.ts) are kept off the inner disc
// (`shineFrom` 3.5) so the heaps carry the light there. Not reached: at the close stand the heaps read as lumpy
// cream rock more than as cauliflower, and the dark fraction of the full frame is higher than S115's.

import type { IllControl } from "./feature";

export const HEAP_CONTROLS: IllControl[] = [
  { key: "heap", label: "heaps: light", min: 0, max: 2, step: 0.01, unit: "×", default: 0, perTemplate: { ngc_4414: 1.0 }, about: "S116: the light of a heap's body over the ground between heaps (a multiplier of 1 plus this, before its lumps and level); 0 with the heaps' dust at 0: no heaps. NGC 4414's rounded cream heaps. Illustrative." },
  { key: "heapDust", label: "heaps: dust between", min: 0, max: 3, step: 0.01, unit: "threads", default: 0, perTemplate: { ngc_4414: 0.04 }, about: "The dust left where no heap reaches, at the middle of a wide pool, in threads of the network's depth; a narrow gap carries a share of it by its width. Illustrative." },
  { key: "heapCell", label: "heaps: gathering size", min: 100, max: 1500, step: 10, unit: "pc", default: 300, about: "The size of the gatherings of heaps (the largest level, never drawn itself), parsecs; the heaps are a share of it. Illustrative." },
  { key: "heapRatio", label: "heaps: size ratio", min: 0.3, max: 0.7, step: 0.01, unit: "×", default: 0.5, about: "Each finer level's size over the last's: the heaps over their gatherings, the lumps over the heaps. Illustrative." },
  { key: "heapStretch", label: "heaps: stretch", min: 1, max: 1.5, step: 0.01, unit: "×", default: 1.15, about: "A heap's length along the spiral over its width (the lumps on it are round). Illustrative." },
  { key: "heapRadius", label: "heaps: blob radius", min: 0.3, max: 0.8, step: 0.01, unit: "×", default: 0.6, about: "A blob's mean radius over its level's spacing: larger, the heaps merge. Illustrative." },
  { key: "heapVary", label: "heaps: radius spread", min: 0, max: 0.8, step: 0.01, unit: "", default: 0.6, about: "The spread of the blobs' radii about the mean (each between 1 minus and 1 plus this of it). Illustrative." },
  { key: "heapDrop", label: "heaps: missing share", min: 0, max: 1.5, step: 0.01, unit: "", default: 0.8, about: "How many blobs are absent: a blob whose own number times this is over the gathering's level there is not drawn. Illustrative." },
  { key: "heapCling", label: "heaps: lumps cling", min: 0.2, max: 4, step: 0.05, unit: "", default: 0.8, about: "How fast a finer lump shrinks away from the heaps (per its own spacing): higher, the lumps keep to the heaps' edges; lower, they reach into the dust. Illustrative." },
  { key: "heapBase", label: "heaps: cover", min: 0.2, max: 1.2, step: 0.01, unit: "", default: 0.42, about: "The heaps' size outside a gathering and off a band (a share of their full radius): the ground's cover. Illustrative." },
  { key: "heapGather", label: "heaps: gathered", min: 0, max: 0.8, step: 0.01, unit: "", default: 0.4, about: "What a gathering adds to the heaps' size at its middle. Illustrative." },
  { key: "heapBand", label: "heaps: fewer on a band", min: 0, max: 1, step: 0.01, unit: "", default: 0.4, about: "What a dust band's crest takes off the heaps' size: sparse heaps in wide dust inside a band, dense heaps between the bands. Illustrative." },
  { key: "heapSoft", label: "heaps: gathering edge", min: 0.05, max: 0.5, step: 0.01, unit: "×", default: 0.2, about: "How soft a gathering's edge is, over its size. Illustrative." },
  { key: "heapGap", label: "heaps: full-depth gap", min: 10, max: 300, step: 5, unit: "pc", default: 60, about: "How far from the nearest heap the dust reaches its full depth, parsecs: a gap narrower than twice this is faint brown. Illustrative." },
  { key: "heapShoulder", label: "heaps: shoulder", min: 0.02, max: 0.6, step: 0.01, unit: "×", default: 0.1, about: "The width of a heap's lit shoulder over a lump's spacing: small a crisp scalloped outline, large a soft swell. Illustrative." },
  { key: "heapLump", label: "heaps: lumps", min: 0, max: 2.5, step: 0.05, unit: "×", default: 1, about: "How much a heap's top swells in soft round lumps of its three sizes; 0 a flat top. Illustrative." },
  { key: "heapGlow", label: "heaps: gathering glow", min: 0, max: 4, step: 0.05, unit: "×", default: 1.1, about: "A soft glow of the whole gathering (over its level), under the heaps. Illustrative." },
  { key: "heapRich", label: "heaps: brighter gathered", min: 0, max: 2, step: 0.05, unit: "×", default: 1, about: "How much brighter a heap is in a gathering than outside one. Illustrative." },
  { key: "heapLevel", label: "heaps: level", min: 0, max: 1, step: 0.01, unit: "", default: 0.2, perTemplate: { ngc_4414: 0.12 }, about: "What is taken off the heaps' light so the disc keeps its mean brightness (the heaps' mean lift). Illustrative." },
  { key: "heapWhite", label: "heaps: white tops", min: 0, max: 1, step: 0.01, unit: "", default: 0, about: "How far a heap's lit top goes from the disc's own colour toward a blue-white. Colour for appearance." },
  { key: "heapFrom", label: "heaps: from", min: 0, max: 6, step: 0.05, unit: "kpc", default: 1.5, perTemplate: { ngc_4414: 3 }, about: "The radius the heaps are full from (none inside half of it): a smooth nucleus. Illustrative." },
  { key: "heapTo", label: "heaps: to", min: 3, max: 14, step: 0.1, unit: "kpc", default: 10, perTemplate: { ngc_4414: 7 }, about: "The radius the heaps are gone by (fading over its outer third). Illustrative." },
  { key: "heapLimit", label: "heaps: finest drawn", min: 0.5, max: 8, step: 0.1, unit: "px", default: 2.5, about: "A level whose spacing is under this many pixels is not drawn (fading in over the next factor of two): no sub-pixel sand at the full frame. Illustrative." },
];

/** The uniforms of the GLSL below, from the feature's values (v): `on` the plane style. */
export function heapUniforms(v: (k: string) => number, on: boolean): Record<string, number[]> {
  return {
    illFlocHpA: [on ? v("heap") : 0, Math.max(v("heapCell"), 20) * 1e-3, Math.min(0.8, Math.max(v("heapRatio"), 0.2)), Math.min(1.5, Math.max(v("heapStretch"), 1))],
    illFlocHpB: [Math.min(0.8, Math.max(v("heapRadius"), 0.05)), Math.min(0.9, Math.max(v("heapVary"), 0)), Math.max(v("heapDrop"), 0), Math.max(v("heapCling"), 0)],
    illFlocHpC: [v("heapBase"), v("heapGather"), v("heapBand"), Math.max(v("heapSoft"), 0.01)],
    illFlocHpD: [on ? v("heapDust") : 0, Math.max(v("heapGap"), 1) * 1e-3, Math.max(v("heapShoulder"), 0.01), v("heapLump")],
    illFlocHpE: [Math.max(v("heapFrom"), 0.01), Math.max(v("heapTo"), 0.1), v("heapGlow"), v("heapRich")],
    illFlocHpF: [v("heapLevel"), Math.max(v("heapLimit"), 0.1), v("heapWhite"), 0],
  };
}

/**
 * The GLSL (global scope; after flocFine.ts's FINE_GLSL - it reads illFlocFnPt of the net, illFlocPx of the light's
 * GLSL, illFlocAcA of the bands and illFlocScC of floc.ts - and before illFlocVeil).
 */
export const HEAP_GLSL = /* glsl */ `
  // S116 (C): the heaps - A: x the heaps' light (0 with D.x 0: off), y the gatherings' size (kpc), z each finer
  // level's size over the last's, w a heap's stretch along the spiral; B: x a blob's radius over its spacing, y its
  // spread, z the missing share, w the lumps' cling; C: x the cover, y a gathering's lift of it, z a band's cut of
  // it, w a gathering's edge (over its size); D: x the dust's depth in threads, y the full-depth gap (kpc), z the
  // shoulder's width over a lump's spacing, w the lumps on a heap's top; E: x from (kpc), y to (kpc), z the
  // gatherings' glow, w a gathered heap's extra light; F: x the level taken off, y the finest level drawn (px), z the
  // tops' white.
  uniform vec4 illFlocHpA;
  uniform vec4 illFlocHpB;
  uniform vec4 illFlocHpC;
  uniform vec4 illFlocHpD;
  uniform vec4 illFlocHpE;
  uniform vec4 illFlocHpF;
  // One level of round blobs at xy (kpc; t the spiral's tangent, S a blob's stretch along it): x the signed distance
  // to their smooth union (kpc, negative inside; large where no blob stands), y their soft lumps (each blob a
  // Gaussian bump of its own height, summed). cell: the level's spacing (kpc); rs: the blobs' size here, a share of
  // their own radius (a blob whose number times the missing share is over it is absent).
  vec2 illFlocHpLevel(vec2 xy, vec2 t, float cell, float S, float k, float rs) {
    if (rs <= 0.0) return vec2(1e3, 0.0);
    vec2 p = xy / cell;
    // Four cells by four about the sample: every point within a cell and a half of it (a blob's radius is under
    // one cell, and the drawn-out metric only shortens a distance).
    vec2 c0 = floor(p - 0.5);
    float unit = 0.5 * illFlocHpB.x * cell;
    float acc = 0.0;
    float lump = 0.0;
    for (int i = -1; i <= 2; i++) {
      for (int j = -1; j <= 2; j++) {
        vec2 c = c0 + vec2(float(i), float(j));
        vec2 own = illFlocFnPt(c, k + 7.7);
        float r = illFlocHpB.x * cell * (1.0 + illFlocHpB.y * (2.0 * own.x - 1.0)) * rs * clamp((rs - illFlocHpB.z * own.y) / 0.2, 0.0, 1.0);
        if (r > 1e-5) {
          vec2 dv = (c + 0.1 + 0.8 * illFlocFnPt(c, k) - p) * cell;
          float d = length(vec2(dot(dv, t) / S, dv.y * t.x - dv.x * t.y));
          acc += exp(-7.0 * clamp((d - r) / unit, -8.0, 8.0));
          float g = d / (0.75 * r);
          lump += illFlocFnPt(c, k + 13.1).x * exp(-g * g);
        }
      }
    }
    return vec2(-log(max(acc, 1e-12)) / 7.0 * unit, lump);
  }
  // The exponential smooth-min of two distances (kpc) over the width w.
  float illFlocHpMin(float a, float b, float w) {
    float m = min(a, b);
    return m - w * log(exp(-(a - m) / w) + exp(-(b - m) / w));
  }
  // The heaps at rp: x the dust's depth in threads (before the feature's depth and ink), y the light's multiplier,
  // z the lit top's level in [0, 1] (for its white). dense: the dust band's level there, in [0, 1].
  vec3 illFlocHeaps(vec2 rp, float dense) {
    vec3 o = vec3(0.0, 1.0, 0.0);
    if ((illFlocHpA.x <= 0.0 && illFlocHpD.x <= 0.0) || rp.x >= rHi) return o;
    float r = max(rp.x, 0.05);
    float amt = smoothstep(0.5 * illFlocHpE.x, illFlocHpE.x, r) * (1.0 - smoothstep(0.67 * illFlocHpE.y, illFlocHpE.y, r));
    if (amt <= 0.0) return o;
    float px = illFlocPx(rp);
    float sk = illFlocScC.z;
    vec2 xy = r * vec2(cos(rp.y), sin(rp.y)) + vec2(0.61 * sk, sk);
    float tp = illFlocAcA.z;
    vec2 t = vec2(tp * cos(rp.y) - sin(rp.y), tp * sin(rp.y) + cos(rp.y)) / sqrt(1.0 + tp * tp);
    float S = illFlocHpA.w;
    float c0 = illFlocHpA.y;
    float c1 = c0 * illFlocHpA.z;
    float c2 = c1 * illFlocHpA.z;
    float lim = illFlocHpF.y * px;
    // The gatherings' level (never drawn): where heaps stand large and close; a band takes its cut off.
    float s0 = illFlocHpLevel(xy, t, c0, S, 3.1 + sk, 1.0).x;
    float m0 = 1.0 / (1.0 + exp(clamp(s0 / (illFlocHpC.w * c0), -30.0, 30.0)));
    float m = clamp(illFlocHpC.x + illFlocHpC.y * m0 - illFlocHpC.z * dense, 0.0, 1.3);
    // The heaps, then three sizes of lumps, each clinging to the union so far; a level under the view's limit is
    // left out (its blobs would be sand): the full frame draws the heaps and their first lumps, a close stand all.
    float v1 = smoothstep(1.0, 2.0, c1 / lim);
    vec2 l1 = v1 > 0.0 ? illFlocHpLevel(xy + vec2(3.7, 1.9), t, c1, S, 14.3 + sk, m) : vec2(1e3, 0.0);
    float u = l1.x;
    float lump = l1.y - 0.5;
    float c = c2;
    for (int i = 0; i < 3; i++) {
      float vi = smoothstep(1.0, 2.0, c / lim);
      if (vi > 0.0) {
        float fi = float(i);
        vec2 li = illFlocHpLevel(xy + vec2(7.4 + 3.7 * fi, 3.8 + 1.9 * fi), t, c, i == 0 ? 1.0 + 0.5 * (S - 1.0) : 1.0, 25.5 + 11.2 * fi + sk, vi * clamp(1.0 - illFlocHpB.w * max(u, 0.0) / c, 0.0, 1.0));
        u = illFlocHpMin(u, li.x, 0.15 * c);
        lump += (0.8 - 0.15 * fi) * vi * (li.y - 0.4 + 0.05 * fi);
      }
      c *= illFlocHpA.z;
    }
    lump *= illFlocHpD.w;
    // The body: a shoulder from the union's edge inward (never thinner than a pixel), flat inside; its top's lumps.
    float h = max(-u, 0.0) / max(illFlocHpD.z * c2, px);
    float body = (1.0 - exp(-h * h)) * v1;
    float top = body * max(1.0 + lump, 0.0) * (0.4 + illFlocHpE.w * m);
    float light = illFlocHpE.z * (m - illFlocHpC.x) + top;
    float lit = max(1.0 + illFlocHpA.x * amt * (light - illFlocHpF.x), 0.1);
    // The dust: what the heaps leave - by how far outside the union the sample stands, full at the gap's width.
    float gap = smoothstep(0.0, max(illFlocHpD.y, 1.5 * px), u) * v1;
    return vec3(illFlocHpD.x * amt * gap, lit, clamp(top - 0.6, 0.0, 1.0));
  }
`;
