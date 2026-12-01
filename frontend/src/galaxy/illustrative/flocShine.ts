// The flocculent network's light, carved (S112, lane C, BUILD_VIII section 6 item 2): a part of floc.ts (the same
// feature, its controls and GLSL kept here for size). ILLUSTRATIVE, display-only structure of the viewer's own.
//
// What S112's switch-off captures showed: with the light's grain, the star-cloud field, the cloud points, the lumps
// and the puffs all off, NGC 4414's frame is already a smooth luminous disc carved by its drawn dust - the
// photograph's kind of picture - and every one of those terms is a sprinkle that washes the dust out and reads as salt.
// So the light is drawn here as two SMOOTH fields and nothing finer than the screen can show:
//   billow   a soft texture of the light itself, a few octaves of gradient noise with dark creases between rounded
//            swells (a cumulus's surface, not a grain);
//   shine    the star clouds: short bright strokes along the spiral (a gradient noise on the log spiral's lattice, so
//            they run along the arms and the azimuth's wrap joins), soft-edged, their outline cut into lobes and
//            their inside into swells by the same creased noise, cream inside and blue-white outward, held off the
//            dust bands and CUT by the drawn dust (the dust's own transmission to a power): the dust defines their
//            edges, as the photograph's does.
// THE VIEW'S LIMIT: every octave is faded out as its wavelength comes down to a few pixels (illFlocPx: the plane's
// size under one pixel, from the eye's distance, the sight line's slant and illFlocView - the lens and the canvas,
// written by CloudsLayer each frame). So the full frame carries no detail it cannot show (no glitter), and the close
// stand shows the finer octaves the full frame leaves out. The march's fragment has no screen derivatives the layer
// may use (its GLSL is in vertex shaders too), hence the uniform.

import type { IllControl } from "./feature";

/**
 * The view as the layer's GLSL reads it (uniform illFlocView): x the tangent of one pixel's angle (2 tan(fov / 2) over
 * the canvas's height in pixels; 0 until a layer has written it: then FALLBACK_PX kpc is taken as a pixel). ONE array
 * for the page, handed out by floc's uniforms and written in place by CloudsLayer's frame hook (which moves the
 * runtime's version, so the march is drawn again): the look has one Galaxy canvas at a time.
 */
export const FLOC_VIEW: number[] = [0, 0, 0, 0];

/** The plane's size under a pixel taken where the view is not known, kpc (about NGC 4414's own stand at 1024 px). */
const FALLBACK_PX = 0.025;

