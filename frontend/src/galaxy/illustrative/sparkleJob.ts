// The arms' sparkle's points as a pure job (S107, the sliders' stall): what SparkleLayer.tsx built in its useMemo, moved
// here unchanged so the map worker (illMap.worker.ts) can build it off the main thread and the layer can build it on
// the main thread where there is no worker (vitest, a failed worker) - the same calls in the same order, so the points
// are the same bits either way. No React, no three.js.

import { toScene } from "../positions";
import { armMapFor, armsSkeleton, barOf, shapeOf } from "./arms";
import { fanAt, fanOf, skeletonOn, skeletonParamsOf } from "./armsSkeleton";
import { buildSparkle, hashString, tabulated } from "./armsSparkle";
import { ILL_MAP, type IllFrame, type IllParams } from "./feature";
import { grainDensity, ridgeAt } from "./skeleton";

/** The seed of the viewer's own (and the template's name): fixed, never the time or the frame. */
const SPARKLE_SEED = 0x5108a2b5;

/** The sparkle's shaping values from the arms' parameters (SparkleLayer's own object, key for key). */
export function sparkleShape(params: IllParams) {
  return {
    count: params.sparkle ?? 0,
    clump: params.clump ?? 0.6,
    groupPc: params.groupsize ?? 120,
    members: params.members ?? 10,
    ridge: params.sparkleridge ?? 2,
    slope: params.sparkleslope ?? 1.4,
    range: params.sparklerange ?? 40,
    rMax: params.sparkleedge ?? 16,
    heightPc: 60,
    floor: params.sparklefloor ?? 0,
    lift: params.sparklelift ?? 0,
    avoid: params.sparkleavoid ?? 0,
    bunch: params.sparklebunch ?? 0,
    bunchPc: params.sparklebunchsize ?? 400,
    bunchBright: params.sparklebunchbright ?? 0,
    // S107 (MW2): the places drawn through the density's envelope (armsSparkle.ts envelopePlace).
    direct: (params.sparkledirect ?? 0) >= 0.5,
    // S110 (A1): the gathered grain's gaps (armsSparkle.ts SparkleShape.gap).
    gap: params.sparklegap ?? 0,
    gapSoft: params.sparklegapsoft ?? 0.06,
    // S110 (A2): the level off a table (the cost fixed), and the field stars (armsSparkle.ts SparkleShape).
    table: params.sparkletable ?? 0,
    field: params.sparklefield ?? 0,
    fieldScale: params.sparklefieldscale ?? 4,
    fieldEdge: params.sparklefieldedge ?? 16,
    fieldDim: params.sparklefielddim ?? 0.3,
    // S117 (B): the field stars' own brightness law (0: as before).
    fieldSlope: params.sparklefieldslope ?? 0,
    fieldRange: params.sparklefieldrange ?? 0,
  };
}

/** Whether the sparkle reads the lanes (the shared map's R) at these parameters: only while it keeps off them. */
export const sparkleReadsLanes = (params: IllParams): boolean => (sparkleShape(params).avoid ?? 0) > 0;

/** The points as the layer draws them: scene positions, each point's weight and its radius (kpc). */
export interface SparklePoints {
  positions: Float32Array;
  weight: Float32Array;
  radius: Float32Array;
  /** S109 (A2, arms.sparklebarcream): each point's share of the bar's cream (absent: none). */
  cream?: Float32Array;
  /** S110 (A2): how many points at the end are field stars (always on the fine sprite); absent none. */
  field?: number;
}

/**
 * The sparkle's points for the arms' parameters on this frame: `lanes` the shared map's RGBA bytes as the layer reads
 * them (its R the lanes; ILL_MAP's size) or null where the sparkle does not read them or the map is not composed.
 * Null where nothing is drawn.
 */
