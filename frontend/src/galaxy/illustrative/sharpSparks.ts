// The sharp sparks (S112, lane D; S111's sparks mended): about a hundred single bright points over NGC 4414's star clouds,
// drawn by the pass after the bloom (afterBloom.ts, the layer bit ILL_AFTER_BLOOM) so each stays a core of a pixel or two.
//
// Their light is a star's as FluxPoints computes it: each spark a luminosity (L_sun over the white point, per channel)
// times the field's gain (the knots' gain: the field's scale and the exposure) over the sky's area a pixel covers at the
// point (flux.ts pixelArea), dimmed by the dust between it and the camera through FluxPoints' own dustTo - the published
// rings, scatter, clouds and gas map, and the layer's A_V (illDustAv) - in the very text FluxPoints draws with (its
// patched vertex shader, its main renamed and this file's put after it), and by the layer's ink veil read at the spark's
// own midplane place (a spark in a lane is dimmed as the field there is; `sparkVeil` the share). That whole light is
// spread over a gaussian core of `sparkCore` px normalised over the pixels it covers, so a point carries its light at any
// sub-pixel place; a faint halo and a four-ray cross may be added. They fade with the grazing handover (illGraze).
//
// Where they lie (placeSparks): drawn by the star clouds' own density (flocClouds.ts cloudDensity: bright light, thin
// dust, the outer disc, the rich sectors), so they hang on the clouds and follow them, most in the zone [from, to] kpc,
// the share `inner` over the inner disc; the seed is floc's (a reroll moves them).

import { AdditiveBlending, BufferAttribute, BufferGeometry, DataTexture, Points, RGBAFormat, ShaderMaterial, UnsignedByteType, Vector2, Vector3 } from "three";

import { FLUX_POINTS_SHADER, GAS_SCALARS, GAS_TEXTURES, type PointDust } from "../FluxPoints";
import { ILL_AFTER_BLOOM } from "./feature";
import { type IllRuntime, illTrack, illustrativePointsVertex } from "./index";
import { flocKey, flocRandom } from "./flocMap";

/** The spark's own uniforms and its main, after FluxPoints' patched vertex text (its main renamed, never called). */
const SHARP_MAIN = /* glsl */ `
  uniform float sparkCore;
  uniform float sparkHalo;
  uniform float sparkCross;
  uniform float sparkPx;
  uniform float sparkVeil;
  uniform float sparkTint;
  uniform float sparkFade;
  varying vec3 vSparkColour;
  varying float vSparkSigma;
  varying float vSparkHalf;
  void main() {
    illPointsPlace();
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    float sigma = max(sparkCore * sparkPx, 0.2);
    vSparkSigma = sigma;
    float reach = (sparkHalo > 0.0 || sparkCross > 0.0) ? 6.0 * sigma + 2.0 * sparkPx : 3.0 * sigma;
    vec3 light = vec3(0.0);
    if (depth > 0.0 && illGraze > 0.0) {
      float dist = length(mv.xyz);
      // The area of sky one pixel covers at the point, pc2 (flux.ts pixelArea): the point's whole light in the frame.
      float side = 1000.0 * depth / pxPerUnit;
      float area = side * side * depth / dist;
      // S113 (D): the handover taken to the power sparkFade (1 as S112), so it is complete before the stand's 88 degrees.
      light = flux * gain / area * (sparkFade == 1.0 ? illGraze : pow(illGraze, sparkFade));
      if (dustOn > 0.5) light *= exp(-dustTo(position));
      float sPhi = atan(-position.z, position.x);
      vec2 rp = vec2(length(position.xz), sPhi < 0.0 ? sPhi + 6.28318531 : sPhi);
      // S113 (D): the veil's colour taken by the share sparkTint (0: only its mean dimming, the spark keeps its hue).
      if (sparkVeil > 0.0) {
        vec3 veil = max(illVeil(rp), vec3(1e-6));
        if (sparkTint < 1.0) veil = mix(vec3(exp(dot(log(veil), vec3(0.2126, 0.7152, 0.0722)))), veil, max(sparkTint, 0.0));
        light *= pow(veil, vec3(sparkVeil));
      }
      // The core's sum over the pixels it lands on (the centre's sub-pixel place), so the point keeps its light.
      vec2 c = (gl_Position.xy / gl_Position.w * 0.5 + 0.5) * bufferPx;
      vec2 o = floor(c) + 0.5 - c;
      float h = min(ceil(3.0 * sigma), 8.0);
      float sum = 0.0;
      for (int i = -8; i <= 8; i++) {
        if (abs(float(i)) > h) continue;
        for (int j = -8; j <= 8; j++) {
          if (abs(float(j)) > h) continue;
          vec2 q = o + vec2(float(i), float(j));
          sum += exp(-0.5 * dot(q, q) / (sigma * sigma));
        }
      }
      light /= max(sum, 1e-6);
    }
    gl_PointSize = dot(light, vec3(1.0)) > 0.0 ? 2.0 * ceil(reach) + 1.0 : 0.0;
    vSparkHalf = 0.5 * gl_PointSize;
    vSparkColour = light;
  }
`;

