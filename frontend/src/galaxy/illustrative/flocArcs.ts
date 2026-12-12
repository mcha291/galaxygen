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
//   - forks: a second set of fewer windings at a steeper pitch, the deeper of the two drawn - where they cross a
//     band forks or two join (the links between neighbours; thin filaments off the flanks were tried and read as
//     bristles: not kept);
//   - the finer dust (the lanes, the mesh) kept near the bands and cleared between them, by a share.
// Everything is 0 with `arcs` 0: the veil is then the S113 one, bit for bit (the Milky Way's is never touched).

import type { IllControl } from "./feature";

export const ARC_CONTROLS: IllControl[] = [
  { key: "sweep", label: "dust bands: depth", min: 0, max: 6, step: 0.05, default: 0, perTemplate: { ngc_4414: 0.85 }, about: "The dust drawn as a few broad ragged bands along the spiral, each one body with dark knots inside: the depth of a band's knots, in full threads (0 off). S114. Illustrative." },
  { key: "sweepCount", label: "dust bands: a turn", min: 2, max: 16, step: 1, default: 11, about: "How many windings of bands a turn of the disc crosses. S114. Illustrative." },
  { key: "sweepPitch", label: "dust bands: pitch", min: 3, max: 45, step: 0.5, unit: "°", default: 15, about: "The bands' pitch angle far out, degrees (the inner windings are more open by the softening below). S114. Illustrative." },
  { key: "sweepSoft", label: "dust bands: inner softening", min: 0, max: 8, step: 0.1, unit: "kpc", default: 1.5, about: "The windings' spacing grows as the radius plus this (0 a log spiral: crowded inner grooves): more even spacing, a more open inner spiral. S114. Illustrative." },
  { key: "sweepWidth", label: "dust bands: width", min: 0.05, max: 0.9, step: 0.01, default: 0.45, about: "A band's full width as a share of the spacing between windings. S114. Illustrative." },
  { key: "sweepSpread", label: "dust bands: width spread", min: 0, max: 1, step: 0.01, default: 0.6, about: "How far a band's width varies along it and from band to band. S114. Illustrative." },
  { key: "sweepWander", label: "dust bands: wander", min: 0, max: 1.5, step: 0.01, default: 1.15, about: "How far a band wanders across the spiral, as a share of the spacing. S114. Illustrative." },
  { key: "sweepWanderSize", label: "dust bands: wander size", min: 300, max: 8000, step: 10, unit: "pc", default: 1300, about: "The size of the noise that makes the bands wander. S114. Illustrative." },
  { key: "sweepRun", label: "dust bands: pieces a turn", min: 1, max: 16, step: 0.5, default: 4.5, about: "How many pieces a turn of one winding is cut into: fewer, longer bands. S114. Illustrative." },
  { key: "sweepGaps", label: "dust bands: gaps", min: 0, max: 1, step: 0.01, default: 0.42, about: "The level of the pieces' noise under which a band is broken: higher, shorter bands and wider gaps. S114. Illustrative." },
  { key: "sweepVary", label: "dust bands: strength spread", min: 0, max: 1, step: 0.01, default: 0.5, about: "How far the pieces differ in depth (0 all alike). S114. Illustrative." },
  { key: "sweepRag", label: "dust bands: ragged edge", min: 0, max: 3, step: 0.01, default: 1.1, perTemplate: { ngc_4414: 0.5 }, about: "How far a band's edge is pushed in and out, in half-widths: bays, lobes and islets (0 a smooth stripe). S114. Illustrative." },
  { key: "sweepRagSize", label: "dust bands: ragged size", min: 30, max: 2000, step: 10, unit: "pc", default: 320, about: "The largest bays' size; finer ones at a half and a quarter ride on them where the view resolves them. S114. Illustrative." },
  { key: "sweepFeather", label: "dust bands: feathered edge", min: 0, max: 1, step: 0.01, default: 0.5, perTemplate: { ngc_4414: 0 }, about: "The share of the ragged edge drawn as feathers - long narrow tongues leaving the band at the angle below, all trailing one way - in place of round bays. S114. Illustrative." },
  { key: "sweepFeatherAngle", label: "dust bands: feather angle", min: -60, max: 60, step: 1, unit: "°", default: 24, about: "The feathers' angle to their band, degrees (its sign: which way they trail). S114. Illustrative." },
  { key: "sweepFeatherWidth", label: "dust bands: feather width", min: 20, max: 600, step: 5, unit: "pc", default: 110, about: "A feather's width (a coarser set at twice it rides under them); a fibre's inside the band. S114. Illustrative." },
  { key: "sweepFeatherRun", label: "dust bands: feather length", min: 1, max: 12, step: 0.1, unit: "×", default: 4.5, about: "How many times longer than wide a feather is. S114. Illustrative." },
  { key: "sweepFibre", label: "dust bands: fibres", min: 0, max: 2, step: 0.01, default: 0.4, perTemplate: { ngc_4414: 0 }, about: "How far a band's inside is drawn out into darker and paler fibres along the feathers' heading. S114. Illustrative." },
  { key: "sweepEdge", label: "dust bands: soft edge", min: 0.02, max: 1.5, step: 0.01, default: 0.7, about: "The softness of a band's edge, in half-widths (never crisper than the view's own limit). S114. Illustrative." },
  { key: "sweepBody", label: "dust bands: body", min: 0, max: 1, step: 0.01, default: 0.28, perTemplate: { ngc_4414: 0.3 }, about: "The share of the depth a band's even brown body carries under its knots. S114. Illustrative." },
  { key: "sweepKnotSize", label: "dust bands: knot size", min: 30, max: 1500, step: 10, unit: "pc", default: 160, about: "The largest knots' size; finer ones ride on them where the view resolves them. S114. Illustrative." },
  { key: "sweepKnots", label: "dust bands: knot contrast", min: 0, max: 5, step: 0.05, default: 2.6, about: "How far the knots stand over the body: 0 an even band, high a few black knots in a pale band. S114. Illustrative." },
  { key: "sweepFrom", label: "dust bands: from", min: 0, max: 10, step: 0.1, unit: "kpc", default: 0.4, about: "No bands inside half this radius, all of them from it. S114. Illustrative." },
  { key: "sweepTo", label: "dust bands: to", min: 1, max: 30, step: 0.1, unit: "kpc", default: 8.5, about: "The bands thin over the last third of this radius to nothing at it. S114. Illustrative." },
  { key: "sweepNear", label: "dust bands: near side", min: 0, max: 1, step: 0.01, default: 0.25, about: "How much deeper the bands are toward the near-side azimuth (floc.nearAz) and shallower opposite. S114. Illustrative." },
  { key: "sweepFork", label: "dust bands: forks", min: 0, max: 1.5, step: 0.01, default: 0.7, about: "A second set of bands at another pitch, as a share of the first's depth: where the two cross a band forks or two join (0 none). S114. Illustrative." },
  { key: "sweepForkPitch", label: "dust bands: fork pitch", min: 0.3, max: 3, step: 0.01, unit: "×", default: 1.8, about: "The forks' pitch as a multiple of the bands'. S114. Illustrative." },
  { key: "sweepForkCount", label: "dust bands: fork count", min: 0.2, max: 2, step: 0.01, unit: "×", default: 0.6, about: "The forks' windings a turn as a multiple of the bands'. S114. Illustrative." },
  { key: "sweepGather", label: "dust bands: finer dust gathered", min: 0, max: 1, step: 0.01, default: 0.6, about: "How far the finer dust (the lanes, the mesh) keeps to the bands' flanks and is cleared from the zones between them. S114. Illustrative." },
  { key: "sweepBreak", label: "dust bands: broken", min: 0, max: 1, step: 0.01, default: 0, perTemplate: { ngc_4414: 0 }, about: "The share of a band's length and breadth opened into lit gaps: ragged holes of the size below cut through the band, the disc's light showing between the pieces (0 none). S117. Illustrative." },
  { key: "sweepBreakSize", label: "dust bands: gap size", min: 50, max: 3000, step: 10, unit: "pc", default: 450, about: "The size of the noise that opens the bands' gaps (a gap is about half of it across). S117. Illustrative." },
  { key: "sweepBreakSoft", label: "dust bands: gap edge", min: 0.02, max: 0.6, step: 0.01, default: 0.1, perTemplate: { ngc_4414: 0.5 }, about: "How soft a gap's edge is (in the gaps' noise): small a cut edge, large the band thinning gradually into the gap. S117. Illustrative." },
  { key: "sweepWhorl", label: "inner whorl: depth", min: 0, max: 3, step: 0.01, default: 0, perTemplate: { ngc_4414: 1.6 }, about: "A third set of bands round the nucleus - more windings, so finer and closer, at their own pitch - as a share of the bands' depth, inside the radius below (0 none). S117. Illustrative." },
  { key: "sweepWhorlCount", label: "inner whorl: windings", min: 4, max: 40, step: 1, default: 22, perTemplate: { ngc_4414: 12 }, about: "How many windings of the inner whorl a turn of the disc crosses (the bands' own count is 'a turn'). S117. Illustrative." },
  { key: "sweepWhorlPitch", label: "inner whorl: pitch", min: 3, max: 45, step: 0.5, unit: "°", default: 12, perTemplate: { ngc_4414: 15 }, about: "The inner whorl's pitch angle, degrees. S117. Illustrative." },
  { key: "sweepWhorlTo", label: "inner whorl: to", min: 0.5, max: 10, step: 0.1, unit: "kpc", default: 3.5, about: "The inner whorl fades over the last 40 % of this radius to nothing at it (and starts from a fifth of it). S117. Illustrative." },
  { key: "sweepWhorlFine", label: "inner whorl: texture size", min: 0.05, max: 1, step: 0.01, unit: "×", default: 1, perTemplate: { ngc_4414: 0.55 }, about: "The inner whorl's ragged edge, knots, feathers, wander and gaps at this share of the bands' sizes (its windings are several times finer: at 1 its edges are smooth stripes at the close stand). S118. Illustrative." },
  { key: "sweepWhorlRun", label: "inner whorl: pieces", min: 0.5, max: 8, step: 0.1, unit: "×", default: 1, perTemplate: { ngc_4414: 3 }, about: "The inner whorl's pieces a turn as a multiple of the bands' (more: its windings broken every fraction of a turn). S118. Illustrative." },
  { key: "sweepWhorlBreak", label: "inner whorl: gaps", min: 0, max: 1, step: 0.01, default: 0, perTemplate: { ngc_4414: 0.3 }, about: "The share of the inner whorl opened into lit gaps (its own; the bands' gaps stay as set). S118. Illustrative." },
  { key: "sweepClouds", label: "dust bands: star clouds kept off", min: 0, max: 1.5, step: 0.01, default: 1, about: "How far the star clouds keep to the zones between the bands (through their own 'off the dust bands' share). S114. Illustrative." },
  // S119 (C): the bands as the web's DENSITY, not as ink - small puffs of light punched through a band's depth.
  { key: "sweepClot", label: "dust bands: puffs through", min: 0, max: 1, step: 0.01, default: 0, perTemplate: { ngc_4414: 0.85 }, about: "How far small round puffs of light open a band's depth (1 a puff's middle clear of the band): the band read as a dense brown web with the disc's puffs in its meshes, not a solid ribbon; 0 an unbroken band. S119. Illustrative." },
  { key: "sweepClotSize", label: "dust bands: puff size", min: 40, max: 600, step: 5, unit: "pc", default: 170, perTemplate: { ngc_4414: 250 }, about: "A puff's spacing, parsecs (a finer set at half and a quarter of it rides on it where the view resolves them). S119. Illustrative." },
  { key: "sweepClotStretch", label: "dust bands: puff stretch", min: 1, max: 3, step: 0.05, unit: "×", default: 1.6, perTemplate: { ngc_4414: 1 }, about: "A puff's length along the spiral over its width. S119. Illustrative." },
  { key: "sweepPuffLight", label: "dust bands: puffs lit", min: 0, max: 2, step: 0.01, default: 0, perTemplate: { ngc_4414: 0.4 }, about: "The same puffs as light over the bands' reach (a multiplier of 1 plus this times the puff's level less a quarter): the disc's ground as small soft puffs, lighter than the dust between them; 0 none. S119. Illustrative." },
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
    illFlocAcF: [v("sweepGather"), v("sweepClouds"), Math.min(1, Math.max(0, v("sweepBreak"))), Math.max(v("sweepBreakSize"), 10) * 1e-3],
    illFlocAcG: [Math.max(v("sweepWhorlRun"), 0.1), v("sweepFeather"), Math.tan(Math.min(60, Math.max(-60, v("sweepFeatherAngle"))) * rad), Math.max(v("sweepFeatherWidth"), 5) * 1e-3],
    illFlocAcH: [Math.max(v("sweepFeatherRun"), 1), v("sweepFibre"), v("sweepFork"), Math.max(2, Math.round(n * Math.max(v("sweepForkCount"), 0.1)))],
    illFlocAcJ: [on ? v("sweepWhorl") : 0, Math.max(2, Math.round(v("sweepWhorlCount"))), Math.tan(Math.min(45, Math.max(3, v("sweepWhorlPitch"))) * rad), Math.max(v("sweepWhorlTo"), 0.1)],
    illFlocAcI: [Math.tan(Math.min(60, Math.max(3, v("sweepPitch") * Math.max(v("sweepForkPitch"), 0.1))) * rad), Math.max(v("sweepBreakSoft"), 0.02), Math.max(v("sweepWhorlFine"), 0.02), Math.min(1, Math.max(0, v("sweepWhorlBreak")))],
    illFlocAcK: [Math.min(1, Math.max(0, v("sweepClot"))), Math.max(v("sweepClotSize"), 10) * 1e-3, Math.max(v("sweepClotStretch"), 1), v("sweepPuffLight")],
  };
}

