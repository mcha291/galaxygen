// S115 (C): NGC 4414's FINE NET - thin dust filaments between granular heaps of light. A helper of floc.ts (its
// controls, uniforms and GLSL are spliced into the floc feature, as flocArcs.ts's and flocShine.ts's are):
// display-only structure of the viewer's own, drawn in the march per ray (no map, no rebuild), in the dust's own ink.
//
// What the photograph has and S114's bands did not give: the dust is a dense NET of thin sharp filaments, branching
// and cross-linked, and the light between them is GRANULAR - small rounded heaps, each a clump of clumps, isotropic.
// The broad dark arcs are places where the net is denser, not solid bands. Both come here from ONE cellular field
// (jittered points, their nearest three in a metric drawn out a little along the spiral):
//   - a cell is a heap of light: rounded from its edge to its middle, each its own brightness;
//   - the dust is what the heaps leave of their cells: a heap stands back from its cell's border by its own gap
//     (none for the open share of the cells), so two shrunk neighbours leave a brown filament between them, three a
//     knot, a heap shrunk to nothing a dark cell, and a full heap touches its neighbours - a net of filaments of
//     every width that joins up, crisp at the heaps' edges, wider along the spiral than across it. (Drawn first as
//     lines of one width on the borders: hairlines and scratches at the close stand, cracked mud at the full frame.)
//   - on a dust band (flocArcs.ts: the band's level) and in the net's own patches the gaps are wider and more cells
//     have one: the band is the net grown dense;
//   - four levels, each a share of the last's size (a heap of heaps; a filament's twigs), a level drawn only where
//     its cells are neither smaller than a few pixels nor larger than a few tens: the full frame carries the first
//     (and a faint second), a close stand the finer ones - a net of thin filaments at every range, never fat cords,
//     and a filament that would be thinner than a pixel fades away instead of scratching the picture (S113's mesh
//     was hairlines at the close stand).
// Ridged noise was tried for this at S112 (worms) and thresholded noise at S112-S113 (flakes): a cell's border is a
// line of one width that ends at a junction, which neither gives.
// Everything is off with `fine` 0 and `fineLight` 0: the veil is then S114's, bit for bit (the Milky Way's is never
// touched).
// AS SHIPPED AT S115: the HEAPS are on for NGC 4414 (`fineLight` 0.4: a quiet isotropic grain of the light at both
// ranges) and the NET IS OFF (`fine` 0). No setting of the net tried was a gain at the close stand: thin gaps read
// as hairlines and cracked glaze, wide ones as brown mortar between angular flagstones, bent ones as scribbles; the
// controls are left at the least bad values found (gaps of 0.3, nothing thinner than 3 px) for whoever goes on.
// S116: the heaps are off too (`fineLight` 0.4 -> 0): flocHeap.ts's round heaps took their place, and the dust is
// drawn there as what the heaps leave. This file's field is kept as built, behind its two sliders.

import type { IllControl } from "./feature";

