// The arms (BUILD_VIII row 108, S108): the arms made to stand out of the disc under the illustrative look, and their
// sparkle. Display-only, of the illustrative look's own (D275).
//
// The weight (armsField.ts): the model's published arm contrast (pattern_density_contrast blended with
// gas_density_contrast), each ring over its mean, evened across radii, raised to a power and floored between the arms,
// faded in outside the bar and carried past the model's arms' end along their own winding - built once per (arrays
// frame, shaping values) and handed to the march as two channels of the shared map (index.ts; B the ridge share, A its
// ring mean: armsField.ts armPlanes), the light, the young light, the tone and the fade made from them in GLSL with
// the floor, the caps, the start and the strength as uniforms. Its light hook (illArmsLight, the contract's
// `light`) multiplies all the starlight at the midplane point - the arms brighter, the disc between them dimmer, the
// ring's mean light kept - and tints it: the arms toward blue-white, the disc between them toward lavender. Its young
// hook (illArmsYoung) gathers the clustered young light onto the ridges with a power of its own.
//
// The sparkle (armsSparkle.ts, SparkleLayer.tsx): a layer of small bright blue-white points along the ridges, grouped
// as OB associations, from a seed of the viewer's own, drawn through FluxPoints (so the dust dims them as it dims
// the knots).
//
// S106 (the Milky Way's grain): the sparkle may be read off the ridge share itself, lifted so a weak ridge carries as
// much grain as a strong one (sparklelift), kept off the dust lanes (sparkleavoid: the lanes' veil darkens the march,
// not the points), given a sparse floor between the arms (sparklefloor) and drawn in two sprite sizes (sparklebig,
// sparklebigsize). Every new control's ngc_4414 default leaves that template's drawing as S105 left it.

import { createElement, lazy, Suspense } from "react";
import { FLAG_RINGS, YOUNG_CAP, barFade, armContrast, armMap, armPlanes, armShare, gridOf, ringNormalise, type ArmGrid, type ArmShape } from "./armsField";
import type { IllContext, IllFeature, IllFrame, IllLayerProps, IllParams } from "./feature";
import { ILL_MAP, ILL_MAP_CHANNELS, memoHeld, memoOn, wouldBuild } from "./feature";
import { barAngle } from "./lanesMap";
import { FAN_LEAD, FAN_SAMPLES, SKEL_CONTRAST_MAX, SKEL_MEAN_SAMPLES, contrastPlane, fanOf, glowSkeleton, meanSamples, skeletonMemo, skeletonOn, skeletonPlanes } from "./armsSkeleton";
import type { Skeleton } from "./skeleton";

/** The /api/arrays names the arms read. */
export const ARMS_ARRAYS = [
  "bar_axis_ratio",
  "bar_half_length",
  "gas_density_contrast",
  "pattern_density_contrast",
  "thin_disc_scale_length",
  // S106 (the skeleton): the arm pieces, as the lanes ask them (one request for all features).
  "arm_piece_chain",
  "arm_piece_order",
  "arm_piece_start_radius",
  "arm_piece_start_azimuth",
  "arm_piece_pitch",
  "arm_piece_extent",
  "arm_piece_join",
] as const;

/** The shaping values a map is built from (any change rebuilds it; the tints and the sparkle's gain do not). */
export function shapeOf(p: IllParams, frame: IllFrame | null): ArmShape {
  const bar = frame?.header.scalars.bar_half_length;
  const barred = typeof bar === "number" && Number.isFinite(bar) && bar > 0;
  return {
    gasMix: p.gasmix ?? 0.3,
    power: p.power ?? 4,
    equalise: p.equalise ?? 0.6,
    floor: p.floor ?? 0.45,
    cap: p.cap ?? 3,
    knee: p.knee ?? 3,
    start: Math.max(p.inner ?? 2, barred ? (p.barfade ?? 1.1) * (bar as number) : 0),
    width: p.fadewidth ?? 1.5,
    extend: p.extend ?? 0,
    young: p.young ?? 0.2,
    lineMix: p.lines ?? 0.7,
    armWidth: p.armwidth ?? 0.8,
    fragment: p.fragment ?? 0,
    fragScale: p.fragscale ?? 1.5,
  };
}