/** The sparks' vertex shader: FluxPoints' illustrative vertex text, its own main renamed, this file's main after it. */
export function sharpVertex(inert: readonly string[] = []): string {
  const patched = illustrativePointsVertex(FLUX_POINTS_SHADER.vertex, inert);
  const n = patched.split("void main() {").length - 1;
  if (n !== 1) throw new Error(`sharp sparks: FluxPoints' vertex has ${n} mains`);
  return `${patched.replace("void main() {", "void illFluxMainUnused() {")}\n${SHARP_MAIN}`;
}

/** The fragment: the core (its peak the vertex's light over the core's sum), a faint halo and the cross. */
export const SHARP_FRAGMENT = /* glsl */ `
  uniform float sparkHalo;
  uniform float sparkCross;
  varying vec3 vSparkColour;
  varying float vSparkSigma;
  varying float vSparkHalf;
  void main() {
    vec2 d = (gl_PointCoord - 0.5) * 2.0 * vSparkHalf;
    float s2 = vSparkSigma * vSparkSigma;
    float r2 = dot(d, d);
    float core = exp(-0.5 * r2 / s2);
    float halo = sparkHalo * 0.08 * exp(-0.5 * r2 / (9.0 * s2));
    float edge = 1.0 - smoothstep(0.6 * vSparkHalf, vSparkHalf, sqrt(r2));
    float cross = sparkCross * 0.25 * (exp(-0.5 * d.y * d.y / (0.25 * s2)) * exp(-abs(d.x) / (2.0 * vSparkSigma)) + exp(-0.5 * d.x * d.x / (0.25 * s2)) * exp(-abs(d.y) / (2.0 * vSparkSigma))) * edge;
    gl_FragColor = vec4(vSparkColour * (core + (halo + cross) * edge), 1.0);
  }
`;

/** What the sparks' placement reads (floc's spark* controls and its seed). */
export interface SparkPlace {
  count: number;
  from: number;
  to: number;
  inner: number;
  slope: number;
  range: number;
  seed: number;
  /** The clouds' density's power in the placement: 0 the zone evenly, 1 by the density, more the richest clouds. */
  hug: number;
  /** The brightness's lean to the density: the brightest go where the clouds are richest (0 none). */
  lean: number;
  /** The members of a group, on average (1: single sparks), and a group's gaussian radius, kpc. */
  group?: number;
  groupSize?: number;
  /** S118 (D): the share of the draws that are lone faint singles, placed evenly over the zone (not on the clouds). */
  singles?: number;
  /** S118 (D): the brightness law inside a group: member m (0 the brightest) at the top's light over (m + 1) to this
   * power, the top raised by the group's members to it (0: each member its own draw, as S112). */
  rank?: number;
  /** S118 (D): how far the groups' radii differ: each group's radius the size above times e to this times a gaussian. */
  groupSpread?: number;
}