export const FINE_CONTROLS: IllControl[] = [
  { key: "fine", label: "fine net: depth", min: 0, max: 6, step: 0.05, default: 0, perTemplate: { ngc_4414: 0 }, about: "The dust drawn as a fine net of thin crisp filaments along the borders of the heaps of light: a filament's depth, in full threads (0 off). S115. Illustrative." },
  { key: "fineCell", label: "fine net: heap size", min: 40, max: 1500, step: 5, unit: "pc", default: 260, about: "The largest heaps' size (the spacing of the net's filaments); two finer levels ride on them where the view resolves them. S115. Illustrative." },
  { key: "fineWidth", label: "fine net: filament width", min: 0.02, max: 0.4, step: 0.005, default: 0.3, about: "How far a heap stands back from its cell's border, as a share of its level's heap size (each heap its own: none to two and a half times it): half a filament's width. S115. Illustrative." },
  { key: "fineOpen", label: "fine net: open", min: 0, max: 1, step: 0.01, default: 0.6, about: "The share of the heaps that fill their cells (no dust round them), off the dust bands and the patches: 0 every heap in a brown frame, high a few separate filaments. S115. Illustrative." },
  { key: "fineAlong", label: "fine net: along the spiral", min: 0, max: 2, step: 0.01, default: 0.6, about: "How much wider a heap's gap is where its border runs along the spiral than where it runs across it (0 the same all round): filaments along the arms, thin links across. S115. Illustrative." },
  { key: "fineStretch", label: "fine net: heap stretch", min: 1, max: 2.5, step: 0.01, unit: "×", default: 1.3, about: "How many times longer along the spiral than across a heap is (1 round heaps). S115. Illustrative." },
  { key: "fineRatio", label: "fine net: finer level size", min: 0.2, max: 0.8, step: 0.01, unit: "×", default: 0.42, about: "Each finer level's heap size as a share of the last's. S115. Illustrative." },
  { key: "fineShare", label: "fine net: finer level depth", min: 0, max: 1.5, step: 0.01, unit: "×", default: 0.8, about: "Each finer level's filament depth as a share of the last's. S115. Illustrative." },
  { key: "fineLight", label: "heaps: contrast", min: 0, max: 1.5, step: 0.01, default: 0, perTemplate: { ngc_4414: 0 }, about: "How far the light is gathered into the net's heaps: rounded, each its own brightness, darker creases between (0 off). S115. Illustrative." },
  { key: "fineCrease", label: "heaps: crease width", min: 0.02, max: 0.6, step: 0.01, default: 0.4, about: "How far from its border a heap reaches its full light, as a share of its size: low flat-topped tiles with thin creases, high soft domes. S115. Illustrative." },
  { key: "fineSpread", label: "heaps: brightness spread", min: 0, max: 2, step: 0.01, default: 0.4, about: "How far the heaps differ in brightness (0 all alike; high a few brilliant heaps among faint ones). S115. Illustrative." },
  { key: "fineWarp", label: "fine net: bend", min: 0, max: 1.5, step: 0.01, default: 0.5, about: "How far the plane is pushed about under the net, in heap sizes: the filaments bend and the heaps differ in size. S115. Illustrative." },
  { key: "fineDense", label: "fine net: denser on the bands", min: 0, max: 1, step: 0.01, default: 0.4, about: "How many more of the heaps stand back from their borders on a dust band (the open share lowered by this at a band's full level). S115. Illustrative." },
  { key: "fineDenseWidth", label: "fine net: wider on the bands", min: 0, max: 3, step: 0.01, default: 0.8, about: "How much wider a filament is on a dust band (1: twice as wide at a band's full level). S115. Illustrative." },
  { key: "fineLimit", label: "fine net: finest heap", min: 0.5, max: 8, step: 0.1, unit: "px", default: 2, about: "A level of the net is left out where its heaps are smaller than this many pixels and drawn whole from twice it. S115. Illustrative." },
  { key: "fineFrom", label: "fine net: from", min: 0, max: 10, step: 0.1, unit: "kpc", default: 0.6, about: "No net inside half this radius, all of it from it. S115. Illustrative." },
  { key: "fineTo", label: "fine net: to", min: 1, max: 30, step: 0.1, unit: "kpc", default: 9.5, about: "The net thins over the last third of this radius to nothing at it. S115. Illustrative." },
  { key: "fineEdge", label: "fine net: soft edge", min: 0.05, max: 1.5, step: 0.01, default: 0.3, about: "The softness of a filament's edge, in half-widths (never crisper than the pixel). S115. Illustrative." },
  { key: "fineClump", label: "fine net: in patches", min: 0, max: 1.5, step: 0.01, default: 0.6, about: "How far the net gathers into patches of its own (a slow noise added to the open share): dense dark complexes here, clean light there; 0 the same net everywhere off the bands. S115. Illustrative." },
  { key: "fineClumpSize", label: "fine net: patch size", min: 200, max: 6000, step: 10, unit: "pc", default: 1100, about: "The size of the net's patches. S115. Illustrative." },
  { key: "fineKnots", label: "fine net: knots", min: 0, max: 1, step: 0.01, default: 0.4, about: "How far a filament's width swells and thins along it: 0 an even gap, 1 a chain of knots with thin necks. S115. Illustrative." },
  { key: "fineWiggle", label: "fine net: wiggle", min: 0, max: 1, step: 0.01, default: 1, about: "How far each level's own borders are bent at its own scale: 0 straight-sided cells, high crumpled ones. S115. Illustrative." },
  { key: "fineCreaseDepth", label: "heaps: crease depth", min: 0, max: 1, step: 0.01, default: 0.15, about: "How dark the crease between two heaps is, with no filament in it (0 none: the heaps differ only in brightness). S115. Illustrative." },
  { key: "fineBig", label: "fine net: largest heap", min: 10, max: 400, step: 1, unit: "px", default: 80, about: "A level of the net is left out where its heaps are larger than this many pixels and drawn whole to half of it: a close stand draws the finer levels as its net, not the coarse one as fat cords. S115. Illustrative." },
  { key: "fineThin", label: "fine net: thinnest filament", min: 0.3, max: 4, step: 0.05, unit: "px", default: 3, about: "A filament is never drawn thinner than this half-width, and one that would be fades away (as the square of the shortfall): no hairlines. S115. Illustrative." },
  { key: "fineOuter", label: "fine net: outer share", min: 0, max: 1.5, step: 0.01, default: 0.6, about: "The share of the filaments' depth kept in the outer disc (from half the net's outer radius outward): the outer net fainter than the inner. S115. Illustrative." },
];