/** The arm map and its grid for a frame and parameters, or null without the contrast. */
const mapOf = memoOn((frame: unknown, ...values: unknown[]) => {
  const f = frame as IllFrame | null;
  const pattern = (f?.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? null;
  const gas = (f?.arrays.gas_density_contrast as ArrayLike<number> | undefined) ?? null;
  const any = pattern ?? gas;
  if (!f || !any) return null;
  const grid = gridOf(f.header, any.length);
  const [shapeJson, strength] = values as [string, number];
  const shape = JSON.parse(shapeJson) as ArmShape;
  const n = armContrast(pattern, gas, grid, shape);
  const map = armMap(n, grid, shape, strength);
  // S106: the ridge share itself, faded as the map's G is but without its smoothstep (index j * nR + i), so the
  // sparkle can light a weak ridge as fully as a strong one (sparklelift).
  const { share, sd } = armShare(n, grid, shape);
  const raw = new Float32Array(grid.nR * grid.nPhi);
  for (let i = 0; i < grid.nR; i++) {
    const fa = Math.min(1, barFade((i + 0.5) * (grid.rHi / grid.nR), shape.start, shape.width) * strength);
    if (sd[i] <= 0.02 || fa <= 0) continue;
    for (let j = 0; j < grid.nPhi; j++) raw[j * grid.nR + i] = fa * share[i * grid.nPhi + j];
  }
  return { grid, map, raw };
});

/** The arm map for these parameters on this frame (the same object while neither changes). */
export function armMapFor(p: IllParams, frame: IllFrame | null): { grid: ArmGrid; map: Float32Array; raw: Float32Array } | null {
  return mapOf(frame, JSON.stringify(shapeOf(p, frame)), p.strength ?? 1);
}

/**
 * The arms' planes of the shared map (B the ridge share, A its ring mean; armsField.ts armPlanes) and the per-ring
 * tint flags, for a frame and the shaping values that make the share: null without the contrast. The floor, the cap,
 * the young floor, the start, the fade's width and the strength are uniforms (no rebuild).
 */
const planesOf = memoOn((frame: unknown, shapeJson: unknown) => {
  const f = frame as IllFrame | null;
  const pattern = (f?.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? null;
  const gas = (f?.arrays.gas_density_contrast as ArrayLike<number> | undefined) ?? null;
  const any = pattern ?? gas;
  if (!f || !any) return null;
  const grid = gridOf(f.header, any.length);
  const shape = JSON.parse(shapeJson as string) as ArmShape;
  const { share, sd } = armShare(armContrast(pattern, gas, grid, shape), grid, shape);
  return { grid, ...armPlanes(share, sd, grid, ILL_MAP.width, ILL_MAP.height) };
}, "arms.planes");

/** What the share depends on (the rest of the shape is uniforms): the planes' memo key. */
const shareKey = (s: ArmShape): string =>
  JSON.stringify({ ...s, floor: 0, cap: 0, young: 0, width: 0 });

/** The arms' skeleton at the live parameters (S106): its planes in place of the contrast's under `skeleton`. */
export const armsSkeleton = skeletonMemo("arms.skeleton");

/**
 * S109 (A4): the model's star contrast for the skeleton's A plane, and that plane, per frame (it moves with no slider):
 * built once, not at every skeleton slider's rebuild (about 70 ms of it). Never handed out itself (skeletonPlanes copies
 * it), so a transfer of the map's planes cannot take it.
 */
const skelContrastOf = memoOn((frame: unknown) => {
  const f = frame as IllFrame | null;
  const star = (f?.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? null;
  if (!f || !star) return null;
  const grid = gridOf(f.header, star.length);
  const contrast = { n: ringNormalise(star, grid.nR, grid.nPhi), nR: grid.nR, nPhi: grid.nPhi };
  return { ...contrast, plane: contrastPlane(contrast, ILL_MAP.width, ILL_MAP.height) };
});

const skeletonPlanesOf = memoOn((sk: unknown, frame: unknown, wing: unknown, glow: unknown = 1, wingWide: unknown = 3, wingIn: unknown = 1) => {
  const f = frame as IllFrame | null;
  // S112 (A): the glow's band drawn glow times the skeleton's widths (armsSkeleton.ts glowSkeleton); the skeleton
  // itself, which the lanes and the regions read, unchanged.
  // S115 (A): the wing's width and its inner side's share ride on the glow's copy (the same object at 3 and 1).
  const g = glowSkeleton(sk as Skeleton | null, glow as number);
  const s = g && (wingWide !== 3 || wingIn !== 1) ? { ...g, wingWide: wingWide as number, wingIn: wingIn as number } : g;
  const pattern = (f?.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? (f?.arrays.gas_density_contrast as ArrayLike<number> | undefined);
  if (!f || !s || !pattern) return null;
  const grid = gridOf(f.header, pattern.length);
  const contrast = skelContrastOf(f);
  return { grid, ...skeletonPlanes(s, ILL_MAP.width, ILL_MAP.height, grid.rHi, wing as number, FLAG_RINGS / 16, contrast) };
}, "arms.skelPlanes");

/**
 * S107 (NGC2): the contrast's planes with the model's own star contrast in A in place of the share's ring mean (as the
 * skeleton carries it: armsSkeleton.ts contrastPlane), the ring means handed to the GLSL as illArmsSkelMean's samples -
 * so `flat` can divide the model's arm light (the march's starlight carries pattern_density_contrast: on a flocculent
 * template its long strokes along the flow) out of the disc without the skeleton. B, the flags and meanMax as planesOf.
 */
const flatPlanesOf = memoOn((frame: unknown, shapeJson: unknown) => {
  const f = frame as IllFrame | null;
  const pattern = (f?.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? null;
  const gas = (f?.arrays.gas_density_contrast as ArrayLike<number> | undefined) ?? null;
  const any = pattern ?? gas;
  if (!f || !any) return null;
  const grid = gridOf(f.header, any.length);
  const shape = JSON.parse(shapeJson as string) as ArmShape;
  const { share, sd } = armShare(armContrast(pattern, gas, grid, shape), grid, shape);
  const planes = armPlanes(share, sd, grid, ILL_MAP.width, ILL_MAP.height);
  const ring = new Float64Array(grid.nR);
  for (let i = 0; i < grid.nR; i++) {
    let s = 0;
    for (let j = 0; j < grid.nPhi; j++) s += share[i * grid.nPhi + j];
    ring[i] = s / grid.nPhi;
  }
  const mean = pattern
    ? contrastPlane({ n: ringNormalise(pattern, grid.nR, grid.nPhi), nR: grid.nR, nPhi: grid.nPhi }, ILL_MAP.width, ILL_MAP.height)
    : new Uint8Array(ILL_MAP.width * ILL_MAP.height).fill(Math.round(255 / SKEL_CONTRAST_MAX));
  return { grid, share: planes.share, mean, meanMax: planes.meanMax, flags: planes.flags, ringMean: meanSamples(ring, grid.nR) };
}, "arms.flatPlanes");

/** Whether the model's own arm light is divided out off the skeleton (`flat` above 0). */
const flatOn = (p: IllParams): boolean => !skeletonOn(p) && (p.flat ?? 0) > 0;

const planesFor = (p: IllParams, frame: IllFrame | null) =>
  skeletonOn(p)
    ? skeletonPlanesOf(armsSkeleton(frame, p), frame, p.skelwing ?? 0.15, p.skelglow ?? 1, p.skelwingwidth ?? 3, p.skelwingin ?? 1)
    : flatOn(p)
      ? flatPlanesOf(frame, shareKey(shapeOf(p, frame)))
      : planesOf(frame, shareKey(shapeOf(p, frame)));

/**
 * S109 (A3): the planes the uniforms read (the ring means, meanMax). On the skeleton, while the map worker has not yet
 * answered for the live values (a slider dragged), the last planes held - a drag of a skeleton slider otherwise built the
 * whole band on the main thread inside the uniforms (a 1.2-1.9 s long task, the stall probe's "uniforms arms"); the map
 * itself is the worker's, and the uniforms follow it when it lands.
 */
function uniformPlanes(p: IllParams, frame: IllFrame | null) {
  if (skeletonOn(p) && wouldBuild(() => planesFor(p, frame))) {
    const held = memoHeld("arms.skelPlanes");
    if (held && held.inputs[1] === frame) return held.value as ReturnType<typeof planesFor>;
  }
  return planesFor(p, frame);
}

/**
 * The bar's ellipse in the disc (S105, tuner M): its half-length and axis ratio as published, its angle read off
 * pattern_density_contrast as the lanes read it (lanesMap.ts barAngle); null without a bar.
 */
export const barOf = memoOn((frame: unknown) => {
  const f = frame as IllFrame | null;
  const a = f?.header.scalars.bar_half_length;
  const q = f?.header.scalars.bar_axis_ratio;
  const pattern = (f?.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? null;
  if (!f || !pattern || typeof a !== "number" || !(a > 0)) return null;
  const grid = gridOf(f.header, pattern.length);
  const angle = barAngle(pattern, grid.nR, grid.nPhi, grid.rHi, a);
  if (!Number.isFinite(angle)) return null;
  return { halfLength: a, axisRatio: typeof q === "number" && q > 0 ? q : 0.4, angle };
});

/** The bar's cream (unit mean at full share). */
export const BAR_CREAM: readonly [number, number, number] = [1.16, 1.0, 0.72];
/** The ground about the bar: a slate blue, less green than the arms' blue-white (unit mean at full share). */
export const BAR_GROUND: readonly [number, number, number] = [0.84, 0.9, 1.26];

/** A tint of unit mean: white mixed toward `toward` by `share`. */
export function tint(toward: readonly [number, number, number], share: number): [number, number, number] {
  const c = toward.map((v) => 1 + (v - 1) * share) as [number, number, number];
  const mean = (c[0] + c[1] + c[2]) / 3;
  return c.map((v) => v / mean) as [number, number, number];
}

/** The arms' blue-white and the disc's lavender, before the share (unit mean at full share). */
export const ARM_BLUE: readonly [number, number, number] = [0.8, 1.04, 1.16];
/** S107: the arms' cyan-teal (the goal's arm light: greener than ARM_BLUE), mixed into it by the `cyan` share. */
export const ARM_CYAN: readonly [number, number, number] = [0.68, 1.12, 1.2];
/** The arms' tint target at a cyan share (ARM_BLUE at 0). */
export const armTarget = (cyan: number): [number, number, number] => ARM_BLUE.map((v, k) => v + (ARM_CYAN[k] - v) * Math.min(1, Math.max(0, cyan))) as [number, number, number];
export const INTER_LAVENDER: readonly [number, number, number] = [1.06, 0.9, 1.04];
/** The disc's warm tint between the arms (a negative lavender share), for a flocculent disc's warm inner light. */
export const INTER_WARM: readonly [number, number, number] = [1.12, 1.0, 0.82];

// The e2e tools type-check this registry without JSX (e2e/tsconfig.json): the drawing is a .tsx they never load.
// @ts-ignore TS6142 under the e2e tools' compiler options only
const Sparkle = lazy(() => import("./SparkleLayer"));
/** The sparkle's drawing, loaded apart from the registry (it draws through FluxPoints, which imports the registry). */
function ArmsLayer(props: IllLayerProps) {
  return createElement(Suspense, { fallback: null }, createElement(Sparkle, props));
}

export const arms: IllFeature = {
  id: "arms",
  label: "arms",
  about: "The arms made to stand out of the disc: the model's published arm contrast sharpened into narrow bright ridges over a dimmer disc, tinted blue-white on the arms and lavender between them, with a sparkle of young stars along the ridges. Illustrative.",
  controls: [
    {
      key: "strength", label: "arm strength", min: 0, max: 1.5, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 1.4, ngc_4414: 0.5 },
      about: "How much of the arms' shaping is applied to the starlight: 0 the disc as the model lights it, 1 the full shaping below. Illustrative.",
    },
    {
      key: "gasmix", label: "gas in the arms", min: 0, max: 1, step: 0.01, unit: "", default: 0.2, perTemplate: { milky_way: 0.15, ngc_4414: 0.8 },
      about: "The share of the gas's density contrast in the arms' placement, the rest the stars' (both the model's published fields): the gas's ridges are narrower and patchier. Illustrative.",
    },
    {
      key: "power", label: "ridge power", min: 1, max: 16, step: 0.1, unit: "", default: 5, perTemplate: { milky_way: 5, ngc_4414: 3 },
      about: "The contrast raised to this power over its ring mean: higher narrows the arms to sharper ridges. Illustrative.",
    },
    {
      key: "equalise", label: "even the arms", min: 0, max: 1, step: 0.01, unit: "", default: 0.6, perTemplate: { milky_way: 0.7, ngc_4414: 0.5 },
      about: "0 the model's own arm amplitude at each radius; 1 every ring's arm contrast evened to one level, so the outer arms read as strongly as the inner. Illustrative.",
    },
    {
      key: "floor", label: "inter-arm light", min: 0, max: 1, step: 0.01, unit: "", default: 0.45, perTemplate: { milky_way: 0.55, ngc_4414: 0.5 },
      about: "The disc's light between the arms as a share of a full ridge's (each ring's mean light is then kept): lower darkens the gaps; 1 no arm contrast. Illustrative.",
    },
    {
      key: "knee", label: "ridge knee", min: 0.2, max: 10, step: 0.1, unit: "", default: 3, perTemplate: { milky_way: 2, ngc_4414: 3 },
      about: "Where a ridge's brightening saturates, in units of its ring's mean sharpened contrast: higher keeps a strong arm brighter than a weak one, lower lights every arm alike. Illustrative.",
    },
    {
      key: "cap", label: "ridge cap", min: 1, max: 8, step: 0.1, unit: "×", default: 2.2, perTemplate: { milky_way: 3, ngc_4414: 2.5 },
      about: "The most a ridge's light is multiplied. Illustrative.",
    },
    {
      key: "young", label: "young between arms", min: 0, max: 1, step: 0.01, unit: "", default: 0.1, perTemplate: { milky_way: 0, ngc_4414: 0.15 },
      about: "The clustered young light between the arms as a share of a full ridge's (its ring mean kept): lower gathers it onto the ridges; 1 leaves it as the model places it. Illustrative.",
    },
    {
      key: "lines", label: "ridge lines", min: 0, max: 1, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 1, ngc_4414: 1 },
      about: "The share of the arms drawn as narrow lines along the contrast's ridges (of the width below), the rest the sharpened contrast's own breadth. Illustrative.",
    },
    {
      key: "armwidth", label: "arm width", min: 0.1, max: 4, step: 0.05, unit: "kpc", default: 0.6, perTemplate: { milky_way: 0.55, ngc_4414: 0.5 },
      about: "The ridge lines' full width at half maximum across the arm, kpc (the model's own ridges are 1.2-2.3 kpc wide). Illustrative.",
    },
    {
      key: "fragment", label: "arm breaks", min: 0, max: 0.9, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.15, ngc_4414: 0.25 },
      about: "About this share of each ridge line's length broken away into gaps by a fixed noise of the viewer's own, so the arms read as fragments (a flocculent disc); 0 whole arms. Illustrative.",
    },
    {
      key: "fragscale", label: "break scale", min: 0.2, max: 6, step: 0.1, unit: "kpc", default: 1.5, perTemplate: { milky_way: 2, ngc_4414: 0.8 },
      about: "The size of the breaks and fragments along the arms, kpc. Illustrative.",
    },
    {
      key: "barfade", label: "bar fade", min: 0, max: 3, step: 0.05, unit: "× bar", default: 1, perTemplate: { milky_way: 0.3, ngc_4414: 1 },
      about: "The arms' shaping starts at this multiple of the bar's half-length (the published bar_half_length), so the bar and the bulge are never brightened. Illustrative.",
    },
    {
      key: "inner", label: "inner start", min: 0, max: 10, step: 0.1, unit: "kpc", default: 2, perTemplate: { milky_way: 0, ngc_4414: 3 },
      about: "The arms' shaping starts no nearer the centre than this, kpc (an unbarred disc's start). Illustrative.",
    },
    {
      key: "fadewidth", label: "fade-in width", min: 0, max: 6, step: 0.1, unit: "kpc", default: 1, perTemplate: { milky_way: 0.5, ngc_4414: 2 },
      about: "Over how many kpc the arms' shaping fades in from its start. Illustrative.",
    },
    {
      key: "extend", label: "arms carried out", min: 0, max: 15, step: 0.5, unit: "kpc", default: 4, perTemplate: { milky_way: 1, ngc_4414: 1 },
      about: "How far past the ring where the model's arms fade out their pattern is carried outward along the arms' own measured winding, kpc, so the arms reach the disc's edge; 0 the model's end. Illustrative.",
    },
    {
      key: "blue", label: "arm blue", min: 0, max: 1.5, step: 0.01, unit: "", default: 0.4, perTemplate: { milky_way: 0.3, ngc_4414: 0.05 },
      about: "The arms' light tinted toward blue-white by this share. Illustrative.",
    },
    {
      key: "cyan", label: "arm cyan", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.1 },
      about: "The arms' tint and the sparkle's colour turned from blue-white toward cyan-teal by this share; 0 the blue-white. Colour for appearance (S107).",
    },
    {
      key: "lavender", label: "inter-arm tint", min: -1.5, max: 1.5, step: 0.01, unit: "", default: 0.4, perTemplate: { milky_way: 0.5, ngc_4414: -0.6 },
      about: "The disc's light between the arms (outside the bar's fade) tinted toward lavender by this share; a negative share tints it warm instead. Illustrative.",
    },
    {
      key: "lavblue", label: "inter-arm periwinkle", min: 0, max: 2, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.8 },
      about: "The inter-arm tint's blue raised over its green, the red held (the goal's periwinkle-lavender ground) by this share; 0 the lavender alone. Colour for appearance (S114).",
    },
    {
      key: "sparkle", label: "sparkle points", min: 0, max: 400000, step: 1000, unit: "", default: 20000, perTemplate: { milky_way: 120000, ngc_4414: 70000 },
      about: "How many small bright young-star points are scattered along the arms' ridges; 0 none. Illustrative.",
    },
    {
      key: "sparklegraze", label: "sparkle's edge-on fade", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0 },
      about: "The sparkle's light handed over toward edge-on with the field's veils (base.grazeFrom to base.grazeTo, the camera's sight line to the centre): 1 gone edge-on, as the arms' clouds and lanes are, so no gold specks stand in the midplane; 0 kept. Face-on nothing moves. Illustrative (S116).",
    },
    // S117 (B): the same handover per point (points.ts illPointsGraze), by each point's own sight line, its share by radius.
    { key: "sparklegrazein", label: "sparkle's per-point fade: inner", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 }, about: "Each sparkle point's light handed over toward edge-on by its own sight line (the veils' grazing weight), by this share inside 0.6 of the radius below (the bar's piled grain): 1 gone edge-on; 0 kept. On top of the camera-level fade above. Face-on nothing moves. Illustrative (S117)." },
    { key: "sparklegrazeout", label: "sparkle's per-point fade: outer", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.5 }, about: "The same per-point fade's share from the radius below outward (the disc's grain): below 1 a thin scatter of stars stays in the edge-on midplane. Illustrative (S117)." },
    { key: "sparklegrazer", label: "sparkle's per-point fade: radius", min: 0.5, max: 15, step: 0.1, unit: "kpc", default: 4, perTemplate: { milky_way: 5 }, about: "Where the per-point fade's share passes from the inner to the outer one (over 0.6 of it to it), kpc. Illustrative (S117)." },
    {
      key: "sparklegain", label: "sparkle brightness", min: 10, max: 1e7, step: 0.01, log: true, unit: "L☉", default: 300000, perTemplate: { milky_way: 65000, ngc_4414: 10000 },
      about: "The faintest sparkle point's light, L☉ over the white point (on the field's scale, with the exposure). Illustrative.",
    },
    {
      key: "sparklerange", label: "sparkle range", min: 1, max: 1000, step: 0.01, log: true, unit: "×", default: 15, perTemplate: { milky_way: 400, ngc_4414: 15 },
      about: "The brightest sparkle point over the faintest. Illustrative.",
    },
    {
      key: "sparkleslope", label: "sparkle slope", min: 0.3, max: 4, step: 0.05, unit: "", default: 1.4, perTemplate: { milky_way: 1.3, ngc_4414: 1.4 },
      about: "The brightness law's index: lower has more bright points, higher more faint. Illustrative.",
    },
    {
      key: "sparkleridge", label: "sparkle on ridge", min: 0.2, max: 6, step: 0.05, unit: "", default: 2, perTemplate: { milky_way: 2, ngc_4414: 1.2 },
      about: "The sparkle's density as this power of the arm share: higher keeps the points on the ridge and thins them faster toward the arm's edges. Illustrative.",
    },
    {
      key: "clump", label: "sparkle grouped", min: 0, max: 1, step: 0.01, unit: "", default: 0.6, perTemplate: { milky_way: 0.2, ngc_4414: 0.5 },
      about: "The share of sparkle points gathered into groups (OB associations), the rest single. Illustrative.",
    },
    {
      key: "groupsize", label: "group size", min: 10, max: 600, step: 5, unit: "pc", default: 120, perTemplate: { milky_way: 80, ngc_4414: 80 },
      about: "A sparkle group's gaussian radius, pc. Illustrative.",
    },
    {
      key: "members", label: "group members", min: 1, max: 60, step: 1, unit: "", default: 10, perTemplate: { milky_way: 10, ngc_4414: 6 },
      about: "A sparkle group's mean number of points. Illustrative.",
    },
    {
      key: "sparklesize", label: "sparkle size", min: 0.5, max: 4, step: 0.1, unit: "px", default: 1.5, perTemplate: { milky_way: 2.5, ngc_4414: 1.5 },
      about: "A sparkle point's sprite, pixels. Illustrative.",
    },
    {
      key: "sparklefloor", label: "sparkle between arms", min: 0, max: 1, step: 0.005, unit: "", default: 0, perTemplate: { milky_way: 0, ngc_4414: 0 },
      about: "The sparkle's density between the arms as a share of a full ridge's, so a sparse grain of stars lies over the whole disc; 0 every point on the arms (S106). Illustrative.",
    },
    {
      key: "sparklelift", label: "sparkle on weak arms", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.3, ngc_4414: 0 },
      about: "Above 0, the sparkle's density read from the arms' ridge share over this level (saturating at 1), so a weak ridge carries as much grain as a strong one; 0 the S105 reading (the tone share). Illustrative (S106).",
    },
    {
      key: "sparkleavoid", label: "sparkle off the lanes", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1, ngc_4414: 0 },
      about: "The share of the sparkle kept off the dust lanes (the points are not under the lanes' veil, so a lane on an arm's crest is lost in its grain otherwise); 0 none. Illustrative (S106).",
    },
    {
      key: "sparklebig", label: "bright sparkle share", min: 0, max: 0.5, step: 0.005, unit: "", default: 0, perTemplate: { milky_way: 0.12, ngc_4414: 0 },
      about: "The brightest share of the sparkle points drawn on the larger sprite below, so the grain has sizes; 0 every point on the small sprite (S106). Illustrative.",
    },
    {
      key: "sparklebigsize", label: "bright sparkle size", min: 0.5, max: 8, step: 0.1, unit: "px", default: 3, perTemplate: { milky_way: 5, ngc_4414: 3 },
      about: "The bright sparkle points' sprite, pixels (S106). Illustrative.",
    },
    {
      key: "sparklehuge", label: "brightest sparkle share", min: 0, max: 0.2, step: 0.0005, unit: "", default: 0, perTemplate: { milky_way: 0.0015 },
      about: "The very brightest share of the arms' sparkle points drawn as a third tier - white, on the largest sprite below - so a few bright stars stand in the grain; 0 none (two tiers, as since S106). Illustrative (S115).",
    },
    {
      key: "sparklehugesize", label: "brightest sparkle size", min: 0.5, max: 32, step: 0.1, unit: "px", default: 4, perTemplate: { milky_way: 11 },
      about: "The brightest tier's sprite, pixels. Illustrative (S115).",
    },
    {
      key: "sparklehugegain", label: "brightest sparkle gain", min: 0.1, max: 2000, step: 0.01, log: true, unit: "x", default: 1, perTemplate: { milky_way: 3 },
      about: "The brightest tier's light multiplied (a larger sprite spreads a point's light thinner). Illustrative (S115).",
    },
    {
      key: "sparklehugecap", label: "brightest sparkle cap", min: 0, max: 5000, step: 1, unit: "", default: 0, perTemplate: { milky_way: 5000 },
      about: "The brightest tier's own brightness cap (as the sparkle's cap; above it the bloom gives the point a soft halo); 0 the sparkle's cap. Illustrative (S115).",
    },
    {
      key: "sparklehugehalo", label: "brightest sparkle glow", min: 0, max: 1, step: 0.005, unit: "", default: 0, perTemplate: { milky_way: 0.3 },
      about: "Above 0 the brightest tier is drawn as standout stars: a sharp white core with a soft white glow round it (this share of the centre's light at the glow's own width), on sprites that grow with the star's light (the steps below); 0 the tier's plain sprite, as since S115. Illustrative (S120).",
    },
    {
      key: "sparklehugesteps", label: "brightest sparkle steps", min: 1, max: 5, step: 1, unit: "", default: 3,
      about: "With the glow on, the brightest tier split by brightness into this many sizes - each step half as many stars as the one below, on a larger sprite - up to the tier's size above. Illustrative (S120).",
    },
    {
      key: "sparklehugegrow", label: "brightest sparkle smallest", min: 0.1, max: 1, step: 0.01, unit: "×", default: 0.5, perTemplate: { milky_way: 0.6 },
      about: "With the glow on, the faintest step's sprite as this share of the tier's size (the steps between evenly); 1 one size. Illustrative (S120).",
    },
    {
      key: "sparklehugecore", label: "brightest sparkle core", min: 0, max: 0.5, step: 0.005, unit: "", default: 0, perTemplate: { milky_way: 0.22 },
      about: "With the glow on, the core's gaussian sigma as this share of the sprite's half side, so the core grows with the step's sprite; 0 a fixed 0.6 px. Illustrative (S120, second pass).",
    },
    {
      key: "sparklehugeafter", label: "brightest sparkle unbloomed", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "1: the glowing stars drawn after the bloom (afterBloom.ts), so the bloom does not spread a bright core into a wide faint skirt - the glow is the sprite's alone; 0 drawn with the rest. Illustrative (S120, second pass).",
    },
    {
      key: "sparklehugespace", label: "brightest sparkle spacing", min: 0, max: 1, step: 0.005, unit: "kpc", default: 0, perTemplate: { milky_way: 0.25 },
      about: "Above 0 the brightest tier chosen by the brightness before the bunches' lift and spread: no two within this distance in the plane, so the large stars run along the arms rather than knot in the bunches; 0 the brightest as drawn (S115). Illustrative (S120, second pass).",
    },
    {
      key: "sparklecap", label: "sparkle brightness cap", min: 0, max: 5000, step: 1, unit: "", default: 0, perTemplate: { milky_way: 40, ngc_4414: 0 },
      about: "The brightest a sparkle point may be drawn (its largest channel, in the frame's linear light before the bloom): up close the grain's points grow bright as 1 / distance^2 and the bloom spreads the brightest into soft round discs; capped they stay crisp points. 0 no cap (S108). Illustrative.",
    },
    {
      key: "sparklebar", label: "sparkle on the bar", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.1 },
      about: "On the skeleton, the sparkle's density over the drawn bar (the bar light's ellipse and profile) as a share of a ridge crest's, so the bar is grainy with stars; 0 none. Illustrative (S109).",
    },
    {
      key: "sparklebarcream", label: "bar grain cream", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The sparkle's points on the drawn bar (where the bar's grain above outweighs the arms') turned from the arms' blue-white toward the bar's cream by this share; 0 all blue-white. Colour for appearance (S109).",
    },
    {
      key: "sparklebunch", label: "sparkle bunching", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1, ngc_4414: 0 },
      about: "The sparkle's density modulated along the arms by a fixed smooth noise of the wavelength below (the viewer's own): bunches of points with thinner stretches between; 0 an even grain. Illustrative (S106).",
    },
    {
      key: "sparklebunchsize", label: "bunch wavelength", min: 50, max: 3000, step: 10, unit: "pc", default: 400, perTemplate: { milky_way: 1200 },
      about: "The bunching noise's wavelength, pc. Illustrative (S106).",
    },
    {
      key: "sparklegap", label: "sparkle gaps", min: 0, max: 0.9, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.3 },
      about: "The grain gathered: where the bunching noise is below this level the arm holds no sparkle - clumps and short strings with empty stretches between, as the goal's grain; 0 no gaps. Illustrative (S110).",
    },
    {
      key: "sparklegapsoft", label: "gap softness", min: 0.005, max: 0.3, step: 0.005, unit: "", default: 0.06,
      about: "The gaps' soft step either side of their level, in the noise's units: small a clean clump edge, large a thinning. Illustrative (S110).",
    },
    {
      key: "sparklelav", label: "sparkle lavender", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0 },
      about: "The fine grain's colour from the sparkle's blue-white toward the goal's lavender-white by this share (its brightness kept); the bright share (the clumps' cores) keeps the blue-white. Illustrative (S110).",
    },
    {
      key: "sparkleteal", label: "sparkle turquoise", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.15 },
      about: "Clouds of the grain's points (about a third of the disc, by a fixed smooth noise of the viewer's own at the size below) turned toward turquoise by this share, each point's brightness kept: the goal's turquoise mottle in its stipple; 0 none. Colour for appearance (S113).",
    },
    {
      key: "sparkletealsize", label: "turquoise cloud size", min: 50, max: 3000, step: 10, unit: "pc", default: 400,
      about: "The turquoise clouds' wavelength, pc. Colour for appearance (S113).",
    },
    {
      key: "sparklebunchbright", label: "bunch brightness", min: 0, max: 2, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1.2 },
      about: "The points in a bunch brighter (up to 1 + this at the noise's peak), those between dimmer; 0 none. Illustrative (S106).",
    },
    {
      key: "sparkledirect", label: "sparkle drawn directly", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "1: the sparkle's places drawn through an envelope of their density (the same law, other points, several times faster where the points keep to the arms); 0: by rejection over the whole disc. Illustrative (S107).",
    },
    {
      key: "sparkletable", label: "sparkle density table", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "1: the sparkle's density across the ridges read from a polar table (256 x 1024 corners, bilinear) built once per build, so many more points cost no more; 0: read exactly at every proposal. Illustrative (S110).",
    },
    {
      key: "sparklefield", label: "field stars", min: 0, max: 200000, step: 1000, unit: "", default: 0, perTemplate: { milky_way: 40000 },
      about: "This many faint points over the whole disc - between the arms and over the bar too - a sparse second tier of the grain, thinning outward with the disc and gone by the field's edge; 0 none. Illustrative (S110).",
    },
    {
      key: "sparklefieldscale", label: "field stars' scale", min: 0.5, max: 20, step: 0.1, unit: "kpc", default: 4, perTemplate: { milky_way: 10 },
      about: "The field stars' density falls outward as exp(-R / this). Illustrative (S110).",
    },
    {
      key: "sparklefieldedge", label: "field stars' edge", min: 2, max: 30, step: 0.5, unit: "kpc", default: 16, perTemplate: { milky_way: 13.5 },
      about: "The field stars taper to nothing from 0.6 of this radius to it, so none lie on the black sky. Illustrative (S110).",
    },
    {
      key: "sparklefielddim", label: "field stars' brightness", min: 0.01, max: 2, step: 0.01, unit: "×", default: 0.3, perTemplate: { milky_way: 0.8 },
      about: "A field star's brightness against the arms' faintest grain point's: below 1 a dimmer tier. Illustrative (S110).",
    },
    // S117 (B): the field stars' own brightness law and a share of them on the bright sprite - stars that vary.
    { key: "sparklefieldslope", label: "field stars' slope", min: 0, max: 4, step: 0.05, unit: "", default: 0, about: "The field stars' brightness law's index (L ~ u^(-1/slope)): smaller, more bright stars among many faint; 0 the arms' sparkle slope, as before. Illustrative (S117)." },
    { key: "sparklefieldrange", label: "field stars' range", min: 0, max: 2000, step: 1, unit: "×", default: 0, perTemplate: { milky_way: 8 }, about: "The field stars' brightest against their faintest; 0 the arms' sparkle range at most 20, as before. Illustrative (S117)." },
    { key: "sparklefieldbig", label: "field stars on the bright sprite", min: 0, max: 0.5, step: 0.001, unit: "", default: 0, about: "The brightest share of the field stars drawn on the bright sparkle's larger sprite; 0 every field star on the fine sprite, as before. Illustrative (S117)." },
    {
      key: "sparklefall", label: "sparkle falloff", min: 0, max: 10, step: 0.1, unit: "× h", default: 2, perTemplate: { milky_way: 3, ngc_4414: 3 },
      about: "The sparkle's brightness falls outward as exp(-R / (this times the published thin-disc scale length)) from the arms' start, as the disc's own light does; 0 no falloff. Illustrative.",
    },
    {
      key: "sparkleedge", label: "sparkle edge", min: 2, max: 30, step: 0.5, unit: "kpc", default: 16, perTemplate: { milky_way: 13.5, ngc_4414: 10 },
      about: "The outermost radius of the sparkle, kpc, its density tapered to nothing over the outer 30 % (so no lone points stand beyond the fading disc). Illustrative.",
    },
    {
      key: "sparkleblue", label: "sparkle blue", min: 0, max: 1.5, step: 0.01, unit: "", default: 0.7, perTemplate: { milky_way: 0.5, ngc_4414: 0.15 },
      about: "The sparkle's colour from white toward blue-white by this share. Illustrative.",
    },
    {
      key: "skeleton", label: "arms on the skeleton", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1, ngc_4414: 0 },
      about: "1: the arms' glow, grain and lanes drawn on one skeleton of continuous ridges (log spirals from the bar's ends at the arm pieces' pitch, carried to the disc's edge, with lesser arms and spurs of the viewer's own); 0: the model's contrast ridges as S105 drew them. Illustrative (S106).",
    },
    {
      key: "skellesser", label: "lesser arms", min: 0, max: 4, step: 1, unit: "", default: 2, perTemplate: { milky_way: 2},
      about: "How many lesser arms the skeleton draws between the two major arms (each nudged to the arm pieces' strongest phase near midway). Illustrative (S106).",
    },
    {
      key: "skeleven", label: "even winding", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The lesser arms laid evenly through the gaps between the two major arms on every ring (one gap takes half of them rounded up, the other the rest, each at an even share of its gap, read off the majors' own crests), by this share; 0 each lesser on its own winding (they may bunch on one side). Illustrative (S107).",
    },
    {
      key: "skelnudge", label: "lesser nudge", min: 0, max: 60, step: 1, unit: "°", default: 35, perTemplate: { milky_way: 0 },
      about: "How far a lesser arm may be moved from its place between the majors toward the arm pieces' strongest phase, degrees of the spiral's phase. Illustrative (S107).",
    },
    {
      key: "skelspurs", label: "spurs", min: 0, max: 12, step: 1, unit: "", default: 4, perTemplate: { milky_way: 7 },
      about: "How many short spurs leave the skeleton's arms on their outer sides, more open than the arm. Illustrative (S106).",
    },
    {
      key: "skelpitch", label: "skeleton pitch", min: 0.3, max: 2, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 1.0 },
      about: "A multiplier on the arm pieces' pitch (their length-weighted median) for the skeleton's winding: below 1 more turns before the edge. Illustrative (S106).",
    },
    {
      key: "skelpitchmin", label: "pitch floor", min: 2, max: 30, step: 0.1, unit: "deg", default: 10,
      about: "The least pitch the skeleton winds at before the multiplier above (the pieces' median raised to it): a rerolled galaxy whose pieces are nearly circular is drawn as a spiral, not rings; above a galaxy's own median it opens that spiral (the Milky Way's own is 12.6). Illustrative (S108).",
    },
    {
      key: "skeldrift", label: "pitch drift", min: 0, max: 0.6, step: 0.01, unit: "", default: 0.15,
      about: "The skeleton's pitch drifts slowly along each arm by about this share (a seeded noise of the viewer's own). Illustrative (S106).",
    },
    {
      key: "skelkink", label: "kinks", min: 0, max: 1, step: 0.01, unit: "", default: 0.25,
      about: "Two or three short changes of pitch along each arm, this share of the pitch: slight kinks. Illustrative (S106).",
    },
    {
      key: "skelwidth", label: "ridge width", min: 0.1, max: 3, step: 0.01, unit: "kpc", default: 0.6, perTemplate: { milky_way: 0.75},
      about: "A skeleton ridge's full width at half maximum, kpc (the lesser arms 0.85 of it, the spurs 0.7). Illustrative (S106).",
    },
    {
      key: "skelouter", label: "arms' reach", min: 4, max: 30, step: 0.5, unit: "kpc", default: 18, perTemplate: { milky_way: 15.5 },
      about: "Where the skeleton's major arms end, kpc (the lesser arms a little inside): the winding's extent. Illustrative (S106).",
    },
    {
      key: "skelfade", label: "outer fade", min: 0.02, max: 0.9, step: 0.01, unit: "", default: 0.3, perTemplate: { milky_way: 0.25 },
      about: "The outer share of each arm's length (in ln R) over which it fades and breaks into flecks. Illustrative (S106).",
    },
    {
      key: "skelstart", label: "arms' start", min: 0.3, max: 2, step: 0.01, unit: "× bar", default: 1, perTemplate: { milky_way: 0.6},
      about: "Where the major arms leave the bar, times its published half-length (kpc without a bar). Illustrative (S106).",
    },
    {
      key: "skellesserstart", label: "lesser start", min: 1, max: 3, step: 0.01, unit: "×", default: 1.25, perTemplate: { milky_way: 1.0},
      about: "Where the lesser arms start, times the majors' start. Illustrative (S106).",
    },
    {
      key: "skellevel", label: "lesser strength", min: 0, max: 1, step: 0.01, unit: "", default: 0.75, perTemplate: { milky_way: 1},
      about: "The lesser arms' strength against the majors' (glow, grain and lanes alike). Illustrative (S106).",
    },
    {
      key: "skellesserwidth", label: "lesser width", min: 0.2, max: 1.5, step: 0.01, unit: "×", default: 0.85, perTemplate: { milky_way: 0.9},
      about: "The lesser arms' ridge width as a share of the majors' (glow, grain and lanes alike). Illustrative (S107).",
    },
    {
      key: "skellesserreach", label: "lesser reach", min: 0.3, max: 1.2, step: 0.01, unit: "×", default: 0.92,
      about: "Where the lesser arms end, as a share of the majors' reach: shorter lessers leave the outer disc to the two major arms. Illustrative (S107).",
    },
    {
      key: "skelpitchgrow", label: "pitch opening", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0},
      about: "The skeleton's pitch grows outward as (R / the arms' start) to this power, so successive windings separate instead of running round as rings; 0 a constant pitch. Illustrative (S107).",
    },
    {
      key: "skelopen", label: "leave the bar", min: -0.95, max: 3, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0},
      about: "The major arms' pitch at the bar's ends multiplied by 1 + this, easing back over the length below, so each major leaves its bar end at a clear angle; below 0 (S109) the majors hug the bar instead - they leave its ends at a lower pitch and run round it close to its ends before opening; 0 none. Illustrative (S107).",
    },
    {
      key: "skelopenturns", label: "leave-the-bar length", min: 0.05, max: 1.5, step: 0.005, unit: "turn", default: 0.175, perTemplate: { milky_way: 0.3},
      about: "Over how much of a turn (at the skeleton's base pitch) the majors' changed pitch at the bar's ends eases back (the slider above): longer keeps a hugging arm round the bar for longer. Illustrative (S109).",
    },
    {
      key: "skeloval", label: "oval round the bar", min: 0.3, max: 1, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0.78},
      about: "Near the bar the whole skeleton (glow, grain, lanes, regions) squashed across the bar's axis to this share: the arms round the bar become an oval along it, through its ends and closer to its long sides; 1 none. The viewer's own drawing. Illustrative (S109).",
    },
    {
      key: "skelovalin", label: "oval out to", min: 0, max: 4, step: 0.05, unit: "× bar", default: 1.2, perTemplate: { milky_way: 0.7},
      about: "The squash above is full out to this many bar half-lengths (of the skeleton's radius)... Illustrative (S109).",
    },
    {
      key: "skelovalout", label: "oval gone at", min: 0.5, max: 6, step: 0.05, unit: "× bar", default: 2.5, perTemplate: { milky_way: 1.3},
      about: "...and gone from this many bar half-lengths on, smoothly between. Illustrative (S109).",
    },
    {
      key: "skelwrap", label: "arms wrap the bar", min: 0, max: 0.6, step: 0.005, unit: "turn", default: 0, perTemplate: { milky_way: 0.15 },
      about: "Each major arm wound up to this many EXTRA turns near the bar: it leaves the bar's tip where it did, runs close round the bar at a low pitch, then opens more steeply and is back on its own winding by the radius below - the arms beyond it, and the lesser arms' places between the majors, as without it (the lessers near the bar follow the majors). Held so no arm opens past about 50 degrees. 0 none. Illustrative (S116).",
    },
    {
      key: "skelwrapout", label: "wrap gone at", min: 1.3, max: 6, step: 0.05, unit: "× start", default: 3, perTemplate: { milky_way: 1.6 },
      about: "The radius, times the major arms' start, by which the wrap above is undone (the arm back on its own winding): nearer, a sharper opening after the wrap. Illustrative (S116).",
    },
    {
      key: "skelwrappeak", label: "wrap's peak", min: 0.1, max: 0.7, step: 0.01, unit: "", default: 0.3, perTemplate: { milky_way: 0.7 },
      about: "Where, as a share of the way out (in ln R) from the arms' start to the radius above, the extra winding peaks: low, the arm turns round the bar at once and opens early; high, it hugs longer. Illustrative (S116).",
    },
    {
      key: "skelwraplesser", label: "lessers follow the wrap", min: 0, max: 1, step: 0.01, unit: "", default: 1,
      about: "The share of the wrap above that the lesser arms (laid evenly between the majors, skeleven) follow: 1 they wind with the majors (the inner pattern twisted whole, the lessers crowded against the majors round the bar and spread where they open); 0 they keep their places and only the majors wrap. Illustrative (S116).",
    },
    {
      key: "skelwrapkeep", label: "wrap kept outward", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The share of the wrap's extra winding NOT undone beyond its radius: 0 the arms beyond as without it; 1 the whole pattern beyond turned by the wrap (no steep opening after it) - at half a turn a two-armed skeleton falls back on itself, the two majors' places swapped. Illustrative (S116).",
    },
    {
      key: "skelwrapfloor", label: "wrap's least pitch", min: 0, max: 20, step: 0.1, unit: "deg", default: 0, perTemplate: { milky_way: 6 },
      about: "The least pitch a major keeps while it winds round the bar: the wrap above is cut to what this allows, so a rerolled galaxy's majors run along the bar's flanks and never close into a ring round it. 0 no floor (the wrap as asked). Illustrative (S117).",
    },
    {
      key: "skelpatch", label: "patchy arms", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.85},
      about: "Each arm's glow and grain modulated along it by a fixed noise of the viewer's own (the wavelength below): bright clumps and thin stretches; 0 an even arm. Illustrative (S107).",
    },
    {
      key: "skelpatchsize", label: "patch size", min: 0.1, max: 4, step: 0.05, unit: "kpc", default: 0.7, perTemplate: { milky_way: 0.35},
      about: "The arms' clumps' wavelength along the arm, kpc. Illustrative (S107).",
    },
    {
      key: "skelragged", label: "ragged edges", min: 0, max: 0.9, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.6},
      about: "Each side of an arm's band widened or narrowed along it by a fixed noise by up to this share: uneven edges; 0 even. Illustrative (S107).",
    },
    {
      key: "skelraggedsize", label: "ragged wavelength", min: 0.05, max: 6, step: 0.05, unit: "kpc", default: 0.35, perTemplate: { milky_way: 0.5},
      about: "The ragged edges' wavelength along the arm, kpc: well above the band's width the edges swell and narrow; below it each swelling is a short lash off the arm. Illustrative (S109).",
    },
    {
      key: "skelmottle", label: "mottled arms", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1},
      about: "The arms' clumps (patchy arms above) read off a noise in both directions along and across the band, by this share: mottling inside a continuous band; 0 clumps along the arm only (each one spans the band). Illustrative (S109).",
    },
    {
      key: "skelfoot", label: "strength across the arm", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1},
      about: "The arm band's strength read at each point's nearest place on the crest by this share, the rest on the point's ring: read on the ring, a change of strength along the arm (its outer end, a break) is cut along the ring right across a broad band, a straight edge; 0 the ring's reading (the foot near the start only). Illustrative (S109).",
    },
    {
      key: "skelbreaks", label: "breaks at the ends", min: 0, max: 1, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0},
      about: "The breaks and flecks at the arms' outer ends by this share; 0 each arm fades out whole. Illustrative (S109).",
    },
    {
      key: "skelwidthgrow", label: "width growth", min: -0.5, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: -0.3},
      about: "The skeleton's ridge width grows outward as (R / 8 kpc) to this power (held within 0.4-2.5 of the ridge width), so the arms keep one share of their spacing, which grows outward; 0 one width throughout. Illustrative (S109).",
    },
    {
      key: "skeltipswell", label: "arms broad at the bar's tips", min: 0, max: 4, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.2 },
      about: "The two major arms' band (glow, grain, and what reads the skeleton) widened by 1 + this where they leave the bar's tips, eased back to the arm's own width along the next turns (below); 0 none. Illustrative (S112).",
    },
    {
      key: "skeltipturns", label: "broad tips' length", min: 0.05, max: 1.5, step: 0.01, unit: "turn", default: 0.5, perTemplate: { milky_way: 0.4 },
      about: "How far along each major arm (turns from its start) its broad foot reaches; full over the first third. Illustrative (S112).",
    },
    {
      key: "skelswell", label: "arms swell and thin", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.5 },
      about: "Each arm's band (glow, grain, and what reads the skeleton: the lanes, the regions) wider and narrower along its length by up to this share, both sides together, by a fixed slow noise of the viewer's own (the wavelength below); the crest and the arm's length untouched; 0 one width. Illustrative (S113).",
    },
    {
      key: "skelswellsize", label: "swell wavelength", min: 0.5, max: 20, step: 0.1, unit: "kpc", default: 5,
      about: "The swells' wavelength along the arm, kpc. Illustrative (S113).",
    },
    {
      key: "skelspurlevel", label: "spur strength", min: 0, max: 1, step: 0.01, unit: "", default: 0.5, perTemplate: { milky_way: 0.9 },
      about: "A spur's strength as a share of its arm's where it leaves it: near 1 a spur is a fork of the arm, not a faint branch. Illustrative (S113).",
    },
    {
      key: "skelspurlen", label: "spur length", min: 0.2, max: 4, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 1.5 },
      about: "The spurs' length multiplied: longer spurs run on beside their arm as forks. Illustrative (S113).",
    },
    {
      key: "skelspuropen", label: "spur pitch", min: 0, max: 4, step: 0.01, unit: "×", default: 0, perTemplate: { milky_way: 1.4 },
      about: "Above 0, a spur's pitch as about this multiple of its arm's (near 1.3 it runs on beside the arm, a fork; high it stands off as a spike); 0 two to three times, as before. Illustrative (S113).",
    },
    {
      key: "skelwing", label: "glow wing", min: 0, max: 0.6, step: 0.01, unit: "", default: 0.15, perTemplate: { milky_way: 0.35},
      about: "A faint wing three ridge widths wide under each ridge's glow, this share of it. Illustrative (S106).",
    },
    {
      key: "skelwingwidth", label: "glow wing's width", min: 1, max: 12, step: 0.1, unit: "x ridge", default: 3, perTemplate: { milky_way: 6 },
      about: "The glow's faint wing this many times the glow band's width (3 since S106): wider, with the band narrow, a broad soft lift of the disc beside a thin ribbon. Illustrative (S115).",
    },
    {
      key: "skelwingin", label: "glow wing inside the arm", min: 0.05, max: 1, step: 0.01, unit: "x", default: 1, perTemplate: { milky_way: 0.3 },
      about: "The wing on an arm's inner (the centre's) side this share as wide as on its outer side: below 1 the disc is lit outward from each ribbon and falls quickly to a darker zone inside it, as the goal's; 1 both sides alike. Illustrative (S115).",
    },
    {
      key: "skelglow", label: "glow band width", min: 0.3, max: 4, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 0.8 },
      about: "The arms' glow drawn this many times the skeleton's ridge width (the lanes and the pink regions keep the ridge's own): above 1 a broad soft band under the grain. Illustrative (S112).",
    },
    {
      key: "skeltail", label: "grain tail", min: 0, max: 0.5, step: 0.005, unit: "", default: 0.05, perTemplate: { milky_way: 0 },
      about: "The skeleton's grain: a sparse tail of points two ridge widths to either side, this share of the crest's density. Illustrative (S106).",
    },
    {
      key: "skelgrainfade", label: "grain fade", min: 0, max: 4, step: 0.05, unit: "", default: 1.5, perTemplate: { milky_way: 0.6 },
      about: "The skeleton's grain thins with the ridge's strength to this power (so it breaks up at the arms' outer ends). Illustrative (S106).",
    },
    {
      key: "skelfootgain", label: "bright arms at the bar's tips", min: 0, max: 6, step: 0.01, unit: "", default: 0,
      about: "The arm light raised by 1 + this on the band's crest from the major arms' start out to the radius below (where only the two majors run): their feet as bright as the goal's; 0 none. Illustrative (S112).",
    },
    {
      key: "skelfootout", label: "bright tips out to", min: 0.5, max: 6, step: 0.05, unit: "× bar", default: 2,
      about: "The radius, bar half-lengths, where the lift above is gone (smoothly from the majors' start). Illustrative (S112).",
    },
    {
      key: "skelfan", label: "fans at the bar's tips", min: 0, max: 10, step: 0.01, unit: "×", default: 0, perTemplate: { milky_way: 0.6 },
      about: "A broad white fan of ADDED light along the first stretch of each major arm from the bar's tip (weighted along the arm by the winding turned from its start, across it a gaussian of the width below), this many times the model's starlight at the innermost ring: the arms leave the bar as the picture's brightest light; 0 none. Illustrative (S112).",
    },
    {
      key: "skelfanturns", label: "fans' length", min: 0.05, max: 0.45, step: 0.005, unit: "turn", default: 0.3, perTemplate: { milky_way: 0.35 },
      about: "How far along each major arm its fan reaches, turns of winding from its start (full over the first third, then fading). Illustrative (S112).",
    },
    {
      key: "skelfanwidth", label: "fans' width", min: 0.1, max: 3, step: 0.01, unit: "kpc", default: 0.6, perTemplate: { milky_way: 0.5 },
      about: "The fans' gaussian half-width across the arm, kpc. Illustrative (S112).",
    },
    {
      key: "skelfanclump", label: "fans' structure", min: 0, max: 1, step: 0.01, unit: "", default: 0.5, perTemplate: { milky_way: 1 },
      about: "The share of a fan's added light that follows the arm band's own clumps and edges (the rest a smooth wash over the fan's whole width): at 1 the fan is the band itself, brighter - a thick arm start with structure. Illustrative (S113).",
    },
    {
      key: "skelfangrain", label: "grain in the fans", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.2 },
      about: "The sparkle's density over the fans (their whole width) as a share of a ridge crest's; 0 the arm's own grain there. Illustrative (S112).",
    },
    {
      key: "skelfanbright", label: "fans' grain brightness", min: 0, max: 6, step: 0.05, unit: "", default: 0, perTemplate: { milky_way: 0 },
      about: "The sparkle's points in the fans brighter by 1 + this at a fan's crest; 0 none. Illustrative (S112).",
    },
    {
      key: "skelgrainspread", label: "grain spread", min: 0.3, max: 4, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 0.8 },
      about: "The skeleton's grain laid across this many times its band's width (its crest and shoulder widened together): above 1 the stipple over the band's whole width. Illustrative (S112).",
    },
    {
      key: "skelflat", label: "model arms out", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "On the skeleton, the model's own arm light (the published star contrast over its ring mean) divided out by this power, so the skeleton's arms are the only arms drawn; 0 the model's arms kept under them. Illustrative (S106).",
    },
    {
      key: "flat", label: "model streaks out", min: 0, max: 1.5, step: 0.01, unit: "", default: 0,
      about: "Off the skeleton, the model's own arm light (the published star contrast over its ring mean, which the disc's starlight carries: on a flocculent disc long faint strokes along the flow) divided out of all the starlight by this power, over the whole disc, so the old light is a smooth ring-wise even base; 0 the model's light as drawn. The arms' own ridges (strength) are drawn over it as before. Illustrative (S107).",
    },
    {
      key: "skelyoungin", label: "young inside the arms", min: 0, max: 1, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0 },
      about: "On the skeleton, the model's clustered young light inside the arms' start (where the arms' shaping has not yet faded in: round the bar) kept by this share; 0 none - no blue smudges inside the first arm. Illustrative (S106, B4).",
    },
    {
      key: "skelyoungcut", label: "young on the crest", min: 0, max: 0.9, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.85 },
      about: "On the skeleton, the model's clustered young light kept only where the arm band is above this level (smoothly over the next 0.4): the blue clumps on the crests, none in the haze between; 0 as the arms' shaping alone gives it. Illustrative (S106, B4).",
    },
    {
      key: "skellavin", label: "lavender inside the arms", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "On the skeleton, the inter-arm tint carried inside the arms' start (round the bar) by this share, so the disc about the bar is lavender as between the arms, not the model's grey; 0 none. Colour for appearance (S106, B4).",
    },
    {
      key: "skelseed", label: "skeleton seed", min: 0, max: 999, step: 1, unit: "", default: 11, perTemplate: { milky_way: 23 },
      about: "The seed of the skeleton's drift, kinks, spurs and breaks: another number, another drawing. Illustrative (S106).",
    },
    {
      key: "barglow", label: "bar light", min: 0.3, max: 4, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 1, ngc_4414: 1 },
      about: "The disc's starlight inside the bar's ellipse (the published half-length and axis ratio, the angle the lanes read) multiplied, so the bar stands out of the inner disc as a distinct ellipse; 1 none. Illustrative (S105).",
    },
    {
      key: "barwarm", label: "bar cream", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.7, ngc_4414: 0 },
      about: "The starlight inside the bar's ellipse tinted toward cream by this share; 0 none. Colour for appearance (S105).",
    },
    {
      key: "barhold", label: "bar cream to its edge", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The bar's cream held out toward its ellipse's edge by this share, so its fading light keeps the bar's hue (mixed with the light alone the glow outlives the tint: a pale rim round the bar); 0 as S105 drew it. Colour for appearance (S109).",
    },
    {
      key: "barsize", label: "bar ellipse size", min: 0.3, max: 2, step: 0.01, unit: "× bar", default: 1, perTemplate: { milky_way: 0.7, ngc_4414: 1 },
      about: "The ellipse of the bar light and cream, as a multiple of the published bar (the light and cream falling from the centre as exp(-1.6 e^2), e the ellipse radius in its units: a fifth at its edge). Illustrative (S105).",
    },
    {
      key: "bardim", label: "around the bar", min: 0, max: 0.9, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.1, ngc_4414: 0 },
      about: "The inner disc's starlight about the bar (inside 1.6 of its scaled half-length, outside its ellipse) dimmed by this share, so the bar stands on a darker ground; 0 none. Illustrative (S105).",
    },
    {
      key: "barcool", label: "ground blue", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.4, ngc_4414: 0 },
      about: "The same ground about the bar tinted toward a slate blue by this share, so the bar stands on blue, not on the old light's khaki; 0 none. Colour for appearance (S105).",
    },
    {
      key: "barsharp", label: "bar edge", min: 1, max: 8, step: 0.1, unit: "", default: 2, perTemplate: { milky_way: 5},
      about: "The bar light's profile across its ellipse as exp(-1.6 e^this): 2 the soft gaussian; higher a flatter body with a sharper edge. Illustrative (S106).",
    },
    {
      key: "barthin", label: "bar slimness", min: 0.3, max: 1.5, step: 0.01, unit: "× q", default: 1, perTemplate: { milky_way: 0.8},
      about: "The bar light's ellipse's axis ratio as a multiple of the published bar_axis_ratio: below 1 a slimmer drawn bar. Illustrative (S106).",
    },
    {
      key: "barcore", label: "bar core", min: 0, max: 6, step: 0.05, unit: "×", default: 0, perTemplate: { milky_way: 0 },
      about: "A brighter core at the bar's centre: the light there multiplied by 1 + this, falling as a gaussian of the radius below; 0 none. Illustrative (S106).",
    },
    {
      key: "barcoresize", label: "bar core size", min: 0.03, max: 0.6, step: 0.01, unit: "× bar", default: 0.15, perTemplate: { milky_way: 0.2 },
      about: "The bar core's gaussian radius, times the drawn bar's half-length. Illustrative (S106).",
    },
    {
      key: "baradd", label: "bar drawn in added light", min: 0, max: 60, step: 0.05, unit: "×", default: 0, perTemplate: { milky_way: 2.5 },
      about: "The bar drawn as light ADDED to the disc's starlight (the bar light above multiplies the model's round inner light, so it cannot be long): a long soft body along the bar's own angle, this many times the model's starlight at the innermost ring at its centre; 0 none. Gone toward edge-on, where the model's bulge stands. Illustrative (S112).",
    },
    {
      key: "baraddlen", label: "added bar's length", min: 0.3, max: 3, step: 0.01, unit: "× start", default: 1, perTemplate: { milky_way: 1.0 },
      about: "The added bar's half-length as a multiple of where the major arms start (the arms' start times the published bar half-length; the half-length itself off the skeleton), so its ends reach the arms' starts whatever the bar's length. Illustrative (S112).",
    },
    {
      key: "baraddq", label: "added bar's slimness", min: 0.2, max: 3, step: 0.01, unit: "× q", default: 1, perTemplate: { milky_way: 0.6 },
      about: "The added bar's axis ratio as a multiple of the published bar_axis_ratio. Illustrative (S112).",
    },
    {
      key: "baraddpoint", label: "added bar's pointed ends", min: 1, max: 3, step: 0.01, unit: "", default: 2, perTemplate: { milky_way: 2 },
      about: "The added bar's outline as a superellipse of this exponent: 2 an ellipse, below it a lens with pointed ends, 1 a diamond. Illustrative (S112).",
    },
    {
      key: "baraddsharp", label: "added bar's edge", min: 0.6, max: 8, step: 0.05, unit: "", default: 2, perTemplate: { milky_way: 5 },
      about: "The added bar's light across its outline as exp(-1.6 e^this), e the outline's radius in its units: 2 a soft gaussian, higher a flatter body with a sharper edge. Illustrative (S112).",
    },
    {
      key: "baraddside", label: "added bar's flanks", min: 0, max: 8, step: 0.05, unit: "", default: 0, perTemplate: { milky_way: 3 },
      about: "Above 0, the added bar's light ACROSS it falls as exp(-1.6 d^this), d the distance from its axis over the outline's own half-width there, while along its axis it keeps the edge power above (a flat top to its ends): 2 soft gaussian flanks, higher firmer; 0 one power of the outline's radius for both (at 8 a body cut off along its outline: a hard straight flank). Illustrative (S113).",
    },
    {
      key: "baraddtip", label: "added bar's tip width", min: 0.02, max: 1, step: 0.01, unit: "", default: 0.15, perTemplate: { milky_way: 0.6 },
      about: "With the flanks above, the least width of the added bar's pointed ends, as a share of its body's: lower a finer point. Illustrative (S113).",
    },
    {
      key: "baraddround", label: "added bar as an ellipse", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The added bar's body drawn by this share as a true (super)ellipse: a flat-topped body whose light falls smoothly over its own soft edge (the width below) at its outline (the exponent below, the bar's length and slimness), the same at its ends as along its flanks - rounded ends, no points; the total light kept as the softness changes. 0 the S112/S113 body (the flanks and tips above). Illustrative (S116).",
    },
    {
      key: "baraddroundexp", label: "ellipse's exponent", min: 1.5, max: 4, step: 0.01, unit: "", default: 2,
      about: "The rounded body's outline as a superellipse of this exponent: 2 an ellipse, higher a fuller, boxier oval, lower a lens. Illustrative (S116).",
    },
    {
      key: "baraddroundsoft", label: "ellipse's soft edge", min: 0.03, max: 0.6, step: 0.01, unit: "", default: 0.2, perTemplate: { milky_way: 0.05 },
      about: "The rounded body's edge: its light falls from the flat top to nothing over about four times this share of the outline's radius about the outline (a logistic fall): low a crisp edge, high a soft glow. Illustrative (S116).",
    },
    {
      key: "baraddwarm", label: "added bar's cream", min: 0, max: 1.5, step: 0.01, unit: "", default: 0.4, perTemplate: { milky_way: 0.9 },
      about: "The added bar's light from white toward cream by this share. Colour for appearance (S112).",
    },
    {
      key: "baraddcore", label: "added bar's core", min: 0, max: 20, step: 0.05, unit: "×", default: 0, perTemplate: { milky_way: 10 },
      about: "A brighter white-yellow core at the added bar's centre, this many times its body's light, falling as a gaussian of the outline's radius (the size below); 0 none. Illustrative (S112).",
    },
    {
      key: "baraddcoresize", label: "added bar's core size", min: 0.05, max: 1, step: 0.01, unit: "", default: 0.35, perTemplate: { milky_way: 0.25 },
      about: "The added bar's core's gaussian radius, in the outline's units (1 its edge). Illustrative (S112).",
    },
    {
      key: "baraddunder", label: "model light under the bar", min: 0, max: 1, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0 },
      about: "The inner disc's darkening and slate (light inside the arms, inner slate) spare the drawn bar's ellipse by this share: 1 as before; 0 the model's round inner light is darkened under the bar as round it, and the bar is the added light alone. Illustrative (S112).",
    },
    {
      key: "skelcorehaze", label: "inner dark spares the arms", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The inner disc's darkening and slate (light inside the arms, inner slate) kept off the arm band by this share (none of them on a crest), so the haze round the bar and between the first windings is dark and the arms through it stay light; 0 arms and haze alike, as before. Illustrative (S112).",
    },
    {
      key: "skelhold", label: "haze inside the arms", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0},
      about: "On the skeleton, the disc inside the first arm dimmed as the disc between the arms is (the ring mean the light is kept by held inward from where the arms begin) by this share; 0 undimmed there - a pale disc round the bar ending in a circle where the arms start. Illustrative (S106).",
    },
    {
      key: "skelcore", label: "light inside the arms", min: 0.05, max: 1, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 0.5},
      about: "On the skeleton, the inner disc's starlight round the bar (off the bar's ellipse) taken to this share, fully inside the radius below and smoothly less out to the next, so the ground about the bar is the disc's darkest; 1 none. Illustrative (S106).",
    },
    {
      key: "skelcoreblue", label: "inner slate", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.6 },
      about: "The same inner zone (round the bar, off its ellipse, over the same ramp) tinted toward a slate blue by this share; 0 none. Colour for appearance (S106).",
    },
    {
      key: "skelcorein", label: "inner dark to", min: 0, max: 10, step: 0.1, unit: "kpc", default: 2, perTemplate: { milky_way: 0.6},
      about: "The inner disc's darkening (above) is full inside this radius, kpc. Illustrative (S106).",
    },
    {
      key: "skelcoreout", label: "inner dark ends", min: 0.5, max: 15, step: 0.1, unit: "kpc", default: 6, perTemplate: { milky_way: 1.6},
      about: "The inner disc's darkening has faded to nothing at this radius, kpc (a smooth ramp from the radius above). Illustrative (S106).",
    },
    {
      key: "skelcorebar", label: "inner dark in bar units", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "1: the two radii above are read as multiples of the published bar half-length (so the dark ground round the bar follows a rerolled bar's length); 0 kpc. Kpc without a bar. Illustrative (S109).",
    },
    // S116 (B): the ribbon's luminous body - soft cloudlets along the crest, drawn in the march as a multiplier on the
    // disc's starlight (illArmsCloudMul), so the sparkle's dots stand on a cloud rather than make the ribbon alone.
    {
      key: "cloud", label: "arm cloudlets", min: 0, max: 8, step: 0.01, unit: "×", default: 0, perTemplate: { milky_way: 3 },
      about: "The ribbon's soft cloudlets: the disc's starlight on the arm's crest raised by up to this much where a cloudlet is (puffs of three sizes over the plane, overlapping, a teal-blue body with a white heart); 0 none. Illustrative (S116).",
    },
    {
      key: "cloudsize", label: "cloudlet size", min: 0.02, max: 2, step: 0.005, unit: "kpc", default: 0.25,
      about: "The largest cloudlets' size, kpc (the two lesser octaves at 0.43 and 0.19 of it). Illustrative (S116).",
    },
    {
      key: "cloudcover", label: "cloudlet cover", min: 0, max: 0.95, step: 0.01, unit: "", default: 0.45,
      about: "The noise level a cloudlet starts at: higher, fewer and smaller separate puffs; lower, a continuous cloud. Illustrative (S116).",
    },
    {
      key: "cloudcrest", label: "cloudlets on the crest", min: 0, max: 1, step: 0.01, unit: "", default: 0.35,
      about: "The arm band's share (0 the ground, 1 the ridge's crest) the cloudlets start at; they are full a third of the way on from it toward the crest. Illustrative (S116).",
    },
    {
      key: "cloudteal", label: "cloudlet teal", min: 0, max: 1.5, step: 0.01, unit: "", default: 0.6,
      about: "The cloudlets' body tinted toward a teal-blue by this share; their hearts (the noise's top) go back to white. Colour for appearance (S116).",
    },
    {
      key: "cloudgrain", label: "cloudlet grain", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.5 },
      about: "A fine grain over the cloudlets' light (a fifth of the smallest puffs' size), this deep: 0 smooth puffs, 1 a granular body. Illustrative (S116).",
    },
    // S116 (B2): the outer cloudlets' edges frayed into wisps and their strength let down, from the radius below.
    {
      key: "cloudfray", label: "cloudlet fray", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.6 },
      about: "The cloudlets' outline broken by two fine noises (their threshold moved up and down by this much), so a puff's edge thins into loose wisps and specks instead of a crisp cut-out; full from the radius below outward, none inside its 0.6. 0 none. Illustrative (S116).",
    },
    {
      key: "cloudsoft", label: "cloudlet soft edge", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.8 },
      about: "The cloudlets' rise widened: the puff starts this share of the cover lower and comes up as the square of its smooth rise, so its edge is a long faint fade, not a step; with the radius below. 0 none. Illustrative (S116).",
    },
    {
      key: "cloudfall", label: "outer cloudlets' fall", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.4 },
      about: "The cloudlets' gain let down by this share from the radius below outward (none inside its 0.6), so an outer puff is no brighter than its faint ribbon. 0 none. Illustrative (S116).",
    },
    {
      key: "cloudout", label: "outer cloudlets from", min: 0, max: 20, step: 0.1, unit: "kpc", default: 0, perTemplate: { milky_way: 9 },
      about: "The radius, kpc, from which the fray, the soft edge and the fall above are full (ramping in from 0.6 of it); 0 everywhere. Illustrative (S116).",
    },
    {
      key: "cloudbar", label: "cloudlets off the bar", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 },
      about: "The cloudlets faded by this share inside the reach below of the drawn bar (arms.baradd's outline), so no puff on an arm's foot lies over the bar's bright end as a pale smear; 0 none. Illustrative (S116).",
    },
    {
      key: "cloudbarreach", label: "cloudlets off the bar: reach", min: 0.5, max: 4, step: 0.05, unit: "× outline", default: 1.5, perTemplate: { milky_way: 2 },
      about: "The drawn bar's outline radius (1 its outline) inside which the cloudlets are gone, fading in from 0.75 of it. Illustrative (S116).",
    },
    {
      key: "reach", label: "disc light reach", min: 0, max: 2, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.75 },
      about: "The disc's starlight outside the radius below raised as (R / that radius) to this power, so the haze between the arms and the arms alike fall slower outward (the arm contrast kept); 0 none. Illustrative (S116).",
    },
    {
      key: "reachfrom", label: "reach from", min: 0.5, max: 15, step: 0.1, unit: "kpc", default: 4, perTemplate: { milky_way: 6 },
      about: "The radius the reach (above) starts at, kpc. Illustrative (S116).",
    },
    {
      key: "outertint", label: "outer disc grey-lavender", min: 0, max: 1.5, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.5 },
      about: "The disc's starlight tinted toward a greyer lavender (less blue, a little warmer) by this share, rising smoothly from the radius below to the one after, so the outer haze and arms are not a saturated blue; 0 none. Illustrative (S118).",
    },
    {
      key: "outertintfrom", label: "outer tint from", min: 0, max: 20, step: 0.1, unit: "kpc", default: 8, perTemplate: { milky_way: 7 },
      about: "Where the outer tint (above) begins, kpc. Illustrative (S118).",
    },
    {
      key: "outertintto", label: "outer tint full at", min: 1, max: 30, step: 0.1, unit: "kpc", default: 16, perTemplate: { milky_way: 14 },
      about: "Where the outer tint (above) is full, kpc. Illustrative (S118).",
    },
  ],
  arrays: ARMS_ARRAYS,
  // The shared map's B is sqrt(share), its A the share's ring mean over illArmsMeanMax (armsField.ts armPlanes); the
  // rest is armMap's arithmetic, line for line: the fade outside the bar from the radius, each ring's light kept by
  // dividing by its mean, the tone share only on rings of contrast (illArmsFlags, 16 rings to a float).
  glsl: /* glsl */ `
  uniform float illArmsOn;
  uniform vec3 illArmsBlue;
  uniform vec3 illArmsLavender;
  uniform float illArmsStrength;
  uniform float illArmsStart;
  uniform float illArmsWidth;
  uniform float illArmsFloor;
  uniform float illArmsYoungFloor;
  uniform float illArmsCap;
  uniform float illArmsMeanMax;
  uniform float illArmsRings;
  uniform float illArmsFlags[${FLAG_RINGS / 16}];
  float illArmsFade(float r) {
    float t = illArmsWidth > 0.0 ? clamp((r - illArmsStart) / illArmsWidth, 0.0, 1.0) : step(illArmsStart, r);
    return t * t * (3.0 - 2.0 * t) * illArmsStrength;
  }
  float illArmsFlag(float r) {
    int i = int(clamp(floor(r / rHi * illArmsRings), 0.0, illArmsRings - 1.0));
    if (i >= ${FLAG_RINGS}) return 1.0;
    return mod(floor(illArmsFlags[i / 16] / exp2(float(i - (i / 16) * 16))), 2.0);
  }
  float illArmsRing(float s, float m, float lo, float cap) {
    float mean = lo + (1.0 - lo) * m;
    return mean > 0.0 ? min(cap, (lo + (1.0 - lo) * s) / mean) : 1.0;
  }
  uniform float illArmsBarOn;
  uniform vec4 illArmsBar;
  uniform vec3 illArmsBarTint;
  uniform vec3 illArmsBarGround;
  // S106 (B5): the profile's power (2 the S105 gaussian; higher a flatter top and a sharper edge) and a core at the
  // centre (x its gain, y its radius in the ellipse's units).
  uniform float illArmsBarSharp;
  uniform vec2 illArmsBarCore;
  uniform float illArmsBarHold;
  // The ellipse radius e at rp, in the bar's (scaled) units.
  float illArmsBarE(vec2 rp) {
    float x = rp.x * cos(rp.y);
    float y = rp.x * sin(rp.y);
    float X = x * cos(illArmsBar.z) + y * sin(illArmsBar.z);
    float Y = y * cos(illArmsBar.z) - x * sin(illArmsBar.z);
    return length(vec2(X / illArmsBar.x, Y / (illArmsBar.x * illArmsBar.y)));
  }
  float illArmsBarProfile(float e) { return illArmsBarSharp == 2.0 ? exp(-1.6 * e * e) : exp(-1.6 * pow(e, illArmsBarSharp)); }
  // The bar ellipse's weight at rp (1 on the bar's axis, 0 far off it); 0 without a bar.
  float illArmsBarW(vec2 rp) {
    if (illArmsBar.x <= 0.0) return 0.0;
    return illArmsBarProfile(illArmsBarE(rp));
  }
  vec3 illArmsBarLight(vec2 rp) {
    if (illArmsBarOn < 0.5) return vec3(1.0);
    float e = illArmsBarE(rp);
    float w = illArmsBarProfile(e);
    float d = (1.0 - w) * (1.0 - smoothstep(illArmsBar.x, 1.6 * illArmsBar.x, rp.x));
    // S109 (illArmsBarHold > 0): the cream held out toward the bar's edge (its share w^(1 - 0.75 hold) of the way), so
    // the fading light keeps the bar's hue - mixed by w alone the glow outlived the tint: a white rim round the bar.
    vec3 lit = illArmsBarHold > 0.0
      ? mix(1.0, illArmsBar.w, w) * mix(vec3(1.0), illArmsBarTint, pow(w, 1.0 - 0.75 * illArmsBarHold)) * mix(vec3(1.0), illArmsBarGround, d)
      : mix(vec3(1.0), illArmsBar.w * illArmsBarTint, w) * mix(vec3(1.0), illArmsBarGround, d);
    if (illArmsBarCore.x > 0.0) {
      float c = rp.x / (illArmsBar.x * illArmsBarCore.y);
      lit *= 1.0 + illArmsBarCore.x * exp(-c * c);
    }
    return lit;
  }
  // S106 (B3): on the skeleton (illArmsSkel), A carries the model's own star contrast and the ring means come from
  // illArmsSkelMean; the model's arm light is divided out by its power illArmsFlat, faded in as the shaping is.
  uniform float illArmsSkel;
  uniform float illArmsFlat;
  uniform float illArmsYoungIn;
  uniform float illArmsYoungCut;
  uniform float illArmsLavIn;
  uniform vec3 illArmsCore;
  uniform float illArmsCoreOn;
  uniform float illArmsCoreKeep;
  uniform float illArmsCoreHaze;
  uniform vec3 illArmsCoreTint;
  uniform float illArmsSkelMean[${SKEL_MEAN_SAMPLES}];
  uniform vec3 illArmsFoot;
  // (S106 B5: a Catmull-Rom cubic through the samples - a linear read kinks at each, a thin arc in the haze.)
  float illArmsSkelMeanAt(float r) {
    float x = clamp(r / rHi * ${SKEL_MEAN_SAMPLES.toFixed(1)} - 0.5, 0.0, ${(SKEL_MEAN_SAMPLES - 1).toFixed(1)});
    int i = int(floor(x));
    float t = x - float(i);
    float p0 = illArmsSkelMean[max(i - 1, 0)];
    float p1 = illArmsSkelMean[i];
    float p2 = illArmsSkelMean[min(i + 1, ${SKEL_MEAN_SAMPLES - 1})];
    float p3 = illArmsSkelMean[min(i + 2, ${SKEL_MEAN_SAMPLES - 1})];
    float v = 0.5 * (2.0 * p1 + (p2 - p0) * t + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t * t + (3.0 * p1 - p0 - 3.0 * p2 + p3) * t * t * t);
    return max(v, 0.0);
  }
  // S107 (NGC2): illArmsAc - A carries the model's contrast (the skeleton, or the contrast's planes under arms.flat);
  // illArmsFlatAll - off the skeleton, the division over the whole disc, not faded in with the arms' shaping.
  uniform float illArmsAc;
  uniform float illArmsFlatAll;
  float illArmsMeanOf(vec4 w, float r) { return illArmsAc > 0.5 ? illArmsSkelMeanAt(r) : w.a * illArmsMeanMax; }
  float illArmsFlatOf(vec4 w, float fa) {
    if (illArmsAc < 0.5 || illArmsFlat <= 0.0) return 1.0;
    return mix(1.0, pow(max(w.a * ${SKEL_CONTRAST_MAX.toFixed(2)}, 0.25), -illArmsFlat), max(fa, illArmsFlatAll));
  }
  // (Off the skeleton the light hook, which multiplies the young light too, divides it once: the young hook not again.)
  float illArmsFlatYoung(vec4 w, float fa) { return illArmsFlatAll > 0.5 ? 1.0 : illArmsFlatOf(w, fa); }
  vec3 illArmsShaped(vec2 rp) {
    if (illArmsOn < 0.5 || rp.x >= rHi) return vec3(1.0);
    vec4 w = illMap(rp);
    float s = w.b * w.b;
    float m = illArmsMeanOf(w, rp.x);
    float f = illArmsFade(rp.x);
    float fa = min(1.0, f);
    float light = max(0.0, 1.0 + (illArmsRing(s, m, illArmsFloor, illArmsCap) - 1.0) * f) * illArmsFlatOf(w, fa);
    // S112 (A, the starved stretch past the bar's tips): the band's light raised by 1 + x s on the rings from the majors'
    // start (y kpc) out to z kpc, where only the two majors run - their feet the brightest arm light, as the goal's.
    if (illArmsFoot.x > 0.0) light *= 1.0 + illArmsFoot.x * s * smoothstep(0.7 * illArmsFoot.y, illArmsFoot.y, rp.x) * (1.0 - smoothstep(illArmsFoot.y, illArmsFoot.z, rp.x));
    // S106 (B5): on the skeleton, the inner disc's light taken to illArmsCore.x of itself, the full share inside
    // illArmsCore.y kpc and none from illArmsCore.z out (a smooth ramp: no circle), the bar's ellipse kept - so the
    // ground about the bar is the disc's darkest, not a pale disc.
    // illArmsCoreTint: the same zone tinted toward a slate blue.
    float coreW = 0.0;
    if (illArmsSkel > 0.5 && (illArmsCore.x != 1.0 || illArmsCoreOn > 0.5)) {
      coreW = (1.0 - illArmsCoreKeep * illArmsBarW(rp)) * (1.0 - smoothstep(illArmsCore.y, illArmsCore.z, rp.x));
      // S112: kept off the arm band (the haze dark, the arms through it light).
      if (illArmsCoreHaze > 0.0) coreW *= 1.0 - illArmsCoreHaze * smoothstep(0.1, 0.6, s);
      light *= mix(1.0, illArmsCore.x, coreW);
    }
    float g = fa * smoothstep(0.25, 0.9, s) * illArmsFlag(rp.x);
    // Inside the arms' start the tint is carried off the bar itself (its cream is the bar light's).
    float lav = illArmsSkel > 0.5 ? max(fa, illArmsLavIn * (1.0 - illArmsBarW(rp))) : fa;
    vec3 tone = mix(mix(vec3(1.0), illArmsLavender, lav), illArmsBlue, g);
    if (illArmsCoreOn > 0.5) tone *= mix(vec3(1.0), illArmsCoreTint, coreW);
    return light * tone;
  }
  // S116 (B): the ribbon's cloudlets and the disc light's reach. illArmsCloud: x the gain (0 none), y 1 / the largest
  // cloudlets' size (1/kpc), z the cover (the noise level a puff starts at), w the crest share it starts at;
  // illArmsCloudSeed the noise's offset (the skeleton's seed); illArmsReach: x the power, y the radius it starts at.
  uniform vec4 illArmsCloud;
  uniform vec3 illArmsCloudTint;
  uniform vec2 illArmsCloudSeed;
  uniform vec2 illArmsReach;
  uniform float illArmsCloudGrain;
  // S116 (B2): x the fray, y the soft edge, z the fall, w the radius they are full from (kpc; 0 everywhere).
  uniform vec4 illArmsCloudOut;
  // S116 (B2): x the share faded off the drawn bar, y the bar's outline radius it is gone inside (from 0.75 of it).
  uniform vec2 illArmsCloudBar;
  // (A prototype: the added bar's outline radius at rp, 1e9 without it - defined below with the bar's glow.)
  float illArmsCloudBarE(vec2 rp);
  // (A prototype: the lanes' ink shape, defined in lanes.ts's GLSL before this feature's.)
  float illLanesShape(vec2 rp);
  float illArmsCloudHash(ivec2 p) {
    uint h = (uint(p.x) * 0x9E3779B1u) ^ (uint(p.y) * 0x85EBCA77u + 0x165667B1u);
    h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16;
    return float(h >> 8) * (1.0 / 16777216.0);
  }
  float illArmsCloudNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 u = f * f * (3.0 - 2.0 * f);
    ivec2 q = ivec2(i);
    return mix(mix(illArmsCloudHash(q), illArmsCloudHash(q + ivec2(1, 0)), u.x), mix(illArmsCloudHash(q + ivec2(0, 1)), illArmsCloudHash(q + ivec2(1, 1)), u.x), u.y);
  }
  // S118 (B): the outer tint - illArmsOuterTint its colour at the share (unit mean); illArmsOuterAt x where it begins,
  // y where it is full (kpc), z 1 when on.
  uniform vec3 illArmsOuterTint;
  uniform vec3 illArmsOuterAt;
  vec3 illArmsReachMul(vec2 rp) {
    vec3 m = illArmsReach.x > 0.0 && rp.x > illArmsReach.y ? vec3(pow(rp.x / illArmsReach.y, illArmsReach.x)) : vec3(1.0);
    if (illArmsOuterAt.z > 0.5) m *= mix(vec3(1.0), illArmsOuterTint, smoothstep(illArmsOuterAt.x, illArmsOuterAt.y, rp.x));
    return m;
  }
  // (The cloudlets are the veil's: read once per ray where it crosses the midplane, so a puff is a crisp shape seen
  // face-on - as a light multiplier at every sub-step of the disc's thickness an oblique ray smeared it into streaks.)
  vec3 illArmsCloudMul(vec2 rp) {
    vec3 m = vec3(1.0);
    if (illArmsCloud.x <= 0.0 || illArmsOn < 0.5 || rp.x >= rHi) return m;
    float b = illMap(rp).b;
    bool outer = illArmsCloudOut.x > 0.0 || illArmsCloudOut.y > 0.0 || illArmsCloudOut.z > 0.0;
    vec2 xy = rp.x * vec2(cos(rp.y), sin(rp.y)) * illArmsCloud.y + illArmsCloudSeed;
    float ro = 0.0;
    float j = 0.0;
    float so = 0.0;
    float c;
    if (outer) {
      // S116 (B2): the outer puffs - full from illArmsCloudOut.w outward. The crest's mask (the arm map's band, read
      // through a coarse polar grid: its smoothstep drew straight cut edges along the cells) widened by the soft edge and
      // broken by the fray's noises (j), as the puffs' own thresholds are below.
      ro = illArmsCloudOut.w > 0.0 ? smoothstep(0.6 * illArmsCloudOut.w, illArmsCloudOut.w, rp.x) : 1.0;
      if (illArmsCloudOut.x > 0.0 && ro > 0.0) j = illArmsCloudOut.x * ro * (0.6 * (illArmsCloudNoise(xy * 3.7 + vec2(17.9, 41.3)) - 0.5) + 0.4 * (illArmsCloudNoise(xy * 9.1 + vec2(5.3, 88.1)) - 0.5));
      so = illArmsCloudOut.y * ro;
      float w0 = illArmsCloud.w * (1.0 - 0.7 * so);
      float w1 = illArmsCloud.w + (0.33 + 0.4 * so) * (1.0 - illArmsCloud.w);
      c = smoothstep(w0, w1, b * b + 0.5 * j) * min(1.0, illArmsFade(rp.x));
    } else {
      c = smoothstep(illArmsCloud.w, illArmsCloud.w + 0.33 * (1.0 - illArmsCloud.w), b * b) * min(1.0, illArmsFade(rp.x));
    }
    // S116 (B2): kept off the drawn bar's reach (a puff on an arm's foot over the bar's bright end read as a white
    // smear tied to no arm).
    if (illArmsCloudBar.x > 0.0 && c > 0.0) c *= 1.0 - illArmsCloudBar.x * (1.0 - smoothstep(0.75 * illArmsCloudBar.y, illArmsCloudBar.y, illArmsCloudBarE(rp)));
    if (c <= 0.0) return m;
    // Three sizes of puff, each its own threshold, summed: big soft cloudlets, middling ones, small knots on them.
    float n1 = illArmsCloudNoise(xy);
    float n2 = illArmsCloudNoise(xy * 2.31 + vec2(31.7, 7.3));
    float n3 = illArmsCloudNoise(xy * 5.27 + vec2(3.1, 53.9));
    float k = illArmsCloud.z;
    float p;
    if (outer) {
      // Their thresholds jittered by the fray's noises (a frayed outline: wisps and specks), their rise widened and squared
      // (a long faint edge), their gain let down.
      float lo = k * (1.0 - 0.5 * so);
      float e1 = smoothstep(lo, 1.0, n1 + j);
      float e2 = smoothstep(lo, 1.0, n2 + j);
      float e3 = smoothstep(lo, 1.0, n3 + j);
      if (so > 0.0) { e1 = mix(e1, e1 * e1, so); e2 = mix(e2, e2 * e2, so); e3 = mix(e3, e3 * e3, so); }
      p = (0.55 * e1 + 0.3 * e2 * (0.4 + n1) + 0.25 * e3 * (0.3 + n1 + n2) * 0.6) * (1.0 - illArmsCloudOut.z * ro);
    } else {
      p = 0.55 * smoothstep(k, 1.0, n1) + 0.3 * smoothstep(k, 1.0, n2) * (0.4 + n1) + 0.25 * smoothstep(k, 1.0, n3) * (0.3 + n1 + n2) * 0.6;
    }
    float heart = smoothstep(0.35, 0.8, p);
    // A fine grain over the cloud (a fifth of the small puffs' size), so a cloudlet's body is granular, not a cut-out.
    if (illArmsCloudGrain > 0.0) p *= 1.0 + illArmsCloudGrain * (2.0 * illArmsCloudNoise(xy * 13.7 + vec2(71.3, 19.1)) - 1.0);
    // Off the lanes' ink (lanes.ts, before this feature): the cloud lights the ribbon, never the dark lane on it.
    c *= 1.0 - clamp(illLanesShape(rp), 0.0, 1.0);
    return m * (vec3(1.0) + illArmsCloud.x * c * max(p, 0.0) * mix(illArmsCloudTint, vec3(1.0), heart));
  }
  vec3 illArmsLight(vec2 rp) { return illArmsShaped(rp) * illArmsBarLight(rp) * illArmsReachMul(rp); }
  // S112 (the bar): the bar as ADDED light (the registry's glow hook) - illArmsBarLight multiplies the model's round
  // inner starlight, a round ball whatever its ellipse. illArmsBarAdd: x the half-length, kpc (0 none), y the axis
  // ratio, z the angle, w the gain; illArmsBarAddShape: x the outline's superellipse exponent (below 2 pointed ends),
  // y the profile's power, z the core's gain, w its radius in the outline's units.
  uniform vec4 illArmsBarAdd;
  uniform vec4 illArmsBarAddShape;
  uniform vec3 illArmsBarAddTint;
  uniform vec3 illArmsBarAddCore;
  float illArmsBarAddE(vec2 rp) {
    float x = rp.x * cos(rp.y);
    float y = rp.x * sin(rp.y);
    float X = abs(x * cos(illArmsBarAdd.z) + y * sin(illArmsBarAdd.z)) / illArmsBarAdd.x;
    float Y = abs(y * cos(illArmsBarAdd.z) - x * sin(illArmsBarAdd.z)) / (illArmsBarAdd.x * illArmsBarAdd.y);
    float n = illArmsBarAddShape.x;
    return pow(pow(X, n) + pow(Y, n), 1.0 / n);
  }
  float illArmsCloudBarE(vec2 rp) { return illArmsBarAdd.x > 0.0 ? illArmsBarAddE(rp) : 1e9; }
  // S113 (A, the bar's hard straight edge): illArmsBarAddSide - x the profile's power ACROSS the bar (0: the S112
  // profile, one power of the outline's radius - at 8 a flat body cut off along the outline, a hard straight flank
  // against the dark ground), y the tip's least width (a share of the body's). Above 0 the body is
  // exp(-1.6 (X^sharp + (Y / t(X))^side)): along its axis the flat top of sharp (bright to its ends), across it the
  // soft power side of the distance over the outline's own half-width t(X) at that place (a lens under a pointed
  // outline), so the flanks fade softly while the ends stay bright and pointed.
  uniform vec2 illArmsBarAddSide;
  // S116 (A, the bar an ellipse): illArmsBarAddRound - x the share of the body drawn as a rounded superellipse, y its
  // exponent, z its soft edge (the logistic's width in the outline's radius), w the gain keeping its total light (the
  // hard ellipse's over the soft one's, armsBarRoundNorm). The body is w (1 + exp(-1 / z)) / (1 + exp((E - 1) / z)): 1
  // at the centre, a half on the outline E = 1, the same fall at the ends as on the flanks.
  uniform vec4 illArmsBarAddRound;
  float illArmsBarAddOld(vec2 rp);
  float illArmsBarAddBody(vec2 rp) {
    if (illArmsBarAddRound.x <= 0.0) return illArmsBarAddOld(rp);
    float x = rp.x * cos(rp.y);
    float y = rp.x * sin(rp.y);
    float X = abs(x * cos(illArmsBarAdd.z) + y * sin(illArmsBarAdd.z)) / illArmsBarAdd.x;
    float Y = abs(y * cos(illArmsBarAdd.z) - x * sin(illArmsBarAdd.z)) / (illArmsBarAdd.x * illArmsBarAdd.y);
    float n = illArmsBarAddRound.y;
    float E = pow(pow(X, n) + pow(Y, n), 1.0 / n);
    float z = illArmsBarAddRound.z;
    float round = illArmsBarAddRound.w * (1.0 + exp(-1.0 / z)) / (1.0 + exp(min(60.0, (E - 1.0) / z)));
    return illArmsBarAddRound.x >= 1.0 ? round : mix(illArmsBarAddOld(rp), round, illArmsBarAddRound.x);
  }
  float illArmsBarAddOld(vec2 rp) {
    if (illArmsBarAddSide.x <= 0.0) return exp(-1.6 * pow(illArmsBarAddE(rp), illArmsBarAddShape.y));
    float x = rp.x * cos(rp.y);
    float y = rp.x * sin(rp.y);
    float X = abs(x * cos(illArmsBarAdd.z) + y * sin(illArmsBarAdd.z)) / illArmsBarAdd.x;
    float Y = abs(y * cos(illArmsBarAdd.z) - x * sin(illArmsBarAdd.z)) / (illArmsBarAdd.x * illArmsBarAdd.y);
    float n = illArmsBarAddShape.x;
    float t = max(illArmsBarAddSide.y, pow(max(0.0, 1.0 - pow(min(X, 1.0), n)), 1.0 / n));
    return exp(-1.6 * (pow(X, illArmsBarAddShape.y) + pow(Y / t, illArmsBarAddSide.x)));
  }
  // The added bar's body weight at rp (1 at the centre, a fifth on its outline); 0 without it.
  float illArmsBarAddW(vec2 rp) {
    if (illArmsBarAdd.x <= 0.0 || illArmsBarAdd.w <= 0.0 || rp.x > 2.4 * illArmsBarAdd.x) return 0.0;
    return illArmsBarAddBody(rp);
  }
  vec3 illArmsBarGlow(vec2 rp) {
    if (illArmsBarAdd.x <= 0.0 || illArmsBarAdd.w <= 0.0 || rp.x > 2.4 * illArmsBarAdd.x) return vec3(0.0);
    float e = illArmsBarAddE(rp);
    float c = e / illArmsBarAddShape.w;
    return illArmsBarAdd.w * illArmsBarAddBody(rp) * (illArmsBarAddTint + illArmsBarAddShape.z * exp(-c * c) * illArmsBarAddCore);
  }
  // S112 (the fans at the bar's tips; armsSkeleton.ts fanAt, line for line): illArmsFan - x the gain (0 none), y the
  // fan's length (rad of winding from each major's start), z its gaussian half-width across the arm, kpc;
  // illArmsFanAt - x the first major's start azimuth, y the winding's sense; illArmsFanR - each major's crest radius
  // at ${FAN_SAMPLES} even steps of winding over the length.
  uniform vec3 illArmsFan;
  uniform vec2 illArmsFanAt;
  uniform float illArmsFanR[${2 * FAN_SAMPLES}];
  uniform vec3 illArmsFanTint;
  // S113 (A): the share of a fan's light that follows the band's own clumps (0.5 until S113).
  uniform float illArmsFanClump;
  float illArmsFanW(vec2 rp) {
    if (illArmsFan.x <= 0.0) return 0.0;
    float d = mod(illArmsFanAt.y * (rp.y - illArmsFanAt.x), 6.28318531);
    int k = d >= 3.14159265 ? 1 : 0;
    d -= float(k) * 3.14159265;
    if (d > 3.14159265 - ${FAN_LEAD.toFixed(2)}) { d -= 3.14159265; k = 1 - k; }
    if (d >= illArmsFan.y) return 0.0;
    float x = max(0.0, d) / illArmsFan.y * ${(FAN_SAMPLES - 1).toFixed(1)};
    int i = int(min(${(FAN_SAMPLES - 2).toFixed(1)}, floor(x)));
    float R = mix(illArmsFanR[k * ${FAN_SAMPLES} + i], illArmsFanR[k * ${FAN_SAMPLES} + i + 1], x - float(i));
    float along = smoothstep(-${FAN_LEAD.toFixed(2)}, ${(0.5 * FAN_LEAD).toFixed(3)}, d) * (1.0 - smoothstep(0.35, 1.0, d / illArmsFan.y));
    float u = (rp.x - R) / illArmsFan.z;
    return along * exp(-0.5 * u * u);
  }
  vec3 illArmsGlow(vec2 rp) {
    vec3 glow = illArmsBarGlow(rp);
    float fan = illArmsFanW(rp);
    // (The fan carries the band's own clumps: half of it by the band's share.)
    if (fan > 0.002) { float b = illMap(rp).b; glow += illArmsFan.x * fan * mix(1.0, b * b, illArmsFanClump) * illArmsFanTint; }
    return glow;
  }
  float illArmsYoung(vec2 rp) {
    if (illArmsOn < 0.5 || rp.x >= rHi) return 1.0;
    vec4 w = illMap(rp);
    float f = illArmsFade(rp.x);
    if (illArmsSkel > 0.5 && illArmsYoungCut > 0.0) {
      float s = w.b * w.b;
      if (s < illArmsYoungCut) return 0.0;
      float ramp = smoothstep(illArmsYoungCut, min(1.0, illArmsYoungCut + 0.4), s);
      float inside = mix(illArmsYoungIn, 1.0, illArmsStrength > 0.0 ? min(1.0, f / illArmsStrength) : 1.0);
      return ramp * inside * max(0.0, 1.0 + (illArmsRing(s, illArmsMeanOf(w, rp.x), illArmsYoungFloor, ${YOUNG_CAP.toFixed(1)}) - 1.0) * f) * illArmsFlatYoung(w, min(1.0, f));
    }
    float inside = illArmsSkel > 0.5 ? mix(illArmsYoungIn, 1.0, illArmsStrength > 0.0 ? min(1.0, f / illArmsStrength) : 1.0) : 1.0;
    return inside * max(0.0, 1.0 + (illArmsRing(w.b * w.b, illArmsMeanOf(w, rp.x), illArmsYoungFloor, ${YOUNG_CAP.toFixed(1)}) - 1.0) * f) * illArmsFlatYoung(w, min(1.0, f));
  }
`,
  hooks: { youngGain: "illArmsYoung", light: "illArmsLight", glow: "illArmsGlow", veil: "illArmsCloudMul" },
  map: {
    channels: ILL_MAP_CHANNELS.arms,
    build: (p: IllParams, context: IllContext) => {
      const planes = planesFor(p, context.frame);
      return planes ? [planes.share, planes.mean] : [null, null];
    },
  },
  uniforms: (p: IllParams, context: IllContext) => {
    const planes = uniformPlanes(p, context.frame);
    const shape = shapeOf(p, context.frame);
    return {
      illArmsOn: planes ? 1 : 0,
      illArmsBlue: tint(armTarget(p.cyan ?? 0), p.blue ?? 0),
      illArmsLavender: groundTint(p.lavender ?? 0, p.lavblue ?? 0),
      illArmsStrength: p.strength ?? 1,
      illArmsStart: shape.start,
      illArmsWidth: shape.width,
      illArmsFloor: shape.floor,
      illArmsYoungFloor: shape.young,
      illArmsCap: shape.cap,
      illArmsMeanMax: planes?.meanMax ?? 0,
      illArmsRings: planes?.grid.nR ?? 1,
      illArmsFlags: planes?.flags ?? new Array<number>(FLAG_RINGS / 16).fill(0),
      illArmsSkel: planes && skeletonOn(p) ? 1 : 0,
      illArmsAc: planes && "ringMean" in planes ? 1 : 0,
      illArmsFlatAll: planes && flatOn(p) ? 1 : 0,
      illArmsFlat: skeletonOn(p) ? (p.skelflat ?? 0) : (p.flat ?? 0),
      illArmsYoungIn: p.skelyoungin ?? 1,
      illArmsYoungCut: p.skelyoungcut ?? 0,
      illArmsLavIn: p.skellavin ?? 0,
      illArmsCoreOn: (p.skelcoreblue ?? 0) !== 0 ? 1 : 0,
      illArmsCoreTint: tint(BAR_GROUND, p.skelcoreblue ?? 0),
      illArmsCore: coreRadii(p, context.frame),
      illArmsCoreKeep: Math.min(1, Math.max(0, p.baraddunder ?? 1)),
      illArmsCoreHaze: Math.min(1, Math.max(0, p.skelcorehaze ?? 0)),
      illArmsFoot: footUniform(p, context.frame),
      illArmsSkelMean: planes && "ringMean" in planes ? heldMean(planes.ringMean as number[], skeletonOn(p) ? (p.skelhold ?? 0) : 0) : SKEL_MEAN_ZERO,
      ...barUniforms(p, context.frame),
      ...barAddUniforms(p, context.frame),
      ...fanUniforms(p, context.frame),
      ...cloudUniforms(p),
    };
  },
  layer: ArmsLayer,
};