// S117 (C): a JavaScript twin of the bands' PLACE (illFlocArcSet's windings, wander, pieces and widths - not their
// ragged edge, gaps or knots), so what is placed in JavaScript (the sharp sparks) can keep off the dust bands. The
// noises are the GLSL's own (floc.ts illFlocHash, flocShine.ts illFlocGrad / illFlocGN, illFlocArcN1); the GLSL runs
// in float32, this in float64: a place within a hair of a lattice line may differ, which a band's margin covers.
const fract = (x: number) => x - Math.floor(x);
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
/** floc.ts illFlocHash. */
export function arcHash(px: number, py: number): number {
  let x = fract(px * 0.1031);
  let y = fract(py * 0.1031);
  let z = fract(px * 0.1031);
  const d = x * (y + 33.33) + y * (z + 33.33) + z * (x + 33.33);
  x += d;
  y += d;
  z += d;
  return fract((x + y) * z);
}
const grad = (cx: number, cy: number, fx: number, fy: number) => {
  const a = 6.2831853 * arcHash(cx, cy);
  return Math.cos(a) * fx + Math.sin(a) * fy;
};
/** flocShine.ts illFlocGN: gradient noise, about [-1, 1]. */
export function arcGN(px: number, py: number): number {
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const fx = px - ix;
  const fy = py - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = grad(ix, iy, fx, fy);
  const b = grad(ix + 1, iy, fx - 1, fy);
  const c = grad(ix, iy + 1, fx, fy - 1);
  const d = grad(ix + 1, iy + 1, fx - 1, fy - 1);
  const ab = a + (b - a) * ux;
  const cd = c + (d - c) * ux;
  return 1.41 * (ab + (cd - ab) * uy);
}
const n1 = (t: number, row: number) => {
  const i = Math.floor(t);
  let f = t - i;
  f = f * f * (3 - 2 * f);
  const a = arcHash(i, row);
  return a + (arcHash(i + 1, row) - a) * f;
};

