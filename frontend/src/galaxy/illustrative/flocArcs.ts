// S114 (C): NGC 4414's dust as BROAD ARCS - the picture's skeleton. A helper of floc.ts (its controls, uniforms and
// GLSL are spliced into the floc feature, as flocShine.ts's are): display-only structure of the viewer's own, drawn in
// the march per ray (no map, no rebuild), in the dust's own ink.
//
// What the photograph has and the lanes, the mesh and the dust clouds (`murk`) did not give: a FEW broad dark-brown
// bands along the spiral, each long (a third of a turn and more), several lanes wide, with a ragged outline, dark
// knots along it and thin links to its neighbours, and the luminous disc BETWEEN them. Three passes drew it with
// soft-edged dark clouds of a thresholded noise, which at any depth that reads are separate flakes; here a band is ONE
// body along the spiral (a flat-topped profile across a winding, so it holds together however its edge is cut) and the
// noise only moves its edge and knots its inside:
//   - the windings: `arcs` a turn on the spiral ln(r + soft) / tan(pitch) - azimuth, so the spacing grows as r + soft
//     (a log spiral's grows as r: crowded grooves inside, empty outside) and the inner windings are the more open;
//   - a winding wanders across the spiral, is cut into pieces along its own unwrapped azimuth (each piece its own
//     strength, tapering to its ends) and is as wide as a noise along it says;
//   - the edge: the profile's edge pushed in and out by view-limited octaves of gradient noise (bays, lobes, islets);
//   - the inside: an even brown body with darker knots (the clumps' generator of flocShine.ts, view-limited);
//   - the links: thin short filaments at a steep angle to the windings, only near a band (off its flanks);
//   - the finer dust (the lanes, the mesh) kept near the bands and cleared between them, by a share.
// Everything is 0 with `arcs` 0: the veil is then the S113 one, bit for bit (the Milky Way's is never touched).

import type { IllControl } from "./feature";