const SKEL_MEAN_ZERO: number[] = new Array<number>(SKEL_MEAN_SAMPLES).fill(0);

/**
 * The skeleton's ring means with the inner disc held (S106, B5): inside the first sample to reach half the largest
 * mean, each sample raised toward that sample's value by `hold` (0 the means as built). Inside the skeleton's start
 * the band is empty and its ring mean nothing, so the disc between the arms was dimmed only where arms are - a pale
 * disc round the bar ending in a circle where the arms begin; held, the haze inside the first arm is dimmed as the
 * haze between the arms is.
 */
export function heldMean(samples: readonly number[], hold: number): number[] {
  if (!(hold > 0) || samples.length === 0) return [...samples];
  const top = Math.max(...samples);
  const k = samples.findIndex((v) => v >= 0.5 * top);
  return samples.map((v, i) => (i < k && top > 0 ? v + (Math.max(v, samples[k]) - v) * Math.min(1, hold) : v));
}

/**
 * The inner disc's darkening (illArmsCore): its share, the radius it is full inside and the radius it has faded out at,
 * kpc - S109: under skelcorebar the two radii are multiples of the published bar half-length (kpc without a bar), the
 * outer at least the inner's plus a tenth of the unit (the S106 guard).
 */
export function coreRadii(p: IllParams, frame: IllFrame | null): [number, number, number] {
  const unit = (p.skelcorebar ?? 0) >= 0.5 ? (barOf(frame)?.halfLength ?? 1) : 1;
  const inn = (p.skelcorein ?? 2) * unit;
  return [p.skelcore ?? 1, inn, Math.max(inn + 0.1 * unit, (p.skelcoreout ?? 6) * unit)];
}

