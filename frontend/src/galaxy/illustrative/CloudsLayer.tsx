// The star clouds' drawing (S106, builder C): flocClouds.ts's points through FluxPoints, on the knots' gain (the
// field's scale and exposure), dimmed by the march's dust as the knots are. Built once per (frame, shaping values),
// never per frame. Loaded lazily by floc.ts (FluxPoints imports the registry).

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type PerspectiveCamera, type ShaderMaterial, Vector2 } from "three";
import { FluxPoints, type PointDust } from "../FluxPoints";
import { toScene } from "../positions";
import { cloudShapeOf, cloudThin, shapeOf, sparkFallOf } from "./floc";
import { buildClouds, buildSparks, cloudDensity, cloudFlux } from "./flocClouds";
import { geometryOf } from "./flocMap";
import { FLOC_VIEW } from "./flocShine";
import { type IllLayerProps, illMeasure, illNow } from "./feature";
import { placeSparks, sharpPoints as sharpSparkPoints, sparkFlux as sharpFlux, updateSharp } from "./sharpSparks";

/** The frame side the sharp sparks' sizes are given at, px (as the sky's stars). */
const SPARK_SIZE_AT = 1024;
const SPARK_BUFFER = new Vector2();

/**
 * S112 (C): the view's pixel for the light's detail limit (flocShine.ts illFlocPx) - the tangent of one pixel's angle,
 * from the lens and the canvas. Written in place (the march holds the array); a change moves the runtime's version,
 * which the march's settings key reads, so the field is drawn again at the new limit.
 */
function useFlocView(runtime: IllLayerProps["runtime"]) {
  useFrame(({ camera, gl }) => {
    const fov = (camera as { fov?: number }).fov;
    const tall = gl.getDrawingBufferSize(VIEW_BUFFER).y;
    if (typeof fov !== "number" || !(fov > 0) || !(tall > 0)) return;
    const pixel = (2 * Math.tan((fov * Math.PI) / 360)) / tall;
    if (Math.abs(pixel - FLOC_VIEW[0]) <= 1e-3 * pixel) return;
    FLOC_VIEW[0] = pixel;
    (runtime as { version: number }).version += 1;
  });
}
const VIEW_BUFFER = new Vector2();

