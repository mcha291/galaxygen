// The bright stars on the arms (S113, lane D; BUILD_VIII section 6): a sprinkle of distinctly brighter single white stars
// along the arm skeleton (the goal's artist's impression carries a few dozen), drawn by the pass after the bloom
// (afterBloom.ts) through the sharp sparks' own material (sharpSparks.ts), so each stays a point of a pixel or two.
//
// Where they lie: along the ridges of the arm skeleton the arms draw (armsSkeleton.ts currentSkeleton, the arms' live
// skel* sliders; skeleton.ts sampleRidges), laid across the crest by `spread` ridge widths, inside [from, to] kpc. The
// seed is the skeleton's own (arms.skelseed, rerolled with the galaxy by illSeeded) mixed with this feature's `seed`, so
// a reroll moves them with the arms. Their light is a star's as the sharp sparks' is (the knots' gain: the exposure).
// Off (count 0) unless a template's frames are plainly a gain.

import { createElement, lazy, Suspense } from "react";

import type { IllFeature, IllLayerProps, IllParams } from "./feature";
import { flocKey, flocRandom } from "./flocMap";
import { type Skeleton, ridgeAt, sampleRidges } from "./skeleton";

/** The sprinkle's places (galaxy-frame R kpc, phi rad) and weights (units of the faintest). Deterministic. */
export function placeBrights(sk: Skeleton | null, p: IllParams, skelSeed: number): { radius: Float32Array; azimuth: Float32Array; weight: Float32Array } {
  const count = Math.max(0, Math.min(2000, Math.floor(p.count ?? 0)));
  const empty = { radius: new Float32Array(0), azimuth: new Float32Array(0), weight: new Float32Array(0) };
  if (!sk || count <= 0) return empty;
  const from = Math.max(0, p.from ?? 3);
  const to = Math.max(from + 0.1, p.to ?? 14);
  const seed = (flocKey(Math.round(skelSeed), 23, Math.round(p.seed ?? 1), 0) % 1000003) + 1;
  const hearts0 = (p.heart ?? 0) > 0 || (p.minStrength ?? 0) > 0;
  const minStrength = Math.max(0, p.minStrength ?? 0);
  const cand = sampleRidges(sk, count * (hearts0 ? 20 : 6), seed, Math.max(0, p.spread ?? 0.4));
  const radius = new Float32Array(count);
  const azimuth = new Float32Array(count);
  const weight = new Float32Array(count);
  const key = flocKey(Math.round(skelSeed), 24, Math.round(p.seed ?? 1), 0);
  const slope = Math.max(0.1, p.slope ?? 1.2);
  const range = Math.max(1, p.range ?? 30);
  // S118 (C): the bright hearts - a candidate kept with the ribbon's clumps at its place (skeleton.ts ridgeAt's patch,
  // the arm's clump and mottle multiplier, 1 in a heart) to the power `heart`, and its brightness draw's tail raised by
  // the clump to the power `lean` (the brightest in the hearts). Both 0: as S113 (no read of the clumps at all).
  const heart = Math.max(0, p.heart ?? 0);
  const lean = Math.max(0, p.lean ?? 0);
  const hearts = heart > 0 || lean > 0;
  const keyH = flocKey(Math.round(skelSeed), 25, Math.round(p.seed ?? 1), 0);
  let k = 0;
  // S118 (C): the share `field` of the stars laid over the whole disc between `from` and `to` (area density
  // exp(-R / fieldScale), its own stream), not on the ridges: the field's varied points between the arms; 0 none.
  const nField = Math.min(count, Math.round(count * Math.min(1, Math.max(0, p.field ?? 0))));
  if (nField > 0) {
    const keyF = flocKey(Math.round(skelSeed), 26, Math.round(p.seed ?? 1), 0);
    const scale = Math.max(0.1, p.fieldScale ?? 6);
    let draw = 0;
    for (let tries = 0; k < nField && tries < nField * 200; tries += 1) {
      const r = Math.sqrt(from * from + (to * to - from * from) * flocRandom(keyF, draw++));
      const phi = 2 * Math.PI * flocRandom(keyF, draw++);
      if (flocRandom(keyF, draw++) > Math.exp(-(r - from) / scale)) continue;
      radius[k] = r;
      azimuth[k] = phi;
      weight[k] = Math.max(0, p.fieldDim ?? 1) * Math.min(range, Math.max(1e-6, 1 - flocRandom(keyF, draw++)) ** (-1 / slope));
      k += 1;
    }
  }
  for (let i = 0; i < cand.radius.length && k < count; i += 1) {
    const r = cand.radius[i];
    if (r < from || r > to) continue;
    // S118 (C): none where the ridge has faded (an arm's end: no bright star past the ribbon's light).
    if (minStrength > 0 && cand.strength[i] < minStrength) continue;
    let clump = 1;
    if (hearts) {
      clump = Math.max(0, Math.min(1, ridgeAt(sk, r, cand.azimuth[i]).patch ?? 1));
      if (heart > 0 && flocRandom(keyH, i) > clump ** heart) continue;
    }
    radius[k] = r;
    azimuth[k] = cand.azimuth[i];
    const u = flocRandom(key, k);
    // The lean: the draw's tail raised (1 - u)^(1 + lean clump^2), so a heart's star is more often a bright one.
    const tail = lean > 0 ? (1 - u) ** (1 + lean * clump * clump) : 1 - u;
    weight[k] = Math.min(range, Math.max(1e-6, tail) ** (-1 / slope));    k += 1;
  }
  return { radius: radius.subarray(0, k), azimuth: azimuth.subarray(0, k), weight: weight.subarray(0, k) };
}