/**
 * S112 (A): the majors' feet brightened (illArmsFoot): the gain (arms.skelfootgain, 0 off; on the skeleton only), the
 * majors' start (skelstart times the bar's half-length, kpc) and the radius the lift is gone at (skelfootout times it).
 */
export function footUniform(p: IllParams, frame: IllFrame | null): [number, number, number] {
  const hl = barOf(frame)?.halfLength ?? 1;
  const start = (p.skelstart ?? 1) * hl;
  const gain = skeletonOn(p) ? Math.max(0, p.skelfootgain ?? 0) : 0;
  return [gain, start, Math.max(start + 0.1 * hl, (p.skelfootout ?? 2) * hl)];
}

/** The bar light's uniforms: off (the light untouched) at a light of 1, no cream and no dimming, or without a bar. */
export function barUniforms(p: IllParams, frame: IllFrame | null) {
  const bar = barOf(frame);
  const glow = p.barglow ?? 1;
  const warm = p.barwarm ?? 0;
  const dim = p.bardim ?? 0;
  const cool = p.barcool ?? 0;
  const on = !!bar && (glow !== 1 || warm !== 0 || dim !== 0 || cool !== 0);
  const size = p.barsize ?? 1;
  return {
    illArmsBarOn: on ? 1 : 0,
    illArmsBar: [(bar?.halfLength ?? 1) * size, (bar?.axisRatio ?? 1) * (p.barthin ?? 1), bar?.angle ?? 0, glow] as [number, number, number, number],
    illArmsBarSharp: p.barsharp ?? 2,
    illArmsBarCore: [p.barcore ?? 0, p.barcoresize ?? 0.15] as [number, number],
    illArmsBarHold: p.barhold ?? 0,
    illArmsBarTint: tint(BAR_CREAM, warm),
    illArmsBarGround: tint(BAR_GROUND, cool).map((v) => v * (1 - dim)) as [number, number, number],
  };
}