/** The uniforms of the GLSL below, from the feature's values (v): `on` the plane style. */
export function fineUniforms(v: (k: string) => number, on: boolean): Record<string, number[]> {
  return {
    illFlocFnA: [on ? v("fine") : 0, Math.max(v("fineCell"), 10) * 1e-3, Math.min(0.4, Math.max(v("fineWidth"), 0.005)), v("fineOpen")],
    illFlocFnB: [v("fineAlong"), Math.min(2.5, Math.max(v("fineStretch"), 1)), Math.min(0.8, Math.max(v("fineRatio"), 0.2)), v("fineShare")],
    illFlocFnC: [on ? v("fineLight") : 0, Math.max(v("fineCrease"), 0.02), v("fineSpread"), v("fineWarp")],
    illFlocFnD: [v("fineDense"), v("fineDenseWidth"), 0, Math.max(v("fineLimit"), 0.1)],
    illFlocFnE: [Math.max(v("fineFrom"), 0.01), Math.max(v("fineTo"), 0.1), Math.max(v("fineEdge"), 0.05), v("fineOuter")],
    illFlocFnF: [v("fineClump"), Math.max(v("fineClumpSize"), 50) * 1e-3, v("fineKnots"), v("fineWiggle")],
    illFlocFnG: [v("fineCreaseDepth"), Math.max(v("fineBig"), 1), Math.max(v("fineThin"), 0.05), 0],
  };
}

/**
 * The GLSL (global scope; after flocArcs.ts's ARC_GLSL - it reads illFlocPx, illFlocGN and illFlocVN of the light's
 * GLSL and illFlocAcA of the bands - and before illFlocVeil).
 */