export function sparklePoints(params: IllParams, frame: IllFrame | null, template: string | null, lanes: ArrayLike<number> | null): SparklePoints | null {
  const built = armMapFor(params, frame);
  const shape = sparkleShape(params);
  // S106: on the skeleton, the grain's density read across its ridges (skeleton.ts grainDensity) in place of the share.
  const skeleton = skeletonOn(params) ? armsSkeleton(frame, params) : null;
  const tail = params.skeltail ?? 0.05;
  const grainFade = params.skelgrainfade ?? 1.5;
  const grainSpread = params.skelgrainspread ?? 1;
  if (!built || shape.count <= 0) return null;
  const plane = lanes ? { data: lanes, width: ILL_MAP.width, height: ILL_MAP.height, rHi: built.grid.rHi } : null;
  const ridgeExact = skeleton ? (r: number, phi: number) => grainDensity(ridgeAt(skeleton, r, phi), tail, grainFade, grainSpread) : null;
  // S110 (A2, the cost): with the table on, the ridge read off it here - for the places and for the bar's cream alike
  // (each a read per point before) - and buildSparkle given the cheap read (its own table then not built).
  const tableOn = (shape.table ?? 0) > 0;
  const ridgeLevel = ridgeExact && tableOn ? tabulated(ridgeExact, Math.min(shape.rMax, built.grid.rHi)) : ridgeExact;
  if (ridgeExact && tableOn) shape.table = 0;
  // S109 (sparklebar): on the skeleton, a grain over the drawn bar too (its ellipse's profile, the bar light's own).
  const onBar = ridgeLevel ? barGrain(params, frame) : null;
  // S112 (A, the fans): a grain over each fan's whole width (skelfangrain of a crest's), its points brighter below.
  const fan = skeleton && ((params.skelfangrain ?? 0) > 0 || (params.skelfanbright ?? 0) > 0) ? fanOf(skeleton, params.skelfanturns ?? 0.3) : null;
  const fanWidth = Math.max(0.05, params.skelfanwidth ?? 0.6);
  const fanGrain = Math.min(1, Math.max(0, params.skelfangrain ?? 0));
  // S113 (A, the cost): with the table on, the bar's and the fans' grain - each read exactly at every proposal until
  // now (a pow and an exp, a mod and an exp) - laid into ONE table of their own beside the ridges' (their larger at each
  // corner), so a proposal costs two bilinear reads whatever is drawn at the bar's tips.
  const fanLevel = fan && fanGrain > 0 ? (r: number, phi: number) => fanGrain * fanAt(fan, fanWidth, r, phi) : null;
  const extraExact = onBar && fanLevel ? (r: number, phi: number) => Math.max(onBar(r, phi), fanLevel(r, phi)) : (onBar ?? fanLevel);
  const extra = extraExact && tableOn ? tabulated(extraExact, Math.min(shape.rMax, built.grid.rHi)) : extraExact;
  const levelOf = ridgeLevel && extra ? (r: number, phi: number) => Math.max(ridgeLevel(r, phi), extra(r, phi)) : ridgeLevel;
  // S108: the stream follows the generated galaxy (the frame's reroll, index.ts illSeeded; 0 for the template's own).
  const s = buildSparkle(built.map, built.grid, shape, (SPARKLE_SEED ^ hashString(template ?? "galaxy") ^ (frame?.header.illReroll ?? 0)) >>> 0, built.raw, plane, levelOf);
  if (s.radius.length === 0) return null;
  const fanBright = Math.max(0, params.skelfanbright ?? 0);
  if (fan && fanBright > 0) {
    const arms = s.radius.length - (s.field ?? 0);
    for (let i = 0; i < arms; i++) s.weight[i] *= 1 + fanBright * fanAt(fan, fanWidth, s.radius[i], s.azimuth[i]);
  }
  const out: SparklePoints = { positions: toScene(s.radius, s.azimuth, s.height), weight: s.weight, radius: s.radius };
  if (s.field) out.field = s.field;
  // S109 (A2): the bar's grain cream - a point's share is how far the bar's density outweighs the arms' there.
  const creamShare = Math.min(1, Math.max(0, params.sparklebarcream ?? 0));
  if (onBar && ridgeLevel && creamShare > 0) {
    const cream = new Float32Array(s.radius.length);
    for (let i = 0; i < cream.length; i++) {
      const b = onBar(s.radius[i], s.azimuth[i]);
      const r = ridgeLevel(s.radius[i], s.azimuth[i]);
      cream[i] = b + r > 1e-6 ? creamShare * Math.min(1, Math.max(0, (2 * b) / (b + r) - 0.5)) : 0;
    }
    out.cream = cream;
  }
  return out;
}