/** The fans' light: white, a little toward the arms' blue (unit mean). */
export const FAN_WHITE: readonly [number, number, number] = [0.94, 1.01, 1.05];

/** S112 (the fans; illArmsFanW): off (the gain 0) off the skeleton, at skelfan 0 or without two majors. */
export function fanUniforms(p: IllParams, frame: IllFrame | null) {
  const gain = skeletonOn(p) ? Math.max(0, p.skelfan ?? 0) : 0;
  const fan = gain > 0 ? fanOf(armsSkeleton(frame, p), p.skelfanturns ?? 0.3) : null;
  return {
    illArmsFan: [fan ? gain : 0, fan?.length ?? 1, Math.max(0.05, p.skelfanwidth ?? 0.6)] as [number, number, number],
    illArmsFanAt: [fan?.phi0 ?? 0, fan?.sense ?? 1] as [number, number],
    illArmsFanR: fan?.radii ?? new Array<number>(2 * FAN_SAMPLES).fill(0),
    illArmsFanTint: tint(FAN_WHITE, 1),
    illArmsFanClump: Math.min(1, Math.max(0, p.skelfanclump ?? 0.5)),
  };
}

/** S116 (B): the cloudlets' teal-blue body (unit mean at full share): the goal's arm cloud, greener than ARM_BLUE. */
export const CLOUD_TEAL: readonly [number, number, number] = [0.62, 1.1, 1.28];