const brightness = (u: number, slope: number, range: number) => Math.min(range, (1 - u) ** (-1 / Math.max(0.1, slope)));

/**
 * The sparks' places (kpc, face-on x and y) and weights (in units of the faintest): in the zone [from, to] (area-even)
 * accepted with the star clouds' density to the power `hug` (`density`, flocClouds.ts cloudDensity; null: evenly), the
 * share `inner` over the disc inside `from`; each a weight of the clouds' brightness law, leaning to the richest clouds
 * by `lean`. Deterministic in the seed.
 */
export function placeSparks(
  s: SparkPlace,
  density: ((x: number, y: number) => number) | null,
  keep: ((x: number, y: number) => number) | null = null,
): { x: Float32Array; y: Float32Array; weight: Float32Array } {
  const n = Math.max(0, Math.min(5000, Math.floor(s.count)));
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const weight = new Float32Array(n);
  const key = flocKey(Math.round(s.seed), 17, 0, 1);
  let draw = 0;
  const u = () => flocRandom(key, draw++);
  const from = Math.max(0.1, s.from);
  const to = Math.max(from + 0.1, s.to);
  const group = Math.max(1, s.group ?? 1);
  const size = Math.max(0, s.groupSize ?? 0);
  const singles = Math.min(1, Math.max(0, s.singles ?? 0));
  const rank = Math.max(0, s.rank ?? 0);
  const vary = Math.max(0, s.groupSpread ?? 0);
  // S118 (D): `keep` (the dust bands' clearance, 1 off them) takes every member, not only a group's centre.
  const kept = (px: number, py: number) => (keep ? Math.max(0, Math.min(1, keep(px, py))) : 1);
  let left = 0;
  let members = 1;
  let m = 0;
  let top = 1;
  let gx = 0;
  let gy = 0;
  let gd = 1;
  let spread = size;
  let lone = false;
  let out = 0;
  for (let i = 0; i < n; i += 1) {
    if (left <= 0) {
      // A new group: its centre drawn in the zone by the clouds' density, its members' number geometric of mean `group`;
      // a lone single (the share `singles`) evenly over the zone.
      lone = singles > 0 && u() < singles;
      const inside = !lone && u() < s.inner;
      const lo = inside ? Math.min(0.3 * from, 1) : lone ? Math.min(0.3 * from, 1) : from;
      const hi = inside ? from : to;
      for (let tries = 0; tries < 400; tries += 1) {
        const r = Math.sqrt(lo * lo + (hi * hi - lo * lo) * u());
        const phi = 2 * Math.PI * u();
        gx = r * Math.cos(phi);
        gy = r * Math.sin(phi);
        gd = density && s.hug > 0 && !lone ? Math.max(0, density(gx, gy)) : 1;
        const k = kept(gx, gy);
        if ((inside || lone ? 1 : gd ** s.hug) * k > u()) break;
      }
      members = lone ? 1 : group > 1 ? 1 + Math.floor(Math.log(Math.max(1e-9, u())) / Math.log(1 - 1 / group)) : 1;
      left = members;
      m = 0;
      spread = lone ? 0 : vary > 0 ? size * Math.exp(vary * Math.sqrt(-2 * Math.log(Math.max(1e-9, u()))) * Math.cos(2 * Math.PI * u())) : size;
      // The group's brightest: one draw of the law, raised by its members to the rank (the faintest member about one draw).
      if (rank > 0) {
        const b = u();
        top = brightness(1 - (1 - b) ** (1 + Math.max(0, s.lean) * Math.min(1, gd)), s.slope, s.range) * members ** rank;
      }
    }
    left -= 1;
    // A member: about the centre by a gaussian of the group's radius (Box-Muller), redrawn while it falls on a band.
    let px = gx;
    let py = gy;
    let ok = false;
    for (let tries = 0; tries < 8 && !ok; tries += 1) {
      const a = Math.sqrt(-2 * Math.log(Math.max(1e-9, u())));
      const t = 2 * Math.PI * u();
      px = gx + spread * a * Math.cos(t);
      py = gy + spread * a * Math.sin(t);
      ok = !keep || kept(px, py) > u();
    }
    const d = gd;
    let w: number;
    if (rank > 0) {
      // A steep law inside the group: the m-th brightest at the top over (m + 1)^rank, each a little jittered.
      w = Math.max(1, (top / (m + 1) ** rank) * (0.7 + 0.6 * u()));
    } else {
      // The lean: a brighter draw where the clouds are richer (the draw's tail raised by the density).
      const b = u();
      w = brightness(1 - (1 - b) ** (1 + Math.max(0, s.lean) * Math.min(1, d)), s.slope, s.range);
    }
    m += 1;
    if (!ok) continue;
    x[out] = px;
    y[out] = py;
    weight[out] = lone ? Math.min(w, 2) : w;
    out += 1;
  }
  return out === n ? { x, y, weight } : { x: x.slice(0, out), y: y.slice(0, out), weight: weight.slice(0, out) };
}