/**
 * The points a sparkle layer draws (S107, rule D1): those kept for its key, else the last that arrived - only if they
 * were built for the same galaxy (`galaxy`: the frame's token and the template); another galaxy's are never drawn.
 */
export function sparkleShown(
  held: SparklePoints | null | undefined,
  arrived: { galaxy: string; points: SparklePoints | null } | null,
  galaxy: string,
): SparklePoints | null {
  if (held !== undefined) return held;
  return arrived && arrived.galaxy === galaxy ? arrived.points : null;
}

/**
 * A string that moves exactly when sparklePoints' answer can (the layer's cache key): the frame's and the lanes' own
 * tokens (illMapClient.ts objectId), the template, and every parameter the build reads.
 */
export function sparkleKey(params: IllParams, frame: IllFrame | null, frameToken: number, template: string | null, lanesToken: string): string {
  const shape = sparkleShape(params);
  return JSON.stringify([
    frameToken,
    template,
    lanesToken,
    shape,
    // armMapFor's own key (arms.ts: its shape and the strength)
    JSON.stringify(shapeOf(params, frame)),
    params.strength ?? 1,
    skeletonOn(params) ? [JSON.stringify(skeletonParamsOf(params)), params.skeltail ?? 0.05, params.skelgrainfade ?? 1.5, params.skelgrainspread ?? 1] : null,
    // S109: the bar's grain (barGrain's inputs; the bar's own geometry is the frame's)
    (params.sparklebar ?? 0) > 0 ? [params.sparklebar, params.barsize ?? 1, params.barthin ?? 1, params.barsharp ?? 2] : null,
    // S109 (A2): the bar grain's cream
    (params.sparklebar ?? 0) > 0 && (params.sparklebarcream ?? 0) > 0 ? params.sparklebarcream : null,
    // S112 (A): the fans' grain
    skeletonOn(params) && ((params.skelfangrain ?? 0) > 0 || (params.skelfanbright ?? 0) > 0) ? [params.skelfangrain ?? 0, params.skelfanbright ?? 0, params.skelfanturns ?? 0.3, params.skelfanwidth ?? 0.6] : null,
  ]);
}

/**
 * S109: the sparkle's density over the drawn bar - sparklebar times the bar light's profile exp(-1.6 e^barsharp), e the
 * ellipse radius in the drawn bar's units (arms.ts illArmsBarE: the published half-length times barsize, the axis
 * ratio times barthin, the angle the lanes read); null at 0 or without a bar.
 */
export function barGrain(params: IllParams, frame: IllFrame | null): ((r: number, phi: number) => number) | null {
  const share = params.sparklebar ?? 0;
  const bar = barOf(frame);
  if (!(share > 0) || !bar) return null;
  const a = bar.halfLength * (params.barsize ?? 1);
  const b = a * bar.axisRatio * (params.barthin ?? 1);
  const sharp = params.barsharp ?? 2;
  const c = Math.cos(bar.angle);
  const s = Math.sin(bar.angle);
  return (r, phi) => {
    const x = r * Math.cos(phi);
    const y = r * Math.sin(phi);
    const e = Math.hypot((x * c + y * s) / a, (y * c - x * s) / b);
    return share * Math.exp(-1.6 * Math.pow(e, sharp));
  };
}