/**
 * One set of windings at (r, phi) (kpc, radians in [0, 2 pi)): how far inside a band it stands, as illFlocArcSet's
 * `s` (|offset| over the half-width; 0 on a band's middle) and the piece's presence there (0 a gap between pieces).
 * u: arcUniforms' values; sk, sw: floc's seed offsets (illFlocScC z, w); outer: the plane style's ring (illFlocRingA w).
 */
export function arcSetAt(u: Record<string, number[]>, sk0: number, sw: number, outer: number, r0: number, phi: number, n: number, tp: number, k: number, nearAz?: number): { s: number; piece: number; amt: number } {
  const none = { s: 1e9, piece: 0, amt: 0 };
  const [A, B, D, E] = [u.illFlocAcA, u.illFlocAcB, u.illFlocAcD, u.illFlocAcE];
  if (A[0] <= 0 || r0 >= outer) return none;
  const r = Math.max(r0, 0.05);
  let amt = smooth(0.5 * E[0], E[0], r) * (1 - smooth(0.67 * E[1], E[1], r));
  if (amt <= 0) return none;
  // S118 (D): the near side's bias (illFlocRingB w, radians), as the GLSL has it; left out when not given.
  if (nearAz !== undefined) amt *= Math.max(1 + D[2] * Math.cos(phi - nearAz), 0);
  const sk = sk0 + k;
  const x = r * Math.cos(phi) + sk;
  const y = r * Math.sin(phi) + 0.61 * sk;
  let v = (n * (Math.log(r + D[1]) / tp - phi + sw + 0.37 * k)) / 6.2831853;
  const wx = x / B[1];
  const wy = y / B[1];
  v += B[0] * (0.65 * arcGN(wx + 71.3, wy + 4.9) + 0.35 * arcGN(2.3 * wx + 8.7, 2.3 * wy + 55.1));
  const j = Math.floor(v);
  const f = v - j - 0.5;
  const turn = Math.floor(j / n);
  const jm = j - n * turn;
  const row = jm + 0.37 * sk;
  const t = ((phi + 6.2831853 * turn) * B[2]) / 6.2831853 + 61 * arcHash(row, 3.3);
  const pn = 0.75 * n1(t, row + 11) + 0.25 * n1(2.7 * t, row + 23);
  const gl = B[3];
  const piece = smooth(gl - 0.06, gl + 0.06, pn);
  let hw = A[3] * (0.45 + 0.55 * smooth(gl, gl + 0.22, pn)) * (1 + E[2] * (1.6 * n1(0.6 * t + 9.1, row + 37) - 0.8));
  hw = Math.max(hw, 0.02);
  return { s: Math.abs(f) / hw, piece, amt };
}