export const SHINE_CONTROLS: IllControl[] = [
  { key: "billow", label: "light: soft swells", min: 0, max: 1.5, step: 0.01, default: 0, perTemplate: { ngc_4414: 0.3 }, about: "The light's own soft texture: rounded swells with darker creases between, never finer than a few pixels (0 off). Illustrative." },
  { key: "billowSize", label: "light: swell size", min: 30, max: 2000, step: 10, unit: "pc", default: 300, perTemplate: { ngc_4414: 300 }, about: "The largest swells' size; four finer octaves ride on them, each shown only where the view resolves it. Illustrative." },
  { key: "billowCrease", label: "light: creases", min: 0, max: 1, step: 0.01, default: 0.6, perTemplate: { ngc_4414: 0.6 }, about: "How far the swells are rounded heaps with dark creases (1) rather than a plain mottle (0). Illustrative." },
  { key: "shine", label: "star clouds: gain", min: 0, max: 8, step: 0.05, default: 0, perTemplate: { ngc_4414: 3.6 }, about: "The star clouds' brightening of the light under them: soft bright strokes along the spiral, cut by the drawn dust (0 off). Illustrative." },
  { key: "shineSize", label: "star clouds: width", min: 100, max: 3000, step: 10, unit: "pc", default: 600, perTemplate: { ngc_4414: 700 }, about: "A star cloud's width across the spiral (it varies about two-fold with radius). Illustrative." },
  { key: "shineRun", label: "star clouds: run", min: 1, max: 8, step: 0.1, unit: "×", default: 3, perTemplate: { ngc_4414: 2.2 }, about: "How many times longer along the spiral than across a star cloud is. Illustrative." },
  { key: "shineCover", label: "star clouds: cover", min: 0, max: 1, step: 0.01, default: 0.4, perTemplate: { ngc_4414: 0.36 }, about: "The share of the disc under a star cloud. Illustrative." },
  { key: "shineSoft", label: "star clouds: soft edge", min: 0.02, max: 1, step: 0.01, default: 0.35, perTemplate: { ngc_4414: 0.45 }, about: "The softness of a cloud's own edge (the crisp edges are the dust's). Illustrative." },
  { key: "shineLobes", label: "star clouds: lobes", min: 0, max: 2, step: 0.01, default: 0.8, perTemplate: { ngc_4414: 0.9 }, about: "How far a cloud's outline is cut into rounded lobes. Illustrative." },
  { key: "shineTex", label: "star clouds: swells inside", min: 0, max: 1.5, step: 0.01, default: 0.6, perTemplate: { ngc_4414: 0.6 }, about: "How far a cloud's inside is broken into swells with creases. Illustrative." },
  { key: "shineBlue", label: "star clouds: blue outward", min: 0, max: 1.5, step: 0.01, default: 1, perTemplate: { ngc_4414: 1.3 }, about: "The clouds cream-white inside the disc and blue-white outward by this share. Illustrative." },
  { key: "shineFrom", label: "star clouds: from", min: 0, max: 10, step: 0.1, unit: "kpc", default: 2, perTemplate: { ngc_4414: 1.5 }, about: "No star clouds inside half this radius, all of them from it. Illustrative." },
  { key: "shineTo", label: "star clouds: to", min: 1, max: 30, step: 0.1, unit: "kpc", default: 30, perTemplate: { ngc_4414: 8.5 }, about: "The clouds fade from 0.6 of this radius to it (to their outer share): the disc ends in a haze, not in wisps. Illustrative." },
  { key: "shineOuter", label: "star clouds: outer share", min: 0, max: 1, step: 0.01, default: 0.15, perTemplate: { ngc_4414: 0.6 }, about: "The share of the clouds' gain kept beyond their outer radius (a few faint clumps in the haze). Illustrative." },
  { key: "shineBands", label: "star clouds: off the dust bands", min: 0, max: 1.5, step: 0.01, default: 0.6, perTemplate: { ngc_4414: 0.6 }, about: "How far the clouds keep to the clear zones between the broad dust bands. Illustrative." },
  { key: "shineDust", label: "star clouds: cut by dust", min: 0, max: 3, step: 0.05, default: 1, perTemplate: { ngc_4414: 1 }, about: "How far the drawn dust cuts a cloud's brightening (the dust's own transmission to this power): the dust carves the clouds' edges. Illustrative." },
  { key: "shineWarp", label: "star clouds: wander", min: 0, max: 2, step: 0.01, default: 0.6, perTemplate: { ngc_4414: 0.6 }, about: "How far the strokes wander off the spiral. Illustrative." },
  { key: "shineRich", label: "star clouds: rich sector", min: 0, max: 1, step: 0.01, default: 0, perTemplate: { ngc_4414: 0.5 }, about: "More clouds toward the clouds' rich azimuth (the cloud points' own, floc.cloudAz), fewer opposite. Illustrative." },
  { key: "murk", label: "dust clouds: depth", min: 0, max: 6, step: 0.05, default: 0, perTemplate: { ngc_4414: 0.15 }, about: "The dust drawn as dark clouds: soft-edged clumps with lobed outlines along the spiral, gathered on the dust bands, in the dust's own ink (0 off). Illustrative." },
  { key: "murkSize", label: "dust clouds: width", min: 60, max: 3000, step: 10, unit: "pc", default: 350, perTemplate: { ngc_4414: 250 }, about: "A dust cloud's width across the spiral (it varies about two-fold with radius). Illustrative." },
  { key: "murkRun", label: "dust clouds: run", min: 1, max: 8, step: 0.1, unit: "×", default: 2.5, perTemplate: { ngc_4414: 1.5 }, about: "How many times longer along the spiral than across a dust cloud is. Illustrative." },
  { key: "murkCover", label: "dust clouds: cover", min: 0, max: 1, step: 0.01, default: 0.3, perTemplate: { ngc_4414: 0.35 }, about: "The share of the disc under a dust cloud, before the bands gather them. Illustrative." },
  { key: "murkSoft", label: "dust clouds: soft edge", min: 0.02, max: 1, step: 0.01, default: 0.25, perTemplate: { ngc_4414: 0.6 }, about: "The softness of a dust cloud's edge. Illustrative." },
  { key: "murkLobes", label: "dust clouds: lobes", min: 0, max: 2, step: 0.01, default: 1, perTemplate: { ngc_4414: 0.6 }, about: "How far a dust cloud's outline is cut into lobes and its inside into knots. Illustrative." },
  { key: "murkBands", label: "dust clouds: on the bands", min: 0, max: 2, step: 0.01, default: 1, perTemplate: { ngc_4414: 1 }, about: "How far the dust clouds gather on the broad dust bands and leave the zones between clear. Illustrative." },
  { key: "viewLimit", label: "light: finest detail", min: 0.5, max: 8, step: 0.1, unit: "px", default: 2, perTemplate: { ngc_4414: 2 }, about: "The swells and the clouds carry no detail finer than this many pixels: the full frame has no glitter, a close stand shows finer swells. Illustrative." },
];