export const ARC_CONTROLS: IllControl[] = [
  { key: "sweep", label: "dust bands: depth", min: 0, max: 6, step: 0.05, default: 0, perTemplate: { ngc_4414: 0 }, about: "The dust drawn as a few broad ragged bands along the spiral, each one body with dark knots inside: the depth of a band's knots, in full threads (0 off). S114. Illustrative." },
  { key: "sweepCount", label: "dust bands: a turn", min: 2, max: 16, step: 1, default: 7, about: "How many windings of bands a turn of the disc crosses. S114. Illustrative." },
  { key: "sweepPitch", label: "dust bands: pitch", min: 3, max: 45, step: 0.5, unit: "°", default: 12.5, about: "The bands' pitch angle far out, degrees (the inner windings are more open by the softening below). S114. Illustrative." },
  { key: "sweepSoft", label: "dust bands: inner softening", min: 0, max: 8, step: 0.1, unit: "kpc", default: 1.5, about: "The windings' spacing grows as the radius plus this (0 a log spiral: crowded inner grooves): more even spacing, a more open inner spiral. S114. Illustrative." },
  { key: "sweepWidth", label: "dust bands: width", min: 0.05, max: 0.9, step: 0.01, default: 0.42, about: "A band's full width as a share of the spacing between windings. S114. Illustrative." },
  { key: "sweepSpread", label: "dust bands: width spread", min: 0, max: 1, step: 0.01, default: 0.6, about: "How far a band's width varies along it and from band to band. S114. Illustrative." },
  { key: "sweepWander", label: "dust bands: wander", min: 0, max: 1.5, step: 0.01, default: 0.5, about: "How far a band wanders across the spiral, as a share of the spacing. S114. Illustrative." },
  { key: "sweepWanderSize", label: "dust bands: wander size", min: 300, max: 8000, step: 10, unit: "pc", default: 2200, about: "The size of the noise that makes the bands wander. S114. Illustrative." },
  { key: "sweepRun", label: "dust bands: pieces a turn", min: 1, max: 16, step: 0.5, default: 4.5, about: "How many pieces a turn of one winding is cut into: fewer, longer bands. S114. Illustrative." },
  { key: "sweepGaps", label: "dust bands: gaps", min: 0, max: 1, step: 0.01, default: 0.38, about: "The level of the pieces' noise under which a band is broken: higher, shorter bands and wider gaps. S114. Illustrative." },
  { key: "sweepVary", label: "dust bands: strength spread", min: 0, max: 1, step: 0.01, default: 0.5, about: "How far the pieces differ in depth (0 all alike). S114. Illustrative." },
  { key: "sweepRag", label: "dust bands: ragged edge", min: 0, max: 3, step: 0.01, default: 1.1, about: "How far a band's edge is pushed in and out, in half-widths: bays, lobes and islets (0 a smooth stripe). S114. Illustrative." },
  { key: "sweepRagSize", label: "dust bands: ragged size", min: 30, max: 2000, step: 10, unit: "pc", default: 320, about: "The largest bays' size; finer ones at a half and a quarter ride on them where the view resolves them. S114. Illustrative." },
  { key: "sweepFeather", label: "dust bands: feathered edge", min: 0, max: 1, step: 0.01, default: 0.6, about: "The share of the ragged edge drawn as feathers - long narrow tongues leaving the band at the angle below, all trailing one way - in place of round bays. S114. Illustrative." },
  { key: "sweepFeatherAngle", label: "dust bands: feather angle", min: -60, max: 60, step: 1, unit: "°", default: 24, about: "The feathers' angle to their band, degrees (its sign: which way they trail). S114. Illustrative." },
  { key: "sweepFeatherWidth", label: "dust bands: feather width", min: 20, max: 600, step: 5, unit: "pc", default: 110, about: "A feather's width (a coarser set at twice it rides under them); a fibre's inside the band. S114. Illustrative." },
  { key: "sweepFeatherRun", label: "dust bands: feather length", min: 1, max: 12, step: 0.1, unit: "×", default: 4.5, about: "How many times longer than wide a feather is. S114. Illustrative." },
  { key: "sweepFibre", label: "dust bands: fibres", min: 0, max: 2, step: 0.01, default: 0.6, about: "How far a band's inside is drawn out into darker and paler fibres along the feathers' heading. S114. Illustrative." },
  { key: "sweepEdge", label: "dust bands: soft edge", min: 0.02, max: 1.5, step: 0.01, default: 0.25, about: "The softness of a band's edge, in half-widths (never crisper than the view's own limit). S114. Illustrative." },
  { key: "sweepBody", label: "dust bands: body", min: 0, max: 1, step: 0.01, default: 0.3, about: "The share of the depth a band's even brown body carries under its knots. S114. Illustrative." },
  { key: "sweepKnotSize", label: "dust bands: knot size", min: 30, max: 1500, step: 10, unit: "pc", default: 220, about: "The largest knots' size; finer ones ride on them where the view resolves them. S114. Illustrative." },
  { key: "sweepKnots", label: "dust bands: knot contrast", min: 0, max: 5, step: 0.05, default: 2, about: "How far the knots stand over the body: 0 an even band, high a few black knots in a pale band. S114. Illustrative." },
  { key: "sweepFrom", label: "dust bands: from", min: 0, max: 10, step: 0.1, unit: "kpc", default: 1, about: "No bands inside half this radius, all of them from it. S114. Illustrative." },
  { key: "sweepTo", label: "dust bands: to", min: 1, max: 30, step: 0.1, unit: "kpc", default: 9.5, about: "The bands thin over the last third of this radius to nothing at it. S114. Illustrative." },
  { key: "sweepNear", label: "dust bands: near side", min: 0, max: 1, step: 0.01, default: 0.35, about: "How much deeper the bands are toward the near-side azimuth (floc.nearAz) and shallower opposite. S114. Illustrative." },
  { key: "sweepFork", label: "dust bands: forks", min: 0, max: 1.5, step: 0.01, default: 0.7, about: "A second set of bands at another pitch, as a share of the first's depth: where the two cross a band forks or two join (0 none). S114. Illustrative." },
  { key: "sweepForkPitch", label: "dust bands: fork pitch", min: 0.3, max: 3, step: 0.01, unit: "×", default: 1.8, about: "The forks' pitch as a multiple of the bands'. S114. Illustrative." },
  { key: "sweepForkCount", label: "dust bands: fork count", min: 0.2, max: 2, step: 0.01, unit: "×", default: 0.6, about: "The forks' windings a turn as a multiple of the bands'. S114. Illustrative." },
  { key: "sweepLinks", label: "dust bands: links", min: 0, max: 3, step: 0.01, default: 0.5, about: "Thin short filaments leaving a band's flanks at a steep angle toward its neighbours, in full threads (0 none). S114. Illustrative." },
  { key: "sweepLinkStep", label: "dust bands: link spacing", min: 60, max: 3000, step: 10, unit: "pc", default: 420, about: "The links' spacing along a band. S114. Illustrative." },
  { key: "sweepLinkWidth", label: "dust bands: link width", min: 10, max: 400, step: 1, unit: "pc", default: 55, about: "A link's full width at half depth. S114. Illustrative." },
  { key: "sweepGather", label: "dust bands: finer dust gathered", min: 0, max: 1, step: 0.01, default: 0.6, about: "How far the finer dust (the lanes, the mesh) keeps to the bands' flanks and is cleared from the zones between them. S114. Illustrative." },
  { key: "sweepClouds", label: "dust bands: star clouds kept off", min: 0, max: 1.5, step: 0.01, default: 1, about: "How far the star clouds keep to the zones between the bands (through their own 'off the dust bands' share). S114. Illustrative." },
];

