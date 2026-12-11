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

/**
 * S118 (C): the glint's own drawing - the sharp sparks' vertex with its sprite grown to hold rays of `brightRay` px, and
 * a fragment whose four thin rays fall off over that length (the sparks' own fragment's rays are about a core long). The
 * core and its light are the sparks' unchanged; with no glint (cross 0) the sprite and the picture are as before.
 */
const REACH = "float reach = (sparkHalo > 0.0 || sparkCross > 0.0) ? 6.0 * sigma + 2.0 * sparkPx : 3.0 * sigma;";
const REACH_RAY = "float reach = sparkCross > 0.0 ? max(6.0 * sigma, 4.0 * brightRay) + 2.0 * sparkPx : 3.0 * sigma;";
export function glintVertex(vertex: string): string {
  if (!vertex.includes(REACH)) throw new Error("bright stars: the sharp sparks' reach line has moved");
  return `uniform float brightRay;
${vertex.replace(REACH, REACH_RAY)}`;
}
export const GLINT_FRAGMENT = /* glsl */ `
  uniform float sparkCross;
  uniform float brightRay;
  varying vec3 vSparkColour;
  varying float vSparkSigma;
  varying float vSparkHalf;
  void main() {
    vec2 d = (gl_PointCoord - 0.5) * 2.0 * vSparkHalf;
    float s2 = vSparkSigma * vSparkSigma;
    float core = exp(-0.5 * dot(d, d) / s2);
    float edge = 1.0 - smoothstep(0.6 * vSparkHalf, vSparkHalf, length(d));
    float w = 0.25 * s2;
    float rays = exp(-0.5 * d.y * d.y / w) * exp(-abs(d.x) / brightRay) + exp(-0.5 * d.x * d.x / w) * exp(-abs(d.y) / brightRay);
    gl_FragColor = vec4(vSparkColour * (core + sparkCross * 0.25 * rays * edge), 1.0);
  }
`;

const SIZE_AT = 1024;
const BUFFER = new Vector2();

export default function BrightsLayer({ params, runtime, context, knotsGain, dust }: IllLayerProps) {
  const frame = context.frame;
  const skelSeed = context.paramsOf?.("arms").skelseed ?? 0;
  const key = JSON.stringify([skeletonKey(context), params.count, params.spread, params.from, params.to, params.slope, params.range, params.seed, params.gain, params.warm, params.heart, params.lean, params.field, params.fieldScale, params.fieldDim, (params.cross ?? 0) > 0, skelSeed]);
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
    const object = sharpPoints(toScene(s.radius, s.azimuth, new Float32Array(n)), flux, runtime);
    if ((params.cross ?? 0) > 0) {
      const material = object.material as ShaderMaterial;
      material.uniforms.brightRay = { value: 1.2 };
      material.vertexShader = glintVertex(material.vertexShader);
      material.fragmentShader = GLINT_FRAGMENT;
    }
    return object;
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
      { core: p.core ?? 0.6, halo: 0, cross: p.cross ?? 0, px: buffer.y / SIZE_AT, veil: p.veil ?? 0.5, tint: 0, fade: p.fade ?? 4 },
    );
    const ray = (points.material as ShaderMaterial).uniforms.brightRay;
    if (ray) ray.value = Math.max(0.1, (p.ray ?? 1.2) * (buffer.y / SIZE_AT));
  });
  return points ? <primitive object={points} /> : null;
}