/** S119 (B, brights.white): each star's colour toward the white of its own luminance by `share`; 0 leaves it. */
export function whiten(flux: Float32Array, share: number): void {
  const t = Math.min(1, Math.max(0, share));
  if (t <= 0) return;
  for (let i = 0; i + 2 < flux.length; i += 3) {
    const l = 0.3 * flux[i] + 0.59 * flux[i + 1] + 0.11 * flux[i + 2];
    for (let c = 0; c < 3; c += 1) flux[i + c] += (l - flux[i + c]) * t;
  }
}

// The e2e tools type-check this registry without JSX (e2e/tsconfig.json): the drawing is a .tsx they never load.
// @ts-ignore TS6142 under the e2e tools' compiler options only
const Layer = lazy(() => import("./BrightsLayer"));
/** The drawing, loaded apart from the registry (sharpSparks.ts imports FluxPoints, which imports the registry). */
function BrightsLayer(props: IllLayerProps) {
  return (props.params.count ?? 0) > 0 ? createElement(Suspense, { fallback: null }, createElement(Layer, props)) : null;
}

export const brights: IllFeature = {
  id: "brights",
  label: "bright stars",
  about: "A sprinkle of single sharp bright white stars along the arms, drawn after the bloom so each stays a point.",
  controls: [
    { key: "count", label: "bright stars", min: 0, max: 6000, step: 1, unit: "", default: 0, perTemplate: { milky_way: 500, ngc_4414: 0 }, about: "How many single sharp bright stars lie along the arm skeleton; 0 none. Display-only, of the viewer's own (S113). Illustrative." },
    { key: "gain", label: "bright star brightness", min: 1e4, max: 1e10, step: 0.01, log: true, unit: "L☉", default: 5e7, perTemplate: { milky_way: 2e5 }, about: "The faintest bright star's light, L☉ over the white point (with the exposure). (S113) Illustrative." },
    { key: "range", label: "bright star range", min: 1, max: 1000, step: 0.01, log: true, unit: "×", default: 30, perTemplate: { milky_way: 1000 }, about: "The brightest over the faintest. (S113) Illustrative." },
    { key: "slope", label: "bright star slope", min: 0.3, max: 4, step: 0.05, unit: "", default: 1.2, perTemplate: { milky_way: 0.6 }, about: "The brightness law's index: smaller, more bright ones. (S113) Illustrative." },
    { key: "spread", label: "bright stars across the arm", min: 0, max: 3, step: 0.05, unit: "", default: 0.4, perTemplate: { milky_way: 0.2 }, about: "How far off the arm's crest they lie, in ridge widths (a gaussian); 0 on the crest. (S113) Illustrative." },
    { key: "from", label: "bright stars from", min: 0, max: 20, step: 0.1, unit: "kpc", default: 3, about: "None inside this radius, kpc. (S113) Illustrative." },
    { key: "to", label: "bright stars to", min: 1, max: 30, step: 0.1, unit: "kpc", default: 14, perTemplate: { milky_way: 12 }, about: "None beyond this radius, kpc. (S113) Illustrative." },
    { key: "warm", label: "warm bright stars", min: 0, max: 1, step: 0.01, unit: "", default: 0.1, about: "The share drawn as warm giants (orange-white); the rest blue-white. (S113) Illustrative." },
    { key: "core", label: "bright star core", min: 0.2, max: 3, step: 0.05, unit: "px", default: 0.6, about: "A star's core, its gaussian radius in pixels of a 1024 px frame. (S113) Illustrative." },
    { key: "veil", label: "bright stars under the ink", min: 0, max: 2, step: 0.01, unit: "", default: 0.5, about: "The share of the layer's ink veil a star takes at its own place (dimmed, not reddened: its mean). (S113) Illustrative." },
    { key: "fade", label: "bright stars edge-on fade", min: 1, max: 8, step: 0.1, unit: "", default: 4, about: "The grazing handover's weight on them taken to this power: gone well before edge-on. (S113) Illustrative." },
    { key: "minStrength", label: "bright stars' least ridge", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.5 }, about: "No star on the ridges where the ridge's strength is under this (a faded arm end, past the ribbon's light); 0 anywhere on a ridge, as before. (S118) Illustrative." },
    { key: "heart", label: "bright stars in the hearts", min: 0, max: 8, step: 0.1, unit: "power", default: 0, perTemplate: { milky_way: 2 }, about: "Each star kept with the ribbon's clumps at its place (the arm's clump and mottle, 1 in a bright heart) to this power: the stars gather in the ribbons' bright hearts; 0 anywhere along the ridge, as before. (S118) Illustrative." },
    { key: "lean", label: "brightest in the hearts", min: 0, max: 20, step: 0.1, unit: "", default: 0, perTemplate: { milky_way: 1 }, about: "A star's brightness draw leaned to the clump at its place: the brightest sit in the hearts; 0 none, as before. (S118) Illustrative." },
    { key: "field", label: "bright stars over the disc", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.15 }, about: "The share of the stars laid over the whole disc between from and to (area density falling as exp(-R / scale)), not on the ridges: varied sharp points between the arms; 0 all on the ridges, as before. (S118) Illustrative." },
    { key: "fieldScale", label: "disc stars' scale", min: 0.5, max: 30, step: 0.1, unit: "kpc", default: 6, perTemplate: { milky_way: 4 }, about: "The disc stars' radial scale, kpc. (S118) Illustrative." },
    { key: "fieldDim", label: "disc stars' brightness", min: 0.01, max: 2, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 0.5 }, about: "The disc stars' light against the ridges' stars of the same draw. (S118) Illustrative." },
    { key: "cross", label: "bright stars' glint", min: 0, max: 4, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0 }, about: "A four-point glint on each star, its light this share (it scales with the star's own, so only the bright ones show one); 0 none, as before. (S118) Illustrative." },
    { key: "glintFrom", label: "glint from", min: 0, max: 1000, step: 1, log: false, unit: "×", default: 0, perTemplate: { milky_way: 400 }, about: "Only the stars of at least this many times the faintest's light carry the glint; 0 every star (each glint as bright as its star). (S118) Illustrative." },
    { key: "ray", label: "glint length", min: 0.5, max: 8, step: 0.1, unit: "px", default: 1.2, perTemplate: { milky_way: 1.1 }, about: "The glint's rays' fall-off length, pixels of a 1024 px frame (the sprite grows to hold them). (S118) Illustrative." },
    { key: "white", label: "bright stars white", min: 0, max: 1, step: 0.01, unit: "", default: 0, about: "Each star's colour (blue-white, or a warm giant's) turned toward a plain white of the same light by this share; 0 the colours, as before. (S119) Illustrative." },
    { key: "halo", label: "bright stars' glow", min: 0, max: 4, step: 0.01, unit: "", default: 0, about: "A soft glow round each star (three cores wide), its light this share of the sharp sparks' halo; it scales with the star's own light, so only the bright ones show one and it grows with them; 0 none, as before. (S119) Illustrative." },
    { key: "seed", label: "bright star seed", min: 1, max: 9999, step: 1, unit: "", default: 1, about: "Another sprinkle (mixed with the arm skeleton's seed, so a reroll of the galaxy moves them too). (S113) Illustrative." },
  ],
  layer: BrightsLayer,
};