/** The uniforms of the GLSL below, from the feature's values (v): `on` the plane style; nearAz in degrees. */
export function arcUniforms(v: (k: string) => number, on: boolean): Record<string, number[]> {
  const rad = Math.PI / 180;
  const tp = Math.tan(Math.min(45, Math.max(3, v("sweepPitch"))) * rad);
  const n = Math.max(2, Math.round(v("sweepCount")));
  return {
    illFlocAcA: [on ? v("sweep") : 0, n, tp, 0.5 * Math.min(0.9, Math.max(0.05, v("sweepWidth")))],
    illFlocAcB: [v("sweepWander"), Math.max(v("sweepWanderSize"), 50) * 1e-3, Math.max(v("sweepRun"), 0.5), v("sweepGaps")],
    illFlocAcC: [v("sweepRag"), Math.max(v("sweepRagSize"), 10) * 1e-3, v("sweepKnots"), Math.max(v("sweepKnotSize"), 10) * 1e-3],
    illFlocAcD: [v("sweepBody"), Math.max(0, v("sweepSoft")), v("sweepNear"), Math.max(v("sweepEdge"), 0.02)],
    illFlocAcE: [Math.max(v("sweepFrom"), 0.01), Math.max(v("sweepTo"), 0.1), v("sweepSpread"), v("sweepVary")],
    illFlocAcF: [v("sweepLinks"), Math.max(v("sweepLinkStep"), 20) * 1e-3, Math.max(v("sweepLinkWidth"), 4) * 1e-3, v("sweepGather")],
    illFlocAcG: [v("sweepClouds"), v("sweepFeather"), Math.tan(Math.min(60, Math.max(-60, v("sweepFeatherAngle"))) * rad), Math.max(v("sweepFeatherWidth"), 5) * 1e-3],
    illFlocAcH: [Math.max(v("sweepFeatherRun"), 1), v("sweepFibre"), v("sweepFork"), Math.max(2, Math.round(n * Math.max(v("sweepForkCount"), 0.1)))],
    illFlocAcI: [Math.tan(Math.min(60, Math.max(3, v("sweepPitch") * Math.max(v("sweepForkPitch"), 0.1))) * rad), 0, 0, 0],
  };
}