export default function CloudsLayer({ params, runtime, context, knotsGain, dust }: IllLayerProps) {
  useFlocView(runtime);
  const shape = shapeOf(params);
  const cloud = cloudShapeOf(params);
  // S109 (B2): the clouds thinned by the disc's fall-off (floc.ts cloudThin), its values in the key.
  const thinned = cloudThin(params);
  const shapeKey = JSON.stringify([shape, cloud, thinned.key]);
  const frame = context.frame;
  const points = useMemo(() => {
    if (!frame || cloud.count <= 0 || shape.style < 0.5) return null;
    const started = illNow();
    const c = buildClouds(geometryOf(frame), shape, cloud, thinned.thin);
    illMeasure("clouds", started);
    if (c.weight.length === 0) return null;
    const n = c.weight.length;
    const radius = new Float32Array(n);
    const azimuth = new Float32Array(n);
    const height = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      radius[i] = Math.hypot(c.x[i], c.y[i]);
      const phi = Math.atan2(c.y[i], c.x[i]);
      azimuth[i] = phi < 0 ? phi + 2 * Math.PI : phi;
      height[i] = 0;
    }
    return { clouds: c, positions: toScene(radius, azimuth, height) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, shapeKey]);
  const base = params.cloudGain ?? 3000;
  const blue = params.cloudBlue ?? 1;
  const warmR = params.cloudWarmR ?? 5;
  const flux = useMemo(() => (points ? cloudFlux(points.clouds, base, blue, warmR) : null), [points, base, blue, warmR]);
  // S108 (the grazing handover; pointsPlace.ts): the clouds lie in the midplane; toward edge-on FluxPoints lifts them
  // by the base's point-layer height through a uniform of this material's own (illPointsLift) beside the shared ones,
  // so they are a thin lit layer, not a line. The runtime handed on is made once per runtime (its uniforms shared).
  const lifted = useMemo(() => {
    const r = runtime as unknown as { glsl: string; uniforms: Record<string, { value: unknown }>; version: number };
    return { ...r, uniforms: { ...r.uniforms, illPointsLift: { value: 0 } } };
  }, [runtime]);
  lifted.uniforms.illPointsLift.value = context.paramsOf?.("base").pointHeight ?? 0;
  // S110 (B2): the sparks (flocClouds.ts buildSparks), single sharp points, built once per their shaping values.
  const spark = {
    count: params.sparkCount ?? 0, from: params.sparkFrom ?? 5, to: params.sparkTo ?? 12, inner: params.sparkInner ?? 0.15,
    slope: params.sparkSlope ?? 1.2, range: params.sparkRange ?? 30, seed: params.seed ?? 11,
  };
  const sparkKey = JSON.stringify(spark);
  const sparks = useMemo(() => {
    if (spark.count <= 0 || shape.style < 0.5 || (params.sparkSharp ?? 0) >= 0.5) return null;
    const s = buildSparks(spark);
    const n = s.weight.length;
    const radius = new Float32Array(n);
    const azimuth = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      radius[i] = Math.hypot(s.x[i], s.y[i]);
      const phi = Math.atan2(s.y[i], s.x[i]);
      azimuth[i] = phi < 0 ? phi + 2 * Math.PI : phi;
    }
    return { s, positions: toScene(radius, azimuth, new Float32Array(n)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sparkKey, shape.style, params.sparkSharp]);
  const sparkGain = params.sparkGain ?? 30000;
  // S111 (B), S112 (D): sparkSharp 1 draws the sparks as sharp cores after the bloom (sharpSparks.ts), not through FluxPoints.
  const sharp = (params.sparkSharp ?? 0) >= 0.5;
  const sparkFlux = useMemo(() => (sparks && !sharp ? cloudFlux({ ...sparks.s, groups: [] }, sparkGain, blue, warmR) : null), [sparks, sharp, sparkGain, blue, warmR]);
  // S112 (D; sharpSparks.ts): the sharp sparks drawn after the bloom, placed by the star clouds' density, their light a
  // star's (L_sun times the knots' gain: the exposure), dimmed by the dust and the ink in front of them. Their colours:
  // blue-white, a share warm (sparkWarm), times the disc's fall-off (the points' share), times the faintest's light.
  const fallKey = JSON.stringify(sparkFallOf(params).key);
  const place = { ...spark, hug: params.sparkHug ?? 1, lean: params.sparkLean ?? 0, group: params.sparkGroup ?? 1, groupSize: params.sparkGroupSize ?? 0.1 };
  const placeKey = JSON.stringify([place, shape, cloud]);
  const sharpPoints = useMemo(() => {
    if (!sharp || !frame || place.count <= 0 || shape.style < 0.5) return null;
    const s = placeSparks(place, cloudDensity(geometryOf(frame), shape, cloud));
    const n = s.weight.length;
    if (n === 0) return null;
    const radius = new Float32Array(n);
    const azimuth = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      radius[i] = Math.hypot(s.x[i], s.y[i]);
      const phi = Math.atan2(s.y[i], s.x[i]);
      azimuth[i] = phi < 0 ? phi + 2 * Math.PI : phi;
    }
    const flux = sharpFlux(s, sparkGain, params.sparkWarm ?? 0.1, place.seed, sparkFallOf(params).at);
    return sharpSparkPoints(toScene(radius, azimuth, new Float32Array(n)), flux, runtime);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharp, frame, placeKey, sparkGain, params.sparkWarm, fallKey, runtime]);
  useEffect(() => () => {
    if (!sharpPoints) return;
    sharpPoints.geometry.dispose();
    (sharpPoints.material as ShaderMaterial).dispose();
  }, [sharpPoints]);
  const gl = useThree((s) => s.gl);
  const latest = useRef({ params, knotsGain, dust });
  latest.current = { params, knotsGain, dust };
  useFrame(({ camera }) => {
    if (!sharpPoints) return;
    const { params: p, knotsGain: g, dust: d } = latest.current;
    const buffer = gl.getDrawingBufferSize(SPARK_BUFFER);
    updateSharp(
      sharpPoints,
      { bufferX: buffer.x, bufferY: buffer.y, fov: (camera as PerspectiveCamera).fov ?? 45, gain: g, dust: (d as PointDust | null) ?? null },
      { core: p.sparkCore ?? 0.6, halo: p.sparkHalo ?? 0, cross: p.sparkCross ?? 0, px: buffer.y / SPARK_SIZE_AT, veil: p.sparkVeil ?? 1 },
    );
  });
  if ((!points || !flux) && !(sparks && sparkFlux) && !sharpPoints) return null;
  return (
    <>
      {points && flux && (
        <FluxPoints
          positions={points.positions}
          flux={flux}
          gain={knotsGain}
          psf={null}
          spriteSize={params.cloudSize ?? 1.5}
          dust={(dust as PointDust | null) ?? null}
          ill={lifted as never}
          illCap={params.cloudCap ?? 0}
        />
      )}
      {sparks && sparkFlux && (
        <FluxPoints
          positions={sparks.positions}
          flux={sparkFlux}
          gain={knotsGain}
          psf={null}
          spriteSize={params.sparkSize ?? 0.8}
          dust={(dust as PointDust | null) ?? null}
          ill={lifted as never}
          illCap={params.sparkCap ?? 0}
        />
      )}
      {sharpPoints && <primitive object={sharpPoints} />}
    </>
  );
}