/**
 * S116 (B): the cloudlets' and the reach's uniforms (illArmsCloudMul): off (gain 0, power 0) at their defaults; the
 * noise's offset from the skeleton's seed, so a rerolled galaxy has its own cloudlets.
 */
export function cloudUniforms(p: IllParams) {
  const seed = p.skelseed ?? 11;
  return {
    illArmsCloud: [Math.max(0, p.cloud ?? 0), 1 / Math.max(0.02, p.cloudsize ?? 0.25), Math.min(0.95, Math.max(0, p.cloudcover ?? 0.45)), Math.min(0.99, Math.max(0, p.cloudcrest ?? 0.35))] as [number, number, number, number],
    illArmsCloudTint: tint(CLOUD_TEAL, p.cloudteal ?? 0.6),
    illArmsCloudSeed: [((seed * 37.17) % 97) + 11.3, ((seed * 53.91) % 89) + 5.7] as [number, number],
    illArmsCloudGrain: Math.min(1, Math.max(0, p.cloudgrain ?? 0)),
    // S116 (B2): the outer puffs' fray, soft edge and fall, and the radius they are full from (all 0: as B left them).
    illArmsCloudBar: [Math.min(1, Math.max(0, p.cloudbar ?? 0)), Math.max(0.1, p.cloudbarreach ?? 1.5)] as [number, number],
    illArmsCloudOut: [Math.max(0, p.cloudfray ?? 0), Math.min(1, Math.max(0, p.cloudsoft ?? 0)), Math.min(1, Math.max(0, p.cloudfall ?? 0)), Math.max(0, p.cloudout ?? 0)] as [number, number, number, number],
    illArmsReach: [Math.max(0, p.reach ?? 0), Math.max(0.5, p.reachfrom ?? 4)] as [number, number],
    ...outerTintUniforms(p),
  };
}