/** A blue-white young star's colour and a warm giant's, per channel at unit light (the clouds' laws' ends, brightened). */
export const SPARK_BLUE: readonly number[] = [0.74, 0.94, 1.4];
export const SPARK_WARM: readonly number[] = [1.25, 0.95, 0.62];

/**
 * Each spark's light per channel, L_sun over the white point: its weight times `gain` times its colour - blue-white,
 * the share `warm` of them (drawn by the seed) a warm giant's - times `fall(r)` (the disc's fall-off), three floats a spark.
 */
export function sparkFlux(s: { x: Float32Array; y: Float32Array; weight: Float32Array }, gain: number, warm: number, seed: number, fall: (r: number) => number): Float32Array {
  const out = new Float32Array(s.weight.length * 3);
  const key = flocKey(Math.round(seed), 18, 0, 1);
  for (let i = 0; i < s.weight.length; i += 1) {
    const c = flocRandom(key, i) < warm ? SPARK_WARM : SPARK_BLUE;
    const f = fall(Math.hypot(s.x[i], s.y[i])) * s.weight[i] * gain;
    for (let ch = 0; ch < 3; ch += 1) out[3 * i + ch] = c[ch] * f;
  }
  return out;
}

const DUMMY = (() => {
  const t = new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat, UnsignedByteType);
  t.needsUpdate = true;
  return t;
})();