/** The uniforms of the GLSL below, from the feature's values (v) - the bands' pitch is the clouds' (radians). */
export function shineUniforms(v: (k: string) => number, on: boolean, pitch: number): Record<string, number[]> {
  const size = Math.max(v("shineSize"), 20) * 1e-3;
  const run = Math.max(v("shineRun"), 0.2);
  // The spiral lattice at the reference radius (0.5 kpc), doubled with each doubling of the radius: arms and cells a turn.
  const mref = Math.max(1, Math.round((1.414 * 2 * Math.PI * Math.sin(pitch) * 0.5) / size));
  const cref = Math.max(1, Math.round((1.414 * 2 * Math.PI * 0.5) / (Math.cos(pitch) * size * run)));
  const msize = Math.max(v("murkSize"), 20) * 1e-3;
  const mm = Math.max(1, Math.round((1.414 * 2 * Math.PI * Math.sin(pitch) * 0.5) / msize));
  const mc = Math.max(1, Math.round((1.414 * 2 * Math.PI * 0.5) / (Math.cos(pitch) * msize * Math.max(v("murkRun"), 0.2))));
  return {
    illFlocView: FLOC_VIEW,
    illFlocShA: [on ? v("shine") : 0, v("shineCover"), Math.max(v("shineSoft"), 0.01), v("shineLobes")],
    illFlocShB: [mref, cref, Math.tan(pitch), v("shineWarp")],
    illFlocShC: [v("shineTex"), v("shineBlue"), v("shineFrom"), v("shineBands")],
    illFlocShD: [v("shineDust"), v("shineRich"), (v("cloudAz") * Math.PI) / 180, size],
    illFlocShE: [Math.max(v("shineTo"), 0.1), v("shineOuter"), 0, 0],
    illFlocMkA: [on ? v("murk") : 0, v("murkCover"), Math.max(v("murkSoft"), 0.01), v("murkLobes")],
    illFlocMkB: [mm, mc, msize, v("murkBands")],
    illFlocBwA: [on ? v("billow") : 0, Math.max(v("billowSize"), 5) * 1e-3, v("billowCrease"), Math.max(v("viewLimit"), 0.1)],
  };
}

