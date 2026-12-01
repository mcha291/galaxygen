// The bright stars' drawing (S113, lane D; brights.ts): the sharp sparks' material (sharpSparks.ts) on the after-bloom
// bit, placed along the arm skeleton. Built once per (frame, skeleton, shaping values), never per frame.

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type PerspectiveCamera, type ShaderMaterial, Vector2 } from "three";
import type { PointDust } from "../FluxPoints";
import { toScene } from "../positions";
import { placeBrights } from "./brights";
import { currentSkeleton, skeletonKey } from "./armsSkeleton";
import type { IllLayerProps } from "./feature";
import { sharpPoints, sparkFlux, updateSharp } from "./sharpSparks";

const SIZE_AT = 1024;
const BUFFER = new Vector2();

export default function BrightsLayer({ params, runtime, context, knotsGain, dust }: IllLayerProps) {
  const frame = context.frame;
  const skelSeed = context.paramsOf?.("arms").skelseed ?? 0;
  const key = JSON.stringify([skeletonKey(context), params.count, params.spread, params.from, params.to, params.slope, params.range, params.seed, params.gain, params.warm, skelSeed]);
  const points = useMemo(() => {
    if (!frame || (params.count ?? 0) <= 0) return null;
    const s = placeBrights(currentSkeleton(context), params, skelSeed);
    const n = s.weight.length;
    if (n === 0) return null;
    // sparkFlux reads face-on x, y for its fall-off (none here) and the weights.
    const x = new Float32Array(n);
    const y = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      x[i] = s.radius[i] * Math.cos(s.azimuth[i]);
      y[i] = s.radius[i] * Math.sin(s.azimuth[i]);
    }
    const flux = sparkFlux({ x, y, weight: s.weight }, params.gain ?? 3e7, params.warm ?? 0.1, (params.seed ?? 1) + 7 * skelSeed, () => 1);
    return sharpPoints(toScene(s.radius, s.azimuth, new Float32Array(n)), flux, runtime);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, key, runtime]);
  useEffect(() => () => {
    if (!points) return;
    points.geometry.dispose();
    (points.material as ShaderMaterial).dispose();
  }, [points]);
  const gl = useThree((s) => s.gl);
  const latest = useRef({ params, knotsGain, dust });
  latest.current = { params, knotsGain, dust };
  useFrame(({ camera }) => {
    if (!points) return;
    const { params: p, knotsGain: g, dust: d } = latest.current;
    const buffer = gl.getDrawingBufferSize(BUFFER);
    updateSharp(
      points,
      { bufferX: buffer.x, bufferY: buffer.y, fov: (camera as PerspectiveCamera).fov ?? 45, gain: g, dust: (d as PointDust | null) ?? null },
      { core: p.core ?? 0.6, halo: 0, cross: 0, px: buffer.y / SIZE_AT, veil: p.veil ?? 0.5, tint: 0, fade: p.fade ?? 4 },
    );
  });
  return points ? <primitive object={points} /> : null;
}