/**
 * The GLSL (global scope; after flocShine.ts's SHINE_GLSL - it reads illFlocPx, illFlocGN, illFlocClumps, illFlocHash,
 * illFlocVN, illFlocScC, illFlocRingA / B and illFlocBwA - and before illFlocVeil).
 */
export const ARC_GLSL = /* glsl */ `
  // S114 (C): the broad dust bands - A: x the depth in threads (0 off), y windings a turn, z tan(pitch), w a band's
  // half-width over the spacing; B: x the wander (spacings), y its size (kpc), z pieces a turn, w the gap level;
  // C: x the ragged edge (half-widths), y its largest size (kpc), z the knots' contrast, w their largest size (kpc);
  // D: x the body's share, y the softening radius (kpc), z the near side's bias, w the edge's softness (half-widths);
  // E: x from (kpc), y to (kpc), z the widths' spread, w the pieces' strength spread; F: x the links' depth, y their
  // spacing (kpc), z their width (kpc), w how far the finer dust gathers on the bands; G: x the star clouds kept off, y
  // the feathers' share of the ragged edge, z tan(their angle to the band), w a feather's width (kpc); H: x a
  // feather's length over its width, y the fibres inside a band, z the forks' share (0 none), w their windings a turn;
  // I: x tan(the forks' pitch).
  uniform vec4 illFlocAcA;
  uniform vec4 illFlocAcB;
  uniform vec4 illFlocAcC;
  uniform vec4 illFlocAcD;
  uniform vec4 illFlocAcE;
  uniform vec4 illFlocAcF;
  uniform vec4 illFlocAcG;
  uniform vec4 illFlocAcH;
  uniform vec4 illFlocAcI;
  // Value noise along a line, in [0, 1] (row: which line).
  float illFlocArcN1(float t, float row) {
    float i = floor(t);
    float f = t - i;
    f = f * f * (3.0 - 2.0 * f);
    return mix(illFlocHash(vec2(i, row)), illFlocHash(vec2(i + 1.0, row)), f);
  }
  // The bands at rp: x their depth in threads (before the feature's depth and ink), y a band's level in [0, 1] (its
  // body, for the star clouds), z how near a band's flank rp is (1 on a band and beside it, 0 mid-way between two
  // windings: where the finer dust is kept), w the links' depth in threads.
  vec4 illFlocArcSet(vec2 rp, float n, float tp, float k) {
    if (illFlocAcA.x <= 0.0 || rp.x >= illFlocRingA.w) return vec4(0.0, 0.0, 1.0, 0.0);
    float r = max(rp.x, 0.05);
    float amt = smoothstep(0.5 * illFlocAcE.x, illFlocAcE.x, r) * (1.0 - smoothstep(0.67 * illFlocAcE.y, illFlocAcE.y, r));
    if (amt <= 0.0) return vec4(0.0, 0.0, 1.0, 0.0);
    amt *= max(1.0 + illFlocAcD.z * cos(rp.y - illFlocRingB.w), 0.0);
    float sk = illFlocScC.z + k;
    vec2 xy = r * vec2(cos(rp.y), sin(rp.y)) + vec2(sk, 0.61 * sk);
    float px = illFlocPx(rp) * illFlocBwA.w;
    // The spacing between windings here, kpc (along the radius).
    float sp = 6.2831853 * tp * (r + illFlocAcD.y) / n;
    float v = n * (log(r + illFlocAcD.y) / tp - rp.y + illFlocScC.w + 0.37 * k) / 6.2831853;
    vec2 wq = xy / illFlocAcB.y;
    v += illFlocAcB.x * (0.65 * illFlocGN(wq + vec2(71.3, 4.9)) + 0.35 * illFlocGN(2.3 * wq + vec2(8.7, 55.1)));
    float j = floor(v);
    float f = v - j - 0.5;
    // The winding's own number round the turn (the azimuth's wrap joins) and its unwrapped azimuth, in pieces.
    float turn = floor(j / n);
    float jm = j - n * turn;
    float row = jm + 0.37 * sk;
    float t = (rp.y + 6.2831853 * turn) * illFlocAcB.z / 6.2831853 + 61.0 * illFlocHash(vec2(row, 3.3));
    float pn = 0.75 * illFlocArcN1(t, row + 11.0) + 0.25 * illFlocArcN1(2.7 * t, row + 23.0);
    float gl = illFlocAcB.w;
    float piece = smoothstep(gl - 0.06, gl + 0.06, pn);
    // A piece tapers to its ends and is as wide as a slower noise along it says.
    float hw = illFlocAcA.w * mix(0.45, 1.0, smoothstep(gl, gl + 0.22, pn)) * (1.0 + illFlocAcE.z * (1.6 * illFlocArcN1(0.6 * t + 9.1, row + 37.0) - 0.8));
    hw = max(hw, 0.02);
    float wk = hw * sp;
    float s = abs(f) / hw;
    float near = (1.0 - smoothstep(1.3, 2.8, s)) * piece;
    // Cheap exits: far from any band nothing of it is drawn (the ragged edge reaches about 2.2 half-widths).
    float reach = 1.0 + 1.3 * illFlocAcC.x;
    if (piece <= 0.0 || s > max(reach, 3.5)) return vec4(0.0, 0.0, near, 0.0);
    float strength = 1.0 - illFlocAcE.w + illFlocAcE.w * smoothstep(gl, min(gl + 0.4, 1.0), pn);
    // The winding's cell ends half-way to its neighbour: nothing of a band crosses it.
    float cellEnd = 1.0 - smoothstep(0.4, 0.5, abs(f));
    vec4 o = vec4(0.0, 0.0, near, 0.0);
    // The length along the winding, kpc: its centre line's radius plus the softening, over tan(pitch) - the same
    // across the winding's cell, so a line of one length-along is a radial line.
    float along = (r + illFlocAcD.y) * exp(-f * 6.2831853 * tp / n) / tp;
    if (s < reach) {
      // The feathers' field: gradient noise drawn out along a heading at an angle to the band (two sizes, each shown
      // only where the view resolves its width), about rms 0.4: it frays the edge into tongues trailing one way and
      // draws the inside out into fibres.
      float fe = 0.0;
      if (illFlocAcG.y > 0.0 || illFlocAcH.y > 0.0) {
        float across = f * sp;
        vec2 fc = vec2(along + illFlocAcG.z * across, across - illFlocAcG.z * along) / sqrt(1.0 + illFlocAcG.z * illFlocAcG.z);
        vec2 fs = vec2(illFlocAcG.w * illFlocAcH.x, illFlocAcG.w);
        float v1 = smoothstep(1.0, 3.0, illFlocAcG.w / px);
        float v2 = smoothstep(1.0, 3.0, 2.0 * illFlocAcG.w / px);
        float fw2 = 0.0;
        if (v1 > 0.0) { fe += v1 * illFlocGN(fc / fs + vec2(7.3 * row, 3.1)); fw2 += v1 * v1; }
        if (v2 > 0.0) { fe += v2 * illFlocGN(fc / (2.0 * fs) + vec2(19.9, 5.7 * row)); fw2 += v2 * v2; }
        if (fw2 > 0.0) fe *= 1.15 / sqrt(fw2 + 0.3);
      }
      // The edge: view-limited octaves of gradient noise, brought to one strength whatever the view resolves.
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      float rg = 0.0;
      float w2 = 0.0;
      float lam = illFlocAcC.y;
      float g = 1.0;
      vec2 q = xy;
      for (int i = 0; i < 4; i++) {
        float vis = smoothstep(1.0, 3.0, lam / px);
        q = rot * q;
        if (vis > 0.0) {
          rg += g * vis * illFlocGN(q / lam + vec2(13.7 + 9.0 * float(i), 47.3 + 5.0 * float(i)));
          w2 += g * g * vis * vis;
        }
        lam *= 0.5;
        g *= 0.7;
      }
      if (w2 > 0.0) rg *= 2.6 / sqrt(w2 + 0.3);
      float se = s + illFlocAcC.x * 0.5 * mix(rg, 2.2 * fe, illFlocAcG.y);
      float e = max(illFlocAcD.w, 1.5 * px / max(wk, 1e-3));
      float body = (1.0 - smoothstep(1.0 - e, 1.0 + e, se)) * piece * cellEnd;
      if (body > 0.0) {
        // The inside: the even body, and the knots (a lognormal of the clumps' field, its mean kept, rounded off at
        // four times the mean), deeper toward the band's middle.
        float kn = 1.0;
        if (illFlocAcC.z > 0.0) {
          float cl = illFlocClumps(xy, illFlocAcC.w, 0.7, px, 57.0 + sk);
          float ex = exp(illFlocAcC.z * cl - 0.061 * illFlocAcC.z * illFlocAcC.z);
          kn = 4.0 * (1.0 - exp(-ex / 4.0)) * (1.15 - 0.3 * min(se * se, 1.0));
        }
        if (illFlocAcH.y > 0.0) kn *= max(1.0 + 1.6 * illFlocAcH.y * fe, 0.15);
        o.x = illFlocAcA.x * amt * strength * body * mix(kn, 1.0, illFlocAcD.x);
        o.y = body * strength * min(amt, 1.0);
      }
    }
    // The links: thin filaments across the winding's flanks, at a steep angle to it (the cross coordinate sheared by
    // the place along the band), each its own length; none far from a band.
    if (illFlocAcF.x > 0.0 && s > 0.6) {
      // A link is a line of one length-along (a radial line), sheared by 0.7 of the place across.
      float lt = (along + 0.7 * f * sp) / illFlocAcF.y + 17.0 * illFlocHash(vec2(row, 8.1));
      lt += 0.6 * illFlocGN(xy / (1.7 * illFlocAcF.y) + vec2(5.5, 91.7));
      float li = floor(lt);
      float lf = lt - li - 0.5;
      float h = illFlocHash(vec2(li, row + 3.7 * sign(f)));
      float lw = max(0.5 * illFlocAcF.z, 0.75 * px) / illFlocAcF.y;
      float ridge = exp(-0.693 * lf * lf / (lw * lw));
      // A link's reach from the band: between 1.4 and 3.4 half-widths, a third of them none.
      float len = 1.4 + 2.0 * fract(h * 7.31);
      float have = step(0.33, h) * (1.0 - smoothstep(0.75 * len, len, s)) * smoothstep(0.6, 1.0, s);
      o.w = illFlocAcF.x * amt * strength * piece * cellEnd * have * ridge * min(1.0, illFlocAcF.z / max(1.5 * px, illFlocAcF.z));
    }
    return o;
  }
  // The bands and their forks (a second set of fewer windings at a steeper pitch, by its share: where it crosses the
  // first a band forks or two join): the deeper of the two, the nearer flank.
  vec4 illFlocArcs(vec2 rp) {
    vec4 a = illFlocArcSet(rp, illFlocAcA.y, illFlocAcA.z, 0.0);
    if (illFlocAcH.z <= 0.0 || illFlocAcA.x <= 0.0) return a;
    vec4 b = illFlocArcSet(rp, illFlocAcH.w, illFlocAcI.x, 29.0);
    return vec4(max(a.x, illFlocAcH.z * b.x), max(a.y, min(illFlocAcH.z, 1.0) * b.y), max(a.z, b.z), max(a.w, illFlocAcH.z * b.w));
  }
`;