/** The sparks' Points: `flux` per channel (L_sun over the white point), on the after-bloom bit, the layer's uniforms shared. */
export function sharpPoints(
  positions: Float32Array,
  flux: Float32Array,
  runtime: { uniforms: Record<string, { value: unknown }>; inert?: readonly string[] },
  vertexOf: (vertex: string) => string = (v) => v,
): Points {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("flux", new BufferAttribute(flux, 3));
  geometry.setAttribute("extent", new BufferAttribute(new Float32Array(flux.length / 3), 1));
  const material = new ShaderMaterial({
    uniforms: {
      pxPerUnit: { value: 1 },
      spritePx: { value: 1 },
      gain: { value: 0 },
      spriteMean: { value: new Vector3(1, 1, 1) },
      sprite: { value: DUMMY },
      rings: { value: DUMMY },
      scatter: { value: DUMMY },
      rLo: { value: 0 },
      rHi: { value: 1 },
      dustTop: { value: 0 },
      dustOn: { value: 0 },
      dustDepthScale: { value: 1 },
      cloudTex: { value: DUMMY },
      cloudSlab: { value: DUMMY },
      cloudExt: { value: new Vector3(0, 0, 0) },
      cloudsOn: { value: 0 },
      gasOn: { value: 0 },
      ...Object.fromEntries(GAS_TEXTURES.map((name) => [name, { value: DUMMY }])),
      ...Object.fromEntries(GAS_SCALARS.map((name) => [name, { value: 0 }])),
      profile: { value: 0 },
      bufferPx: { value: new Vector2(1, 1) },
      physOn: { value: 0 },
      psfTable: { value: DUMMY },
      psfCells: { value: 1 },
      psfCellPc: { value: 1 },
      wingsOn: { value: 0 },
      wingPass: { value: 0 },
      wingBlock: { value: 1 },
      wingPx: { value: new Vector2(1, 1) },
      ...runtime.uniforms,
      illPointsEdge: { value: 0 },
      illPointsCap: { value: 0 },
      illPointsLift: { value: 0 },
      sparkCore: { value: 0.6 },
      sparkHalo: { value: 0 },
      sparkCross: { value: 0 },
      sparkPx: { value: 1 },
      sparkVeil: { value: 0 },
      sparkTint: { value: 1 },
      sparkFade: { value: 1 },
    },
    vertexShader: vertexOf(sharpVertex(runtime.inert)),
    fragmentShader: SHARP_FRAGMENT,
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  });
  // S120 (lane D): the text leaves the layer's inert features out; a feature coming back on rebuilds it (one relink).
  if ("version" in runtime) illTrack(runtime as IllRuntime, material, (inert) => (material.vertexShader = vertexOf(sharpVertex(inert))));
  const object = new Points(geometry, material);
  object.frustumCulled = false;
  object.layers.set(ILL_AFTER_BLOOM);
  return object;
}

/** The frame's values on the sparks' material: the camera's lens, the gain, the dust as FluxPoints sets them, the look's. */
export function updateSharp(
  object: Points,
  frame: { bufferX: number; bufferY: number; fov: number; gain: number; dust: PointDust | null },
  look: { core: number; halo: number; cross: number; px: number; veil: number; tint?: number; fade?: number },
): void {
  const uniforms = (object.material as ShaderMaterial).uniforms;
  uniforms.pxPerUnit.value = frame.bufferY / (2 * Math.tan((frame.fov * Math.PI) / 360));
  (uniforms.bufferPx.value as Vector2).set(frame.bufferX, frame.bufferY);
  uniforms.gain.value = frame.gain;
  const dust = frame.dust;
  uniforms.dustOn.value = dust ? 1 : 0;
  uniforms.dustDepthScale.value = dust?.depthScale ?? 1;
  if (dust) {
    uniforms.rings.value = dust.rings;
    uniforms.scatter.value = dust.scatter;
    uniforms.rLo.value = dust.rLo;
    uniforms.rHi.value = dust.rHi;
    uniforms.dustTop.value = dust.top;
  }
  const clouds = dust?.clouds ?? null;
  const slab = dust?.slab ?? null;
  uniforms.cloudsOn.value = clouds && slab ? 1 : 0;
  const noise = dust?.noise ?? null;
  uniforms.gasOn.value = noise ? Number(noise.gasFluct?.value ?? 0) : 0;
  if (noise) for (const name of [...GAS_TEXTURES, ...GAS_SCALARS]) if (noise[name]) uniforms[name].value = noise[name].value;
  if (clouds && slab) {
    uniforms.cloudTex.value = clouds;
    uniforms.cloudSlab.value = slab;
  }
  if (dust) (uniforms.cloudExt.value as Vector3).set(...(dust.cloudExt ?? [0, 0, 0]));
  uniforms.sparkCore.value = look.core;
  uniforms.sparkHalo.value = look.halo;
  uniforms.sparkCross.value = look.cross;
  uniforms.sparkPx.value = look.px;
  uniforms.sparkVeil.value = look.veil;
  uniforms.sparkTint.value = look.tint ?? 1;
  uniforms.sparkFade.value = Math.max(look.fade ?? 1, 0.01);
}
