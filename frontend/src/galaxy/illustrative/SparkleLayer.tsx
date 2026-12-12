// The arms' sparkle's drawing (BUILD_VIII row 108): armsSparkle.ts's points through FluxPoints, on the knots' gain (the
// field's scale and exposure), dimmed by the march's dust as the knots are. The buffers are built once per (arm map,
// shaping values, template), never per frame. Loaded lazily by arms.ts.
//
// S106 (the Milky Way's grain): the points are drawn in two tiers - the fine grain on the small sprite and the
// brightest share (`sparklebig`) on a larger one (`sparklebigsize`) - so the arms' grain has sizes, not one dot.
// A share of 0 draws every point on the small sprite, as S105 did.

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DataTexture, type Group, LinearFilter, RGBAFormat, UnsignedByteType } from "three";
import { FluxPoints, type PointDust } from "../FluxPoints";
import type { SpritePsf } from "../psf";
import { shapeOf } from "./arms";
import { haloProfile, haloSteps, spacedTop, sparkleFlux, sparkleTiers, tealTint, tierIndices, topTier, unlifted } from "./armsSparkle";
import { grazeWeight } from "./base";
import { ILL_AFTER_BLOOM, ILL_MAP, type IllLayerProps } from "./feature";
import { illFieldDrawn, objectToken, requestSparkle, setSparkleDrawnFor, sparkleHeld } from "./illMapClient";
import { illChannelCurrent } from "./index";
import { grazePair } from "./sky";
import { type SparklePoints, sparkleKey, sparkleReadsLanes, sparkleShown } from "./sparkleJob";

/** The sparkle's blue-white at full share (over the white point). */
const SPARKLE_BLUE: readonly [number, number, number] = [0.72, 0.98, 1.2];
/** S107: the sparkle's cyan-teal, mixed into the blue-white by the arms' `cyan` share. */
const SPARKLE_CYAN: readonly [number, number, number] = [0.66, 1.1, 1.16];
/** S109 (A2): the bar's grain colour (arms.sparklebarcream), a warm cream-white. */
const BAR_CREAM: readonly [number, number, number] = [1.18, 1.0, 0.72];
/** S110 (A1, arms.sparklelav): the fine grain's lavender-white, the goal's disc grain. */
const SPARKLE_LAV: readonly [number, number, number] = [0.97, 0.95, 1.12];

/** S120 (A): the standout stars' sprites, by (size, glow): white, alpha the halo profile, the core's sigma 0.6 px. */
const haloSprites = new Map<string, SpritePsf>();
// S120 (second pass): `coreShare` above 0 sets the core's sigma as that share of the half side and the glow's width
// to 1.6 times it (a tight glow that scales with the step's sprite); 0 the first pass's fixed 0.6 px core.
function haloSprite(size: number, halo: number, coreShare = 0): SpritePsf {
  const key = `${size.toFixed(2)}:${halo.toFixed(3)}:${coreShare.toFixed(3)}`;
  let psf = haloSprites.get(key);
  if (psf) return psf;
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  const core = coreShare > 0 ? coreShare : Math.min(0.3, 0.6 / Math.max(0.5, size / 2));
  const wing = coreShare > 0 ? 1.6 * coreShare : HALO_WING;
  let sum = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2);
      const a = Math.round(255 * haloProfile(r, halo, core, wing));
      const p = 4 * (y * n + x);
      data[p] = 255;
      data[p + 1] = 255;
      data[p + 2] = 255;
      data[p + 3] = a;
      sum += a / 255;
    }
  }
  const texture = new DataTexture(data, n, n, RGBAFormat, UnsignedByteType);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  const mean = sum / (n * n);
  psf = { texture, size, alphaTest: 0, mean: [mean, mean, mean] };
  haloSprites.set(key, psf);
  return psf;
}
/** The standout stars' glow width, a share of the sprite's half side. */
const HALO_WING = 0.3;