/**
 * The bands' level at face-on (x, y) kpc, in [0, 1]: 1 on a band's body out to `margin` half-widths, 0 from 0.7 more
 * (the ragged edge reaches about 2, a margin the gaps' noise does not cover); the bands and their forks (by the forks' share), as illFlocArcs draws them.
 */
export function arcLevelAt(u: Record<string, number[]>, sk: number, sw: number, outer: number, x: number, y: number, margin = 1.1, nearAz?: number): number {
  const r = Math.hypot(x, y);
  let phi = Math.atan2(y, x);
  if (phi < 0) phi += 2 * Math.PI;
  const one = (q: { s: number; piece: number; amt: number }) => q.piece * Math.min(1, q.amt) * (1 - smooth(margin, margin + 0.7, q.s));
  let level = one(arcSetAt(u, sk, sw, outer, r, phi, u.illFlocAcA[1], u.illFlocAcA[2], 0, nearAz));
  const fork = u.illFlocAcH[2];
  if (fork > 0) level = Math.max(level, Math.min(fork, 1) * one(arcSetAt(u, sk, sw, outer, r, phi, u.illFlocAcH[3], u.illFlocAcI[0], 29, nearAz)));
  return level;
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
  // E: x from (kpc), y to (kpc), z the widths' spread, w the pieces' strength spread; F: x how far the finer dust
  // gathers on the bands, y how far the star clouds keep off them, z the share broken into gaps, w the gaps' noise size (kpc); G: y the feathers' share of the ragged edge, z tan(their angle to the band), w a feather's width (kpc); H: x a
  // feather's length over its width, y the fibres inside a band, z the forks' share (0 none), w their windings a turn;
  // I: x tan(the forks pitch), y the gaps edge (in their noise), z the inner whorl texture size over the bands, w its
  // gaps share; G: x its pieces a turn over the bands (S118).
  uniform vec4 illFlocAcA;
  uniform vec4 illFlocAcB;
  uniform vec4 illFlocAcC;
  uniform vec4 illFlocAcD;
  uniform vec4 illFlocAcE;
  uniform vec4 illFlocAcF;
  uniform vec4 illFlocAcG;
  uniform vec4 illFlocAcH;
  uniform vec4 illFlocAcI;
  // S117 (C): J - the inner whorl: x its depth as a share of the bands' (0 none), y its windings a turn, z tan(its
  // pitch), w its outer radius (kpc).
  uniform vec4 illFlocAcJ;
  // S119 (C): K - the puffs through the bands: x how far a puff's middle is cleared (0 none), y their spacing (kpc),
  // z their stretch along the band.
  uniform vec4 illFlocAcK;
  // The puffs' level at xy (face-on, kpc; t the spiral's unit tangent there, a puff drawn out along it by K.z): the
  // largest of three sizes of round soft blobs about jittered points (spacing c, c / 2, c / 4), each size only where
  // the view resolves it (px kpc a pixel), each blob its own radius. 0 between puffs, near 1 in a puff's middle.
  float illFlocArcPuffs(vec2 xy, vec2 t, float px) {
    float isl = 0.0;
    float c = illFlocAcK.y;
    float a = 1.0;
    for (int l = 0; l < 3; l++) {
      float vis = smoothstep(1.5, 3.0, c / px);
      if (vis > 0.0) {
        vec2 p = xy / c + vec2(5.3 * float(l), 11.7);
        vec2 b = floor(p);
        float best = 0.0;
        for (int i = -1; i <= 1; i++) {
          for (int j = -1; j <= 1; j++) {
            vec2 cc = b + vec2(float(i), float(j));
            float h = illFlocHash(cc + vec2(3.1, 7.9));
            vec2 dv = cc + vec2(illFlocHash(cc), illFlocHash(cc + vec2(17.3, 1.1))) - p;
            vec2 d = vec2(dot(dv, t) / illFlocAcK.z, dv.y * t.x - dv.x * t.y);
            float rr = 0.32 + 0.25 * h;
            best = max(best, exp(-dot(d, d) / (rr * rr)));
          }
        }
        isl = max(isl, a * vis * best);
      }
      c *= 0.5;
      a *= 0.8;
    }
    return isl;
  }
  // The puffs at rp in the disc's own frame: the same blobs open the bands and light the ground (S119).
  float illFlocArcPuffsAt(vec2 rp, float px) {
    float r = max(rp.x, 0.05);
    float tp = illFlocAcA.z;
    vec2 t = vec2(tp * cos(rp.y) - sin(rp.y), tp * sin(rp.y) + cos(rp.y)) / sqrt(1.0 + tp * tp);
    float sk = illFlocScC.z;
    return illFlocArcPuffs(r * vec2(cos(rp.y), sin(rp.y)) + vec2(0.29 * sk, 0.83 * sk), t, px);
  }
  // Value noise along a line, in [0, 1] (row: which line).
  float illFlocArcN1(float t, float row) {
    float i = floor(t);
    float f = t - i;
    f = f * f * (3.0 - 2.0 * f);
    return mix(illFlocHash(vec2(i, row)), illFlocHash(vec2(i + 1.0, row)), f);
  }
  // The bands at rp: x their depth in threads (before the feature's depth and ink), y a band's level in [0, 1] (its
  // body, for the star clouds), z how near a band's flank rp is (1 on a band and beside it, 0 mid-way between two
  // windings: where the finer dust is kept), w nothing.
  // puffs: the puffs' level at rp (illFlocArcPuffsAt, evaluated once per sample by the caller; S119 review).
  vec4 illFlocArcSet(vec2 rp, float n, float tp, float k, float to, float puffs) {
    if (illFlocAcA.x <= 0.0 || rp.x >= illFlocRingA.w) return vec4(0.0, 0.0, 1.0, 0.0);
    float r = max(rp.x, 0.05);
    // to > 0: the inner whorl's own reach (from a fifth of it, gone at it) in place of the bands' from and to.
    float amt = to > 0.0 ? smoothstep(0.1 * to, 0.2 * to, r) * (1.0 - smoothstep(0.6 * to, to, r)) : smoothstep(0.5 * illFlocAcE.x, illFlocAcE.x, r) * (1.0 - smoothstep(0.67 * illFlocAcE.y, illFlocAcE.y, r));
    if (amt <= 0.0) return vec4(0.0, 0.0, 1.0, 0.0);
    amt *= max(1.0 + illFlocAcD.z * cos(rp.y - illFlocRingB.w), 0.0);
    float sk = illFlocScC.z + k;
    vec2 xy = r * vec2(cos(rp.y), sin(rp.y)) + vec2(sk, 0.61 * sk);
    float px = illFlocPx(rp) * illFlocBwA.w;
    // The spacing between windings here, kpc (along the radius).
    float sp = 6.2831853 * tp * (r + illFlocAcD.y) / n;
    float v = n * (log(r + illFlocAcD.y) / tp - rp.y + illFlocScC.w + 0.37 * k) / 6.2831853;
    float v0 = v;
    // S118 (D): the inner whorl's texture at its own scale - its noises' sizes times I.z, its pieces a turn times
    // G.x, its own share of gaps (I.w) - so at the close stand its fine windings are ragged and knotted as the broad
    // bands are at theirs (at the bands' sizes they were smooth stripes). The bands and forks: 1, 1 and F.z.
    float fine = to > 0.0 ? illFlocAcI.z : 1.0;
    float runs = to > 0.0 ? illFlocAcB.z * illFlocAcG.x : illFlocAcB.z;
    float brk = to > 0.0 ? illFlocAcI.w : illFlocAcF.z;
    vec2 wq = xy / (illFlocAcB.y * fine);
    v += illFlocAcB.x * (0.65 * illFlocGN(wq + vec2(71.3, 4.9)) + 0.35 * illFlocGN(2.3 * wq + vec2(8.7, 55.1)));
    float j = floor(v);
    float f = v - j - 0.5;
    // The winding's own number round the turn (the azimuth's wrap joins) and its unwrapped azimuth, in pieces.
    float turn = floor(j / n);
    float jm = j - n * turn;
    float row = jm + 0.37 * sk;
    float t = (rp.y + 6.2831853 * turn) * runs / 6.2831853 + 61.0 * illFlocHash(vec2(row, 3.3));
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
    if (piece <= 0.0 || s > reach) return vec4(0.0, 0.0, near, 0.0);
    float strength = 1.0 - illFlocAcE.w + illFlocAcE.w * smoothstep(gl, min(gl + 0.4, 1.0), pn);
    // The winding's cell ends half-way to its neighbour: nothing of a band crosses it.
    float cellEnd = 1.0 - smoothstep(0.4, 0.5, abs(f));
    vec4 o = vec4(0.0, 0.0, near, 0.0);
    // The length along the winding, kpc: the unwandered spiral's radius plus the softening at this azimuth on the
    // winding's own turn, over tan(pitch) - a function of the azimuth and the winding alone, so a line of one
    // length-along is a radial line and the wander's noise has no lever on it (taken from the wandered place it had
    // one of tens of kpc: the feathers' noise crushed into ripples along the wander's contours).
    float along = (r + illFlocAcD.y) * exp(-(v0 - j - 0.5) * 6.2831853 * tp / n) / tp;
    if (s < reach) {
      // The feathers' field: gradient noise drawn out along a heading at an angle to the band (two sizes, each shown
      // only where the view resolves its width), about rms 0.4: it frays the edge into tongues trailing one way and
      // draws the inside out into fibres.
      float fe = 0.0;
      if (illFlocAcG.y > 0.0 || illFlocAcH.y > 0.0) {
        // Across: the unwandered spiral's own coordinate (the wander strains the band's: its noise crushed).
        float across = (v0 - j - 0.5) * sp;
        vec2 fc = vec2(along + illFlocAcG.z * across, across - illFlocAcG.z * along) / sqrt(1.0 + illFlocAcG.z * illFlocAcG.z);
        vec2 fs = fine * vec2(illFlocAcG.w * illFlocAcH.x, illFlocAcG.w);
        float v1 = smoothstep(1.0, 3.0, fine * illFlocAcG.w / px);
        float v2 = smoothstep(1.0, 3.0, 2.0 * fine * illFlocAcG.w / px);
        float fw2 = 0.0;
        if (v1 > 0.0) { fe += v1 * illFlocGN(fc / fs + vec2(7.3 * row, 3.1)); fw2 += v1 * v1; }
        if (v2 > 0.0) { fe += v2 * illFlocGN(fc / (2.0 * fs) + vec2(19.9, 5.7 * row)); fw2 += v2 * v2; }
        if (fw2 > 0.0) fe *= 1.15 / sqrt(fw2 + 0.3);
      }
      // The edge: view-limited octaves of gradient noise, brought to one strength whatever the view resolves.
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      float rg = 0.0;
      float w2 = 0.0;
      float lam = illFlocAcC.y * fine;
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
      // S117 (C): the gaps - ragged holes through the band where a noise of the gaps' size (its edge roughened by the
      // ragged edge's own noise) is over a level set by the share: the band broken into pieces with lit disc between.
      if (brk > 0.0 && body > 0.0) {
        vec2 bq = xy / (illFlocAcF.w * fine);
        float bn = 0.65 * illFlocGN(bq + vec2(23.1, 61.7)) + 0.35 * illFlocGN(2.3 * rot * bq + vec2(5.9, 17.3)) + 0.06 * rg;
        float t0 = 0.37 - 0.7 * brk - 0.5 * illFlocAcI.y;
        body *= 1.0 - smoothstep(t0, t0 + illFlocAcI.y, bn);
      }
      if (body > 0.0) {
        // The inside: the even body, and the knots (a lognormal of the clumps' field, its mean kept, rounded off at
        // four times the mean), deeper toward the band's middle.
        float kn = 1.0;
        if (illFlocAcC.z > 0.0) {
          float cl = illFlocClumps(xy, illFlocAcC.w * fine, 0.7, px, 57.0 + sk);
          float ex = exp(illFlocAcC.z * cl - 0.061 * illFlocAcC.z * illFlocAcC.z);
          kn = 4.0 * (1.0 - exp(-ex / 4.0)) * (1.15 - 0.3 * min(se * se, 1.0));
        }
        if (illFlocAcH.y > 0.0) kn *= max(1.0 + 1.6 * illFlocAcH.y * fe, 0.15);
        o.x = illFlocAcA.x * amt * strength * body * mix(kn, 1.0, illFlocAcD.x);
        // S119 (C): the puffs of light through the band (its depth only: its level, for the star clouds, is whole).
        if (illFlocAcK.x > 0.0) o.x *= 1.0 - illFlocAcK.x * puffs;
        o.y = body * strength * min(amt, 1.0);
      }
    }
    return o;
  }
  // The bands and their forks (a second set of fewer windings at a steeper pitch, by its share: where it crosses the
  // first a band forks or two join): the deeper of the two, the nearer flank.
  vec4 illFlocArcs(vec2 rp, float puffs) {
    vec4 a = illFlocArcSet(rp, illFlocAcA.y, illFlocAcA.z, 0.0, 0.0, puffs);
    if (illFlocAcA.x <= 0.0) return a;
    if (illFlocAcH.z > 0.0) {
      vec4 b = illFlocArcSet(rp, illFlocAcH.w, illFlocAcI.x, 29.0, 0.0, puffs);
      a = vec4(max(a.x, illFlocAcH.z * b.x), max(a.y, min(illFlocAcH.z, 1.0) * b.y), max(a.z, b.z), max(a.w, illFlocAcH.z * b.w));
    }
    // S117 (C): the inner whorl, the deeper of it and the bands (its level not given to the star clouds).
    if (illFlocAcJ.x > 0.0 && rp.x < illFlocAcJ.w) {
      vec4 w = illFlocArcSet(rp, illFlocAcJ.y, illFlocAcJ.z, 53.0, illFlocAcJ.w, puffs);
      a.x = max(a.x, illFlocAcJ.x * w.x);
    }
    return a;
  }
`;