/** S118 (B): the outer disc's grey-lavender at full share (unit mean): the blue let down, the red raised a little. */
export const OUTER_GREY: readonly [number, number, number] = [1.12, 1.0, 0.88];

/** S118 (B): the outer tint's uniforms (illArmsReachMul): off (w 0) at share 0, so the default draws as before. */
export function outerTintUniforms(p: IllParams) {
  const share = Math.max(0, p.outertint ?? 0);
  const from = Math.max(0, p.outertintfrom ?? 8);
  const to = Math.max(from + 0.1, p.outertintto ?? 16);
  return {
    illArmsOuterTint: tint(OUTER_GREY, share),
    illArmsOuterAt: [from, to, share > 0 ? 1 : 0] as [number, number, number],
  };
}

/** The added bar's white-yellow core (unit mean at full share): yellower than its body's cream. */
export const BAR_CORE: readonly [number, number, number] = [1.1, 1.02, 0.78];

/**
 * S112 (the bar as added light; illArmsGlow): its half-length (arms.baraddlen times where the majors start on the
 * skeleton - skelstart times the published half-length - so its ends reach the arms; times the half-length off it),
 * its axis ratio (baraddq times the published), the bar's angle and the gain (0 without a bar: off); its outline's
 * exponent, its profile's power, its core; its cream and its core's tint.
 */