/** The members `idx` of a flat buffer of `width` values per point. */
function pick(values: Float32Array, idx: Uint32Array, width: number): Float32Array {
  const out = new Float32Array(idx.length * width);
  for (let k = 0; k < idx.length; k++) for (let c = 0; c < width; c++) out[k * width + c] = values[idx[k] * width + c];
  return out;
}

/** The shared map's texture as the layer reads it: its RGBA bytes and the planes it was composed from (index.ts). */
type MapTexture = { image?: { data?: ArrayLike<number>; width?: number; height?: number }; userData?: { illPlanes?: (Uint8Array | null)[] } };

export default function ArmsSparkle({ params, runtime, context, knotsGain, dust }: IllLayerProps) {
  // S107: the points are built by the map worker (sparkleJob.ts, illMapClient.ts requestSparkle) - the same build the
  // layer made here, moved off the main thread - keyed on exactly what it reads: the frame, the arms' parameters and,
  // while the sparkle keeps off the lanes (S106), the lanes' own plane in the composed map (not the map's texture, which
  // moves with any channel). The last points stay drawn until the new ones arrive.
  const mapTex = sparkleReadsLanes(params) ? ((runtime as { uniforms?: Record<string, { value: unknown }> }).uniforms?.illMapTex?.value as MapTexture | undefined) : undefined;
  const img = mapTex?.image;
  const composed = !!img?.data && img.width === ILL_MAP.width && img.height === ILL_MAP.height;
  const lanesPlane = composed ? (mapTex?.userData?.illPlanes?.[0] ?? null) : null;
  const key = sparkleKey(params, context.frame, objectToken(context.frame), context.template, composed ? (lanesPlane ? `plane:${objectToken(lanesPlane)}` : "zeros") : "none");
  // The galaxy the points are for (rule D1): the last points stay drawn only on the same galaxy (a slider's move).
  const galaxy = `${objectToken(context.frame)}:${context.template}`;
  const [arrived, setArrived] = useState<{ key: string; galaxy: string; points: SparklePoints | null } | null>(null);
  const held = sparkleHeld(key);
  // While the lanes' plane for the parameters drawn is still being built, nothing is asked: the points for the new
  // lanes are built once, when it is in the map (not first over the previous lanes, as the layer did before).
  const lanesReady = !sparkleReadsLanes(params) || illChannelCurrent(mapTex ?? null, 0, context);
  useEffect(() => {
    if (held !== undefined || !lanesReady) return;
    const lanes = composed ? { plane: lanesPlane, rgba: img!.data! } : null;
    return requestSparkle(key, params, context, lanes, (points) => setArrived({ key, galaxy, points }));
  }, [key, lanesReady]); // eslint-disable-line react-hooks/exhaustive-deps -- the key names every input
  const points = sparkleShown(held, arrived, galaxy);
  // The probe's check of rule D1: the template these points were built for.
  const [owner] = useState(() => ({}));
  const shownFor = points ? context.template : null;
  // S107 (MW2, rule D1): drawn only while the field drawn is their galaxy, read at each frame before the render (the
  // canvas's own tree commits after GalaxyTab's: for a frame after a template switch it still held the last galaxy's
  // points while the field and the map were already the new one's). No view reporting a field (vitest): drawn.
  const showNow = useCallback(() => {
    const field = illFieldDrawn();
    return shownFor !== null && (field === undefined || field === shownFor);
  }, [shownFor]);
  const group = useRef<Group>(null);
  // S116 (B2, arms.sparklegraze): the points' light handed over toward edge-on as the field's veils are (base.ts
  // grazeWeight at the runtime's illGrazeAt), on the camera's sight line to the centre; stepped by 1/64 so a still
  // camera sets it once. 1 from face-on to base.grazeFrom: nothing moves there.
  const camera = useThree((s) => s.camera);
  const grazeShare = Math.min(1, Math.max(0, params.sparklegraze ?? 0));
  const [graze, setGraze] = useState(1);
  useFrame(() => {
    let g = 1;
    if (grazeShare > 0) {
      const p = camera.position;
      const len = Math.hypot(p.x, p.y, p.z);
      const angle = len > 0 ? (Math.acos(Math.min(1, Math.abs(p.y) / len)) * 180) / Math.PI : 0;
      const [from, to] = grazePair((runtime as { uniforms?: Record<string, { value: unknown }> } | null)?.uniforms?.illGrazeAt?.value);
      if (to > 0) g = 1 - grazeShare * (1 - grazeWeight(angle, (from * 180) / Math.PI, (to * 180) / Math.PI));
      g = Math.round(g * 64) / 64;
    }
    if (g !== graze) setGraze(g);
    if (group.current) {
      group.current.visible = showNow() && g > 0;
      // S120 (A, second pass, arms.sparklehugeafter): the glowing stars' objects on the after-bloom bit (afterBloom.ts),
      // every other tier's on layer 0 as before; set each frame (a few objects) so a newly mounted points object follows.
      for (const child of group.current.children) {
        const after = !!child.userData?.illAfterBloom;
        child.traverse((o) => {
          if (after ? !o.layers.isEnabled(ILL_AFTER_BLOOM) || o.layers.isEnabled(0) : !o.layers.isEnabled(0)) o.layers.set(after ? ILL_AFTER_BLOOM : 0);
        });
      }
    }
  });
  useLayoutEffect(() => {
    setSparkleDrawnFor(owner, shownFor === null ? null : () => (showNow() ? shownFor : null));
    return () => setSparkleDrawnFor(owner, null);
  }, [owner, shownFor, showNow]);
  // S117 (B): the per-point edge-on fade (points.ts illPointsGraze): a runtime of this layer's own with the uniform
  // added beside the shared ones (as CloudsLayer's lift), made once per runtime.
  const grazed = useMemo(() => {
    const r = runtime as unknown as { glsl: string; uniforms: Record<string, { value: unknown }>; version: number };
    return r && r.uniforms ? { ...r, uniforms: { ...r.uniforms, illPointsGraze: { value: [0, 0, 0, 0] as number[] } } } : r;
  }, [runtime]);
  if (grazed && grazed.uniforms) {
    const gr = Math.max(0.1, params.sparklegrazer ?? 4);
    grazed.uniforms.illPointsGraze.value = [Math.min(1, Math.max(0, params.sparklegrazein ?? 0)), Math.min(1, Math.max(0, params.sparklegrazeout ?? 0)), 0.6 * gr, gr];
  }
  const blue = params.sparkleblue ?? 0.7;
  const cyan = Math.min(1, Math.max(0, params.cyan ?? 0));
  const base = params.sparklegain ?? 2e4;
  const start = shapeOf(params, context.frame).start;
  const h = context.frame?.header.scalars.thin_disc_scale_length;
  const scale = (typeof h === "number" && h > 0 ? h : 2.5) * (params.sparklefall ?? 1);
  const flux = useMemo(() => {
    if (!points) return null;
    const c = SPARKLE_BLUE.map((v, k) => 1 + (v + (SPARKLE_CYAN[k] - v) * cyan - 1) * blue) as [number, number, number];
    const f = sparkleFlux(points.weight, points.radius, base, c, start, scale);
    // S109 (A2): the bar's points toward its cream (the same light: the colour's luminance kept).
    const cream = points.cream;
    if (cream) {
      const lc = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
      const lk = 0.3 * BAR_CREAM[0] + 0.59 * BAR_CREAM[1] + 0.11 * BAR_CREAM[2];
      const k = BAR_CREAM.map((v, ch) => (v * lc) / lk / c[ch]);
      for (let i = 0; i < cream.length; i++) {
        const t = cream[i];
        if (t > 0) for (let ch = 0; ch < 3; ch++) f[3 * i + ch] *= 1 + (k[ch] - 1) * t;
      }
    }
    return f;
  }, [points, blue, cyan, base, start, scale]);
  const bigShare = params.sparklebig ?? 0;
  // S110 (A1): the fine tier's colour toward the goal's lavender-white by this share (its luminance kept); the bright
  // tier - the clumps' cores - keeps the blue-white.
  const lav = Math.min(1, Math.max(0, params.sparklelav ?? 0));
  const teal = Math.min(1, Math.max(0, params.sparkleteal ?? 0));
  const fieldBig = Math.min(0.5, Math.max(0, params.sparklefieldbig ?? 0));
  const hugeShare = Math.min(0.5, Math.max(0, params.sparklehuge ?? 0));
  const hugeGain = Math.max(0, params.sparklehugegain ?? 1);
  const tealSize = (params.sparkletealsize ?? 400) / 1000;
  const hugeSpace = Math.max(0, params.sparklehugespace ?? 0);
  const bunchBright = Math.max(0, params.sparklebunchbright ?? 0);
  const bunchPc = params.sparklebunchsize ?? 400;
  const tiers = useMemo(() => {
    if (!points || !flux) return null;
    // S110 (A2): the field stars (the buffers' last `field` points) always on the fine sprite, and not counted in the
    // bright share (the arms' bright tier is as it was without them).
    const nField = points.field ?? 0;
    const t = nField > 0 ? new Uint8Array(points.weight.length) : sparkleTiers(points.weight, bigShare);
    if (nField > 0) t.set(sparkleTiers(points.weight.subarray(0, points.weight.length - nField), bigShare));
    // S117 (B, arms.sparklefieldbig): the brightest share of the field stars on the bright sprite (a few larger stars
    // among the fine ones); 0 every field star on the fine sprite, as before.
    if (nField > 0 && fieldBig > 0) {
      const ft = sparkleTiers(points.weight.subarray(points.weight.length - nField), fieldBig);
      const at = points.weight.length - nField;
      for (let i = 0; i < nField; i++) if (ft[i]) t[at + i] = 1;
    }
    // S115 (A): the very brightest share of the arms' points a third tier (white, its own sprite, gain and cap).
    // S120 (A, second pass, arms.sparklehugespace): chosen by the brightness before the bunches' lift and spread.
    const nArms = points.weight.length - nField;
    if (hugeSpace > 0) spacedTop(t, unlifted(points.weight, points.positions, nArms, bunchBright, bunchPc), nArms, hugeShare, points.positions, hugeSpace);
    else topTier(t, points.weight, nArms, hugeShare);
    return [0, 1, 2].map((tier) => {
      const idx = tierIndices(t, tier);
      if (idx.length === 0) return null;
      const f = pick(flux, idx, 3);
      if (tier === 2) {
        // White (the flux's own luminance), times the tier's gain; no lavender, no turquoise.
        for (let i = 0; i < idx.length; i++) {
          const l = (0.3 * f[3 * i] + 0.59 * f[3 * i + 1] + 0.11 * f[3 * i + 2]) * hugeGain;
          f[3 * i] = l;
          f[3 * i + 1] = l;
          f[3 * i + 2] = l;
        }
        return { positions: pick(points.positions, idx, 3), flux: f, weight: pick(points.weight, idx, 1) };
      }
      if (tier === 0 && lav > 0) {
        const c = SPARKLE_BLUE.map((v, k) => 1 + (v + (SPARKLE_CYAN[k] - v) * cyan - 1) * blue);
        const lc = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
        const ll = 0.3 * SPARKLE_LAV[0] + 0.59 * SPARKLE_LAV[1] + 0.11 * SPARKLE_LAV[2];
        const k = SPARKLE_LAV.map((v, ch) => 1 + ((v * lc) / ll / c[ch] - 1) * lav);
        for (let i = 0; i < idx.length; i++) for (let ch = 0; ch < 3; ch++) f[3 * i + ch] *= k[ch];
      }
      const pos = pick(points.positions, idx, 3);
      // S113 (A): clouds of turquoise points in the grain (both tiers), each point's light kept.
      if (teal > 0) tealTint(f, pos, teal, tealSize, context.frame?.header.illReroll ?? 0);
      return { positions: pos, flux: f };
    });
  }, [points, flux, bigShare, fieldBig, hugeShare, hugeGain, lav, blue, cyan, teal, tealSize, hugeSpace, bunchBright, bunchPc]); // eslint-disable-line react-hooks/exhaustive-deps -- the points are the frame's
  // S120 (A, arms.sparklehugehalo): the brightest tier split into brightness steps, each its own sprite (made once).
  const halo = Math.min(1, Math.max(0, params.sparklehugehalo ?? 0));
  const haloStepCount = Math.max(1, Math.round(params.sparklehugesteps ?? 3));
  const haloGrow = Math.min(1, Math.max(0.1, params.sparklehugegrow ?? 0.5));
  const hugeSize = params.sparklehugesize ?? 4;
  const hugeCore = Math.min(0.5, Math.max(0, params.sparklehugecore ?? 0));
  const hugeAfter = (params.sparklehugeafter ?? 0) >= 0.5;
  const haloDrawn = useMemo(() => {
    const huge = tiers?.[2] as { positions: Float32Array; flux: Float32Array; weight?: Float32Array } | null | undefined;
    if (!(halo > 0) || !huge?.weight) return null;
    const out: { positions: Float32Array; flux: Float32Array; size: number; psf: SpritePsf }[] = [];
    haloSteps(Uint32Array.from(huge.weight.keys()), huge.weight, haloStepCount).forEach((idx, s) => {
      if (idx.length === 0) return;
      const size = hugeSize * (haloStepCount > 1 ? haloGrow + ((1 - haloGrow) * s) / (haloStepCount - 1) : 1);
      out.push({ positions: pick(huge.positions, idx, 3), flux: pick(huge.flux, idx, 3), size, psf: haloSprite(size, halo, hugeCore) });
    });
    return out;
  }, [tiers, halo, haloStepCount, haloGrow, hugeSize, hugeCore]);
  if (!tiers) return null;
  const sizes =[params.sparklesize ?? 1.5, params.sparklebigsize ?? 3, params.sparklehugesize ?? 4];
  const caps = [params.sparklecap ?? 0, params.sparklecap ?? 0, (params.sparklehugecap ?? 0) > 0 ? (params.sparklehugecap as number) : (params.sparklecap ?? 0)];
  // S120 (A, arms.sparklehugehalo): the brightest tier as standout stars - each brightness step on its own sprite of a
  // sharp core and a soft glow, the brighter steps larger (haloSteps); 0 the tier as S115 drew it.
  const drawn: ({ positions: Float32Array; flux: Float32Array; size: number; cap: number; psf: SpritePsf | null; after?: boolean } | null)[] = tiers.map((t, i) =>
    t ? { positions: t.positions, flux: t.flux, size: sizes[i], cap: caps[i], psf: null } : null,
  );
  if (haloDrawn) {
    drawn[2] = null;
    for (const d of haloDrawn) drawn.push({ ...d, cap: caps[2], after: hugeAfter });
  }
  return (
    <group ref={group} visible={showNow() && graze > 0}>
      {drawn.map((t, i) =>
        t ? (
          <group key={i} userData={t.after ? { illAfterBloom: true } : undefined}>
          <FluxPoints
            key={i}
            positions={t.positions}
            flux={t.flux}
            gain={graze === 1 ? knotsGain : knotsGain * graze}
            psf={t.psf}
            spriteSize={t.size}
            illCap={t.cap}
            dust={(dust as PointDust | null) ?? null}
            ill={grazed as never}
          />
          </group>
        ) : null,
      )}
    </group>
  );
}