export const FINE_GLSL = /* glsl */ `
  // S115 (C): the fine net - A: x the filaments' depth in threads (0 off), y the largest heaps' size (kpc), z a
  // filament's half-width over its level's heap size, w the open share; B: x the preference for borders along the
  // spiral, y a heap's stretch along it, z each finer level's size over the last's, w its depth over the last's;
  // C: x the heaps' contrast (0 off), y the crease's width over the heap's size, z the heaps' brightness spread, w the
  // bend (heap sizes); D: x the open share lowered on a band, y the width's gain on a band, w the finest heap drawn
  // (px); E: x from (kpc), y to (kpc), z the edge's softness
  // (half-widths), w the outer disc's share of the depth; F: x the net's own patches (added to the open share), y
  // their size (kpc), z the knots along a filament, w each level's own wiggle; G: x the creases' depth, y the largest
  // heap drawn (px), z the thinnest filament's half-width (px).
  uniform vec4 illFlocFnA;
  uniform vec4 illFlocFnB;
  uniform vec4 illFlocFnC;
  uniform vec4 illFlocFnD;
  uniform vec4 illFlocFnE;
  uniform vec4 illFlocFnF;
  uniform vec4 illFlocFnG;
  // A cell's point, in [0, 1)^2 (two hashes in one).
  vec2 illFlocFnPt(vec2 c, float k) {
    vec3 p3 = fract(vec3(c.x + k, c.y + 0.37 * k, c.x + k) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }
  // The distance in the plane (kpc) from the sample to the border between the cells whose points lie at a and b from
  // it in the drawn-out metric (along / S, across), and how far that border runs along the spiral (y: 1 along, 0
  // across).
  vec2 illFlocFnBorder(vec2 a, vec2 b, float S) {
    vec2 n = normalize(b - a + vec2(1e-7));
    vec2 m = vec2(n.x / S, n.y);
    float l = max(length(m), 1e-6);
    return vec2(max(0.5 * dot(a + b, n), 0.0) / l, abs(m.y) / l);
  }
  // One level of the net at xy (kpc; t the spiral's tangent there): x the dust in [0, 1], y the heap's level (0 at
  // its edge, 1 inside), z the heap's own number in [0, 1). cell: the heaps' size (kpc); dense: the dust
  // band's level; more: what is taken off the open share here (the band, the net's own patches); px: one pixel on
  // the plane (kpc).
  vec3 illFlocFnLevel(vec2 xy, vec2 t, float cell, float k, float dense, float more, float px) {
    vec2 p = xy / cell;
    // The level's own wiggle: its borders bent at its own scale (a straight-sided cell reads as a tile).
    if (illFlocFnF.w > 0.0) {
      p += 0.6 * illFlocFnF.w * (vec2(illFlocVN(1.9 * p + vec2(k, 17.3)), illFlocVN(1.9 * p + vec2(41.1, k))) - 0.5);
      xy = p * cell;
    }
    // Four cells by four about the sample: every point within a cell and a half of it, which the drawn-out metric
    // needs (three by three misses a nearest point at a stretch over about 1.2: a broken filament).
    vec2 c0 = floor(p - 0.5);
    float S = illFlocFnB.y;
    float b1 = 1e9; float b2 = 1e9; float b3 = 1e9;
    vec2 q1 = vec2(0.0); vec2 q2 = vec2(0.0); vec2 q3 = vec2(0.0);
    vec2 c1 = vec2(0.0); vec2 c2 = vec2(0.0); vec2 c3 = vec2(0.0);
    for (int i = -1; i <= 2; i++) {
      for (int j = -1; j <= 2; j++) {
        vec2 c = c0 + vec2(float(i), float(j));
        vec2 d = (c + 0.1 + 0.8 * illFlocFnPt(c, k) - p) * cell;
        vec2 q = vec2(dot(d, t) / S, d.y * t.x - d.x * t.y);
        float d2 = dot(q, q);
        if (d2 < b3) {
          if (d2 < b2) {
            b3 = b2; q3 = q2; c3 = c2;
            if (d2 < b1) { b2 = b1; q2 = q1; c2 = c1; b1 = d2; q1 = q; c1 = c; }
            else { b2 = d2; q2 = q; c2 = c; }
          } else { b3 = d2; q3 = q; c3 = c; }
        }
      }
    }
    vec2 e2 = illFlocFnBorder(q1, q2, S);
    vec2 e3 = illFlocFnBorder(q1, q3, S);
    // The nearest border of the sample's own cell, and how far it runs along the spiral.
    float d = min(e2.x, e3.x);
    float al = e2.x < e3.x ? e2.y : e3.y;
    vec2 own = illFlocFnPt(c1, k + 7.7);
    float dust = 0.0;
    float gap = 0.0;
    if (illFlocFnA.x > 0.0) {
      // The cell's own gap: the dust is what the heap leaves of its cell - none for the cells under the open share,
      // wider with the cell's own number, on a band and in a patch (more), swelling and thinning along the border
      // (the knots), wider where the border runs along the spiral. Two shrunk neighbours leave a broad brown gap, a
      // whole dark cell where the gap is the cell; a full heap touches its neighbours.
      float amt = clamp(4.0 * (own.y + more - illFlocFnA.w), 0.0, 2.5);
      if (amt > 0.0) {
        float kn = mix(1.0, 2.0 * smoothstep(0.2, 0.8, 0.6 * illFlocVN(xy / (0.7 * cell) + vec2(k, 3.1)) + 0.4 * illFlocVN(xy / (0.31 * cell) + vec2(9.7, k))), illFlocFnF.z);
        gap = illFlocFnA.z * cell * amt * kn * (1.0 + illFlocFnD.y * dense) * max(1.0 + illFlocFnB.x * (al - 0.6), 0.2);
        // Crisp at the heap's edge (a share of the gap, never under the pixel); a gap thinner than the thinnest
        // filament fades away (no hairlines).
        float e = max(illFlocFnE.z * gap, 0.6 * px);
        float fd = min(gap / (illFlocFnG.z * px), 1.0);
        dust = (1.0 - smoothstep(gap - e, gap + e, d)) * fd * fd;
      }
    }
    float heap = smoothstep(gap, gap + illFlocFnC.y * cell, d);
    return vec3(dust, heap, own.x);
  }
  // The fine net at rp: x the filaments' depth in threads (before the feature's depth and ink), y the light's
  // multiplier (the heaps; 1 where they are off). dense: the dust band's level there, in [0, 1].
  vec2 illFlocFine(vec2 rp, float dense) {
    vec2 o = vec2(0.0, 1.0);
    if ((illFlocFnA.x <= 0.0 && illFlocFnC.x <= 0.0) || rp.x >= rHi) return o;
    float r = max(rp.x, 0.05);
    float amt = smoothstep(0.5 * illFlocFnE.x, illFlocFnE.x, r) * (1.0 - smoothstep(0.67 * illFlocFnE.y, illFlocFnE.y, r));
    if (amt <= 0.0) return o;
    float px = illFlocPx(rp);
    float sk = illFlocScC.z;
    vec2 xy = r * vec2(cos(rp.y), sin(rp.y)) + vec2(0.61 * sk, sk);
    float cell = illFlocFnA.y;
    // The bend: the plane pushed about by a share of a heap over two and a half heaps.
    if (illFlocFnC.w > 0.0) {
      vec2 wq = xy / (2.5 * cell);
      xy += illFlocFnC.w * cell * vec2(illFlocGN(wq + vec2(23.1, 7.9)), illFlocGN(wq + vec2(5.3, 61.7)));
    }
    float tp = illFlocAcA.z;
    vec2 t = vec2(tp * cos(rp.y) - sin(rp.y), tp * sin(rp.y) + cos(rp.y)) / sqrt(1.0 + tp * tp);
    float outer = mix(1.0, illFlocFnE.w, smoothstep(0.5 * illFlocFnE.y, 0.8 * illFlocFnE.y, r));
    // What is taken off the open share here: the band's level, and the net's own patches (a slow noise, about
    // [-0.5, 0.5]).
    float more = illFlocFnD.x * dense;
    if (illFlocFnF.x > 0.0) {
      vec2 cq = (r * vec2(cos(rp.y), sin(rp.y)) + vec2(sk, 0.3 * sk)) / illFlocFnF.y;
      more += illFlocFnF.x * (0.7 * illFlocGN(cq + vec2(31.9, 2.7)) + 0.4 * illFlocGN(2.3 * cq + vec2(6.1, 44.3)));
    }
    float dust = 0.0;
    float lit = 1.0;
    float g = 1.0;
    // A heap's mean level (its crease taken off) and the lognormal's mean, so the heaps leave the light's mean alone.
    float mean = max(1.0 - 1.3 * illFlocFnC.y * illFlocFnG.x, 0.2) * (illFlocFnC.z > 0.01 ? (exp(illFlocFnC.z) - exp(-illFlocFnC.z)) / (2.0 * illFlocFnC.z) : 1.0);
    for (int i = 0; i < 4; i++) {
      float vis = smoothstep(1.0, 2.0, cell / (illFlocFnD.w * px)) * (1.0 - smoothstep(0.5, 1.0, cell / (illFlocFnG.y * px)));
      if (vis > 0.0) {
        vec3 l = illFlocFnLevel(xy + vec2(3.7, 1.9) * float(i), t, cell, 5.3 + 11.0 * float(i) + sk, dense, more, px);
        dust = 1.0 - (1.0 - dust) * (1.0 - min(g * vis * l.x, 1.0));
        if (illFlocFnC.x > 0.0) lit *= max(1.0 + illFlocFnC.x * amt * vis * (i == 0 ? 1.0 : 0.7) * ((1.0 - illFlocFnG.x * (1.0 - l.y)) * mix(1.0, exp(illFlocFnC.z * (2.0 * l.z - 1.0)), l.y) / mean - 1.0), 0.1);
      }
      cell *= illFlocFnB.z;
      g *= illFlocFnB.w;
    }
    return vec2(illFlocFnA.x * amt * outer * dust, lit);
  }
`;