export function barAddUniforms(p: IllParams, frame: IllFrame | null) {
  const bar = barOf(frame);
  const gain = bar ? Math.max(0, p.baradd ?? 0) : 0;
  const reach = (bar?.halfLength ?? 1) * (skeletonOn(p) ? (p.skelstart ?? 1) : 1) * (p.baraddlen ?? 1);
  return {
    illArmsBarAdd: [gain > 0 ? reach : 0, Math.min(1, (bar?.axisRatio ?? 0.4) * (p.baraddq ?? 1)), bar?.angle ?? 0, gain] as [number, number, number, number],
    illArmsBarAddShape: [Math.max(1, p.baraddpoint ?? 2), Math.max(0.5, p.baraddsharp ?? 2), Math.max(0, p.baraddcore ?? 0), Math.max(0.02, p.baraddcoresize ?? 0.35)] as [number, number, number, number],
    illArmsBarAddSide: [Math.max(0, p.baraddside ?? 0), Math.min(1, Math.max(0.02, p.baraddtip ?? 0.15))] as [number, number],
    illArmsBarAddTint: tint(BAR_CREAM, p.baraddwarm ?? 0.4),
    illArmsBarAddCore: tint(BAR_CORE, 1),
    illArmsBarAddRound: barRoundUniform(p),
  };
}

/** S116 (A): the rounded body's light over its area, int f(E) E dE with f(E) = (1 + e^(-1/z)) / (1 + e^((E - 1)/z)). */
export function barRoundArea(z: number): number {
  const top = 1 + 40 * z;
  const steps = 800;
  const h = top / steps;
  let s = 0;
  for (let i = 0; i < steps; i++) {
    const E = (i + 0.5) * h;
    s += ((1 + Math.exp(-1 / z)) / (1 + Math.exp(Math.min(60, (E - 1) / z)))) * E * h;
  }
  return s;
}

/** The soft edge whose total light the rounded body keeps (arms.baraddroundsoft's default). */
export const BAR_ROUND_SOFT_REF = 0.2;

/** S116 (A, illArmsBarAddRound): the share (0 off), the exponent, the soft edge and the gain keeping the total light. */
export function barRoundUniform(p: IllParams): [number, number, number, number] {
  const share = Math.min(1, Math.max(0, p.baraddround ?? 0));
  if (share <= 0) return [0, 2, BAR_ROUND_SOFT_REF, 1];
  const z = Math.min(0.6, Math.max(0.03, p.baraddroundsoft ?? BAR_ROUND_SOFT_REF));
  return [share, Math.min(4, Math.max(1.5, p.baraddroundexp ?? 2)), z, barRoundArea(BAR_ROUND_SOFT_REF) / barRoundArea(z)];
}

/** The inter-arm tint: toward lavender for a positive share, toward warm for a negative one (unit mean). */
export const interTint = (share: number): [number, number, number] => (share >= 0 ? tint(INTER_LAVENDER, share) : tint(INTER_WARM, -share));

/**
 * S114 (A, arms.lavblue): the goal's ground between the arms is a periwinkle-lavender - its blue raised over the green
 * with the red held below it - where the lavender share alone (red and blue together over green) turned mauve. The
 * inter-arm tint times INTER_PERI by `blue` (unit mean); untouched at 0.
 */
export const INTER_PERI: readonly [number, number, number] = [0.95, 0.9, 1.15];
export function groundTint(lavender: number, blue: number): [number, number, number] {
  const base = interTint(lavender);
  if (!(blue > 0)) return base;
  const peri = tint(INTER_PERI, blue);
  const c = base.map((v, k) => v * peri[k]) as [number, number, number];
  const mean = (c[0] + c[1] + c[2]) / 3;
  return c.map((v) => v / mean) as [number, number, number];
}