/**
 * The GLSL (global scope; after floc.ts's illFlocHash, illFlocScC and illFlocRingA, before illFlocVeil): the view's
 * pixel, the gradient noises and illFlocShine, the light's multiplier at rp.
 */
export const SHINE_GLSL = /* glsl */ `
  // S112 (C): the view - x the tangent of one pixel's angle (0: not known).
  uniform vec4 illFlocView;
  // The star clouds - A: x the gain (0 off), y the cover, z the edge's softness, w the lobes; B: x arms and y cells a
  // turn of the spiral lattice at 0.5 kpc, z tan(pitch), w the wander; C: x the swells inside, y the blue outward, z
  // from (kpc), w how far they keep off the dust bands; D: x the dust's cut (a power of its transmission), y the rich
  // sector's share, z its azimuth (rad), w a cloud's width (kpc).
  uniform vec4 illFlocShA;
  uniform vec4 illFlocShB;
  uniform vec4 illFlocShC;
  uniform vec4 illFlocShD;
  // E: x the clouds' outer radius (kpc; they fade from 0.6 of it), y the share of the gain kept beyond it.
  uniform vec4 illFlocShE;
  // The dust's clouds - A: x the depth (threads; 0 off), y the cover, z the edge's softness, w the lobes; B: x arms
  // and y cells a turn of their lattice at 0.5 kpc, z a cloud's width (kpc), w how far they gather on the bands.
  uniform vec4 illFlocMkA;
  uniform vec4 illFlocMkB;
  // The light's swells - x the amount (0 off), y the largest size (kpc), z the creases, w the finest detail (px).
  uniform vec4 illFlocBwA;
  // The plane's size (kpc) under one pixel at the midplane point rp: the eye's distance times the pixel's angle, over
  // the root of the sight line's slant (the footprint's two axes' mean).
  float illFlocPx(vec2 rp) {
    if (illFlocView.x <= 0.0) return ${FALLBACK_PX.toFixed(3)};
    vec3 d = vec3(rp.x * cos(rp.y), 0.0, -rp.x * sin(rp.y)) - cameraPosition;
    float l = length(d);
    return illFlocView.x * l / sqrt(max(abs(d.y) / max(l, 1e-6), 0.2));
  }
  // Gradient noise over the plane, about [-1, 1] (rms about 0.35), its lattice at the integers.
  float illFlocGrad(vec2 c, vec2 f) {
    float a = 6.2831853 * illFlocHash(c);
    return cos(a) * f.x + sin(a) * f.y;
  }
  float illFlocGN(vec2 p) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = illFlocGrad(i, f);
    float b = illFlocGrad(i + vec2(1.0, 0.0), f - vec2(1.0, 0.0));
    float c = illFlocGrad(i + vec2(0.0, 1.0), f - vec2(0.0, 1.0));
    float d = illFlocGrad(i + vec2(1.0, 1.0), f - vec2(1.0, 1.0));
    return 1.41 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  // The same on the log spiral's lattice (X along the azimuth, Y across the arms; m arms and cells a turn): the
  // lattice point (X + cells, Y - m) is (X, Y), so the azimuth's wrap joins.
  float illFlocSpiralGrad(vec2 c, vec2 f, float m, float cells, float k) {
    float q = floor(c.x / cells);
    float a = 6.2831853 * illFlocHash(vec2(c.x - q * cells + k, c.y + q * m + 0.61 * k));
    return cos(a) * f.x + sin(a) * f.y;
  }
  float illFlocSpiralGN(vec2 p, float m, float cells, float k) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = illFlocSpiralGrad(i, f, m, cells, k);
    float b = illFlocSpiralGrad(i + vec2(1.0, 0.0), f - vec2(1.0, 0.0), m, cells, k);
    float c = illFlocSpiralGrad(i + vec2(0.0, 1.0), f - vec2(0.0, 1.0), m, cells, k);
    float d = illFlocSpiralGrad(i + vec2(1.0, 1.0), f - vec2(1.0, 1.0), m, cells, k);
    return 1.41 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  // Strokes along the spiral of one physical size at every radius: the lattice (ref: arms and cells a turn at 0.5
  // kpc) doubled with each doubling of the radius, two levels blended over the outer half of each octave of radius
  // (their sum kept at one level's strength); w a wander, in cells.
  float illFlocStrokes(vec2 rp, vec2 ref, float tp, float k, vec2 w) {
    float lv = log2(max(rp.x, 0.5) / 0.5);
    float l0 = floor(lv);
    float w1 = smoothstep(0.5, 1.0, lv - l0);
    float y = log(max(rp.x, 0.05)) / tp - rp.y;
    float s = exp2(l0);
    float n = 0.0;
    if (w1 < 1.0) n += (1.0 - w1) * illFlocSpiralGN(vec2(rp.y * ref.y * s, ref.x * s * y) / 6.2831853 + w, ref.x * s, ref.y * s, k + 3.3 * l0);
    if (w1 > 0.0) n += w1 * illFlocSpiralGN(vec2(rp.y * ref.y * s, ref.x * s * y) / 3.14159265 + w, 2.0 * ref.x * s, 2.0 * ref.y * s, k + 3.3 * (l0 + 1.0));
    return n / sqrt(w1 * w1 + (1.0 - w1) * (1.0 - w1));
  }
  // A crease of the noise n, zero-mean: its absolute value with the cusp rounded (a soft valley, not a cut line - a
  // cut line gives a cloud a torn-paper edge at a close stand).
  float illFlocCrease(float n) {
    return sqrt(n * n + 0.0144) - 0.31;
  }
  // A cloud field at rp (xy its place, kpc; S a cloud's width, kpc; k the set's offset; px the view's limit, kpc):
  // x the field to threshold - strokes along the spiral (ref: their lattice) wandering off it, plus a rounder octave,
  // rms about 0.4; y its lobes - three octaves of creased noise (illFlocCrease), each shown only where the view resolves
  // it. The same generator draws the star clouds and the dust's clouds.
  vec2 illFlocCloudField(vec2 rp, vec2 xy, vec2 ref, float S, float k, float px) {
    mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
    vec2 wq = xy / (2.5 * S) + vec2(k, 0.37 * k);
    vec2 w = 0.5 * illFlocShB.w * vec2(illFlocGN(wq + vec2(17.3, 5.1)), illFlocGN(wq + vec2(3.9, 28.7)));
    float base = illFlocStrokes(rp, ref, illFlocShB.z, 5.0 + k, w) + 0.5 * illFlocGN(turn * xy / (0.9 * S) + vec2(9.1 + k, 33.3));
    float v1 = smoothstep(1.0, 3.0, 0.4 * S / px);
    float v2 = smoothstep(1.0, 3.0, 0.18 * S / px);
    float v3 = smoothstep(1.0, 3.0, 0.08 * S / px);
    float lob = 0.0;
    if (v1 > 0.0) lob += v1 * illFlocCrease(illFlocGN(xy / (0.4 * S) + vec2(3.7 + k, 61.1)));
    if (v2 > 0.0) lob += 0.35 * v2 * illFlocCrease(illFlocGN(turn * xy / (0.18 * S) + vec2(27.9, 2.3 + k)));
    if (v3 > 0.0) lob += 0.12 * v3 * illFlocCrease(illFlocGN(xy / (0.08 * S) + vec2(8.3 + k, 14.9)));
    return vec2(base, lob);
  }
  // The dust's clouds at rp, in threads (before the feature's depth and ink): dark clumps with soft lobed edges,
  // knotted inside, gathered on the bands (band: illFlocBand's), in the plane style's ring.
  float illFlocMurk(vec2 rp, vec3 band) {
    if (illFlocMkA.x <= 0.0 || rp.x >= illFlocRingA.w) return 0.0;
    float px = illFlocPx(rp) * illFlocBwA.w;
    vec2 xy = rp.x * vec2(cos(rp.y), sin(rp.y)) + vec2(illFlocScC.z, 0.61 * illFlocScC.z);
    vec2 c = illFlocCloudField(rp, xy, illFlocMkB.xy, illFlocMkB.z, 23.0 + illFlocScC.z, px);
    float t = 0.6 - 1.2 * illFlocMkA.y;
    float f = c.x - 1.2 * illFlocMkA.w * c.y + 0.6 * illFlocMkB.w * (min(band.y, 1.2) - 0.4);
    float s = smoothstep(t, t + illFlocMkA.z, f);
    if (s <= 0.0) return 0.0;
    float inner = (0.5 + 0.5 * smoothstep(t + illFlocMkA.z, t + illFlocMkA.z + 0.5, f)) * max(1.0 - 2.0 * illFlocMkA.w * c.y, 0.0);
    return illFlocMkA.x * illFlocRingAt(rp) * s * inner;
  }
  // The light's multiplier at rp: the swells, then the star clouds. band: illFlocBand's (y the bands' level, z the
  // clear zones'); dustT: the drawn dust's transmission there (1 clear).
  vec3 illFlocShine(vec2 rp, vec3 band, float dustT) {
    float r = rp.x;
    vec3 lit = vec3(1.0);
    if (r >= rHi) return lit;
    // The finest wavelength drawn whole is three times this; nothing under it is drawn at all.
    float px = illFlocPx(rp) * illFlocBwA.w;
    vec2 xy = r * vec2(cos(rp.y), sin(rp.y)) + vec2(illFlocScC.z, 0.61 * illFlocScC.z);
    if (illFlocBwA.x > 0.0) {
      mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
      float tex = 0.0;
      float lam = illFlocBwA.y;
      float g = 1.0;
      vec2 q = xy;
      for (int i = 0; i < 5; i++) {
        float vis = smoothstep(1.0, 3.0, lam / px);
        q = turn * q;
        if (vis > 0.0) {
          float n = illFlocGN(q / lam + vec2(5.3 + 11.0 * float(i), 19.1 + 7.0 * float(i)));
          tex += g * vis * mix(n, 2.5 * (abs(n) - 0.28), illFlocBwA.z);
        }
        lam *= 0.45;
        g *= 0.62;
      }
      lit *= max(1.0 + illFlocBwA.x * tex, 0.2);
    }
    float from = illFlocShA.x > 0.0 ? smoothstep(0.5 * illFlocShC.z, max(illFlocShC.z, 0.01), r) * mix(1.0, illFlocShE.y, smoothstep(0.6 * illFlocShE.x, illFlocShE.x, r)) : 0.0;
    if (from > 0.0) {
      vec2 c = illFlocCloudField(rp, xy, illFlocShB.xy, illFlocShD.w, illFlocScC.z, px);
      float t = 0.6 - 1.2 * illFlocShA.y - 0.3 * illFlocShD.y * cos(rp.y - illFlocShD.z);
      float f = c.x - 1.2 * illFlocShA.w * c.y + 0.35 * illFlocShC.w * (band.z - min(band.y, 1.0));
      float s = smoothstep(t, t + illFlocShA.z, f);
      if (s > 0.0) {
        float inner = (0.6 + 0.4 * smoothstep(t + illFlocShA.z, t + illFlocShA.z + 0.5, f)) * max(1.0 - 2.0 * illFlocShC.x * c.y, 0.0);
        float tb = clamp(illFlocShC.y * smoothstep(0.3 * illFlocRingA.w, 0.8 * illFlocRingA.w, r), 0.0, 1.0);
        float cut = illFlocShD.x > 0.0 ? pow(clamp(dustT, 0.0, 1.0), illFlocShD.x) : 1.0;
        lit *= vec3(1.0) + illFlocShA.x * from * s * inner * cut * mix(vec3(1.0, 0.99, 0.93), vec3(0.8, 0.97, 1.3), tb);
      }
    }
    return lit;
  }
`;
