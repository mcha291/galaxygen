// The arm skeleton (S106, builder B3: the Milky Way's second pass). A small set of continuous ridge curves in the disc's
// plane on which every mark of the illustrative look's arms sits - the glow (arms.ts, the shared map's B and A), the
// grain (armsSparkle.ts), the lanes (lanes.ts) and, later, the pink regions (knots*: ridgeAt / sampleRidges below).
//
// DISPLAY-ONLY DRAWING OF THE LAYER'S OWN (the lead's ruling 12, COMMON.md): the model's arm pieces are short, patchy
// and end well inside the goal picture's disc, so the skeleton continues each arm along its own pitch to the disc's edge
// and adds lesser arms and short spurs between the major ones, where the goal picture has them and the model does not.
// It changes no published number, readout, tracer or preview. Everything it places comes from PUBLISHED geometry and
// from its own controls:
//   - the winding's sense and pitch: the arm pieces' (arm_piece_pitch, the length-weighted median of |pitch| and the
//     sign of the length-weighted pitch), times the pitch slider;
//   - the two major arms: from the bar's two ends (bar_half_length, the bar's angle read off pattern_density_contrast
//     as the lanes read it), at `start` times the half-length;
//   - the lesser arms: between the majors, each nudged to the strongest phase of the arm pieces' own loci (their
//     log-spiral phase, length-weighted) within NUDGE of the midway phase;
//   - the spurs, the pitch's slow drift and kinks, the breaks at the outer ends: a fixed seed of the viewer's own.
// The count of arms is the controls' (two majors for the bar's two ends, `lesser` and `spurs` the sliders'): nothing is
// composed or placed from the model's arm number.
//
// An arm is a log spiral with a slowly drifting pitch: phi(ln R) = phi0 + sense * integral of d(ln R) / tan(pitch), so
// it crosses each ring once - the distance from a point (R, phi) to it is read on that ring, R |dphi| sin(pitch).

import type { Piece } from "./lanesMap";
import { laneKey, laneNoise, laneRandom } from "./lanesMap";

const TAU = 2 * Math.PI;

/** The skeleton's controls (arms.ts's `skel*` sliders). Lengths in kpc. */
export interface SkeletonParams {
  /** How many lesser arms (0-4), between the majors. */
  lesser: number;
  /** How many short spurs in all, off the arms' outer sides. */
  spurs: number;
  /** A multiplier on the arm pieces' pitch: below 1 a tighter winding. */
  pitchScale: number;
  /** The pitch's slow drift along an arm, as a share of the pitch. */
  drift: number;
  /** The kinks' size: a few short changes of pitch along each arm, as a share of the pitch. */
  kink: number;
  /** A ridge's full width at half maximum, kpc (lesser arms 0.85 of it, spurs 0.7). */
  width: number;
  /** Where the major arms end, kpc (the lesser arms LESSER_REACH of it). */
  outer: number;
  /** The share of each arm's length (in ln R) over which it fades and breaks into flecks at its outer end. */
  fade: number;
  /** Where the majors start, times the bar's half-length (or kpc without a bar). */
  start: number;
  /** Where the lesser arms start, times the majors' start. */
  lesserStart: number;
  /** The lesser arms' strength (the majors' 1). */
  lesserLevel: number;
  /** The seed of the drift, the kinks, the spurs and the breaks. */
  seed: number;
  /** S107: the pitch grows outward as (R / the majors' start)^this, so successive windings separate; 0 a constant pitch. */
  pitchGrow?: number;
  /**
   * S108 (a rerolled galaxy): the least base pitch the skeleton takes from the arm pieces, degrees (before pitchScale).
   * A rerolled Milky Way's pieces can wind at a median of 1.4 degrees (pattern_seed 87658474: 195 near-circular pieces),
   * which drew the arms as concentric rings; the goals' arms open at 10-15 degrees. Above every template's own (the
   * Milky Way's 12.6), so the template's skeleton is today's.
   */
  pitchMin?: number;
  /** S107: the majors' pitch at their start raised by 1 + this, falling back over about a third of a turn: the arm leaves the bar's end at a clear angle; 0 none. */
  open?: number;
  /** S109: the length of the open's easing, turns at the base pitch (0.175 until S109); with a negative open the hug's. */
  openTurns?: number;
  /** S107: the lesser arms' width as a share of the majors' (0.85 until S107). */
  lesserWidth?: number;
  /** S107: the lesser arms' outer end as a share of the majors' (LESSER_REACH until S107). */
  lesserReach?: number;
  /** S107: the light along each arm modulated by a fixed noise (bright clumps, thin stretches) by this share; 0 an even arm. */
  patch?: number;
  /** S107: the clumps' wavelength along the arm, kpc. */
  patchScale?: number;
  /** S107: each side of an arm's band widened or narrowed by a fixed noise by up to this share (ragged edges); 0 even edges. */
  ragged?: number;
  /** S107 (MW2): how far (degrees) a lesser arm's phase may be nudged toward the pieces' strongest phase (NUDGE until MW2). */
  nudge?: number;
  /**
   * S107 (MW2): the lesser arms laid evenly through the gaps between the majors AT EACH RADIUS (the gap from the first
   * major to the second takes ceil(lesser / 2) of them, the other the rest, each at an even fraction of its gap, read
   * off the two majors' own crests ring by ring - so their drift, kinks and the opening at the bar do not bunch them), by
   * this share; 0 each lesser on its own winding from its nominal phase (until MW2).
   */
  even?: number;
  /**
   * S109 (A2, the oval round the bar): near the bar the whole skeleton is squashed across the bar's axis to this share
   * (1 none) - a circle of the skeleton's becomes an oval along the bar, through the bar's ends, closer to its long sides
   * (the goal's bright oval of arm round the bar). See ovalOut. Needs a bar.
   */
  oval?: number;
  /**
   * S109 (A3): the band's width grows outward as (R / WIDTH_REF)^this (clamped to [0.4, 2.5] of `width`), so the arms
   * keep about one share of the spacing between neighbouring arms (which grows with R on a log spiral); 0 a constant width.
   */
  widthGrow?: number;
  /** S109 (A3): the ragged sides' wavelength along the arm, kpc; absent half the clumps' (until S109). */
  raggedScale?: number;
  /**
   * S109 (A3): the clumps read off a 2-D noise in (along the arm, across it) of `patchScale` (mottling inside the band) by
   * this share, the rest the old noise along the arm alone (a clump spans the band: read at the foot it is a bar across
   * the arm); 0 until S109.
   */
  mottle?: number;
  /**
   * S109 (A3): the band's strength read at each texel's FOOT on the arm (the crest's point nearest it) by this share, the
   * rest on its ring (S106's reading: the foot near the start only). Read on the ring, a step of strength along the arm
   * (a break, the outer end) is cut along the ring right across a broad band: a straight edge. 0 until S109.
   */
  foot?: number;
  /** S109 (A3): the breaks at the arms' outer ends (flecks) by this share; 0 none (1 until S109). */
  breaks?: number;
  /** S109 (A2): the squash is full out to this many bar half-lengths (skeleton radius)... */
  ovalReach?: number;
  /** ...and gone from this many on (smoothly between). */
  ovalFade?: number;
  /**
   * S112 (A, the starved stretch past the bar's tips): the two majors' band widened by 1 + this at their start, held
   * for the first third of `tipTurns` and eased back to the arm's own width by `tipTurns` (turns along the arm) - the
   * goal's arms leave the bar's tips as its broadest bands. 0 none (until S112).
   */
  tipSwell?: number;
  /** S112 (A): the swell's length, turns along the major from its start. */
  tipTurns?: number;
  /**
   * S113 (A, irregular arms): each arm swells and thins along its length - both sides' widths together times
   * 1 + swell * a fixed noise in the arc length at the wavelength `swellScale` kpc (held above 0.3); absent or 0 none.
   * The crest, the strength and the arm's length are untouched (S112's fade, breaks and patches shortened the outer
   * arms and moved the regions).
   */
  swell?: number;
  swellScale?: number;
  /**
   * S113 (A, forks): a spur's strength as this share of its parent's where it leaves it (0.5 until S113: faint
   * branches), and its length times this - a strong long spur reads as a fork of its arm. Absent: 0.5 and 1.
   */
  spurLevel?: number;
  spurLength?: number;
  /** S113 (A): a spur's pitch as about this multiple of the arm's (0.85-1.15 of it by the seed); absent or 0: 2 to 3 times, as before. */
  spurOpen?: number;
  /**
   * S116 (A, the first arm close round the bar): each major wound this many EXTRA turns at most near the bar - it
   * leaves the bar's tip at its own place, runs round the bar at a low pitch (the extra winding rising to its peak at
   * `wrapPeak` of the way out), then opens more steeply and is back on its own winding (every phase as without it) at
   * `wrapOut` times its start radius: the outer arms are not moved. The lessers (laid evenly between the majors) follow.
   * Absent or 0 none.
   */
  wrap?: number;
  /** S116 (A): where the wrap's extra winding is gone, times the majors' start radius (above 1.2). */
  wrapOut?: number;
  /** S116 (A): where the extra winding peaks, a share (0.1-0.7) of the way out in ln R from the start to wrapOut. */
  wrapPeak?: number;
  /** S116 (A): the share of the wrap the lessers laid evenly between the majors follow (1, absent: all; 0 they keep their places). */
  wrapLessers?: number;
  /** S116 (A): the share of the extra winding kept beyond wrapOut (absent, 0: all undone - the outer arms unmoved; 1 the outer pattern turned by the whole wrap: at half a turn a two-armed skeleton on itself). */
  wrapKeep?: number;
  /**
   * S117 (A): the least pitch (degrees) a wrapped major keeps while it winds round the bar - the wrap's extra winding is
   * cut to what this allows (absent or 0: no floor, as at S116). Bounds the wrap on a rerolled galaxy (a ring at S116).
   */
  wrapFloor?: number;
}

/**
 * S116 (A): the wrap's extra winding at the share t of its span (0 at both ends, 1 at its peak tau): a parabola rising
 * from the start with a slope (the arm turns low at once), a smootherstep back to 0 (no kink where it ends).
 */
export function wrapShape(t: number, tau: number, keep = 0): number {
  if (t <= 0) return 0;
  if (t >= 1) return keep;
  if (t < tau) {
    const a = 1 - t / tau;
    return 1 - a * a;
  }
  const s = (t - tau) / (1 - tau);
  return 1 - (1 - keep) * s * s * (3 - 2 * s);
}

/** wrapShape's slope in t. */
function wrapSlope(t: number, tau: number, keep = 0): number {
  if (t <= 0 || t >= 1) return 0;
  if (t < tau) return (2 * (1 - t / tau)) / tau;
  const s = (t - tau) / (1 - tau);
  return (-6 * (1 - keep) * s * (1 - s)) / (1 - tau);
}

/** The least d(phi)/d(ln R) a wrapped arm keeps (its pitch at most about 50 degrees where it opens). */
const WRAP_MIN_WIND = 1 / Math.tan((50 * Math.PI) / 180);

/**
 * S116 (A): a major wound `turns` extra turns at most (SkeletonParams.wrap): its phase moved by sense * W b(t) (t the
 * share of the ln R span from its start to `out` times it), its pitch table by the winding's slope, W held so the arm
 * never opens past about 50 degrees. Exported for the tests.
 */
export function wrapArm(a: SkelArm, sense: number, turns: number, out: number, peak: number, keep = 0, floorDeg = 0): number {
  const U = Math.log(Math.max(1.2, out));
  const tau = Math.min(0.7, Math.max(0.1, peak));
  const k = Math.min(1, Math.max(0, keep));
  let W = TAU * Math.max(0, turns);
  if (!(W > 0)) return 0;
  // S117 (A): the wrapped arm's pitch held at `floorDeg` at least (0 none): a rerolled galaxy's wrap wound its majors
  // into a closed ring round the bar (the extra winding is a fixed number of turns over a fixed span of ln R, so its
  // pitch fell to 2-3 degrees whatever the arm's own) - bounded by pitch, it is at most an arc along the bar's flank.
  const most = floorDeg > 0 ? 1 / Math.tan((Math.min(45, floorDeg) * Math.PI) / 180) : Infinity;
  // The steepest fall of the extra winding is -1.5 (1 - keep) / (1 - tau) / U per ln R times W: kept above the arm's own.
  for (let i = 0; i < a.n; i++) {
    const u = i * a.dlnR;
    if (u >= U) break;
    const slope = wrapSlope(u / U, tau, k) / U;
    if (slope < 0) W = Math.min(W, (1 / a.tanp[i] - WRAP_MIN_WIND) / -slope);
    else if (slope > 0 && Number.isFinite(most)) W = Math.min(W, Math.max(0, most - 1 / a.tanp[i]) / slope);
  }
  W = Math.max(0, W);
  for (let i = 0; i < a.n; i++) {
    const u = i * a.dlnR;
    const t = u / U;
    a.phi[i] += sense * W * wrapShape(t, tau, k);
    if (u < U) a.tanp[i] = 1 / Math.max(WRAP_MIN_WIND, 1 / a.tanp[i] + (W * wrapSlope(t, tau, k)) / U);
  }
  return W;
}

/** S109 (A2): the skeleton's oval round the bar (SkeletonParams.oval): the bar's angle, the squash q, its two radii, kpc. */
export interface SkelOval {
  angle: number;
  q: number;
  r1: number;
  r2: number;
}

/** The squash's share at skeleton radius R' (1 inside r1, 0 from r2 on, smooth between). */
function ovalWeight(o: SkelOval, Rs: number): number {
  if (Rs <= o.r1) return 1;
  if (Rs >= o.r2) return 0;
  const t = (Rs - o.r1) / (o.r2 - o.r1);
  return 1 - t * t * (3 - 2 * t);
}

/** The ellipse's share along the ray at azimuth phi: a circle of radius a drawn as semi-axes a (along the bar), q a (across). */
function ovalEllipse(o: SkelOval, phi: number): number {
  const c = Math.cos(phi - o.angle);
  const s = Math.sin(phi - o.angle);
  return o.q / Math.sqrt(o.q * o.q * c * c + s * s);
}

/**
 * S109 (A2): the plane's radius of the skeleton's point (R' kpc, phi): R' (1 - (1 - e(phi)) w(R')), from R' (along the
 * bar, or beyond ovalFade bar half-lengths) down to q R' (across the bar, inside ovalReach). R' itself without an oval.
 * It grows with R' at every azimuth (w falls outward), so ovalIn inverts it.
 */
export function ovalOut(sk: Skeleton, Rs: number, phi: number): number {
  const o = sk.oval;
  if (!o || Rs >= o.r2) return Rs;
  return Rs * (1 - (1 - ovalEllipse(o, phi)) * ovalWeight(o, Rs));
}

/** S109 (A2): ovalOut's inverse at the plane's point (R kpc, phi): the skeleton radius R' (bisected: R' in [R, R / q]). */
export function ovalIn(sk: Skeleton, R: number, phi: number): number {
  const o = sk.oval;
  if (!o || R >= o.r2) return R;
  return ovalInE(o, R, 1 - ovalEllipse(o, phi));
}

/** ovalIn with the ray's 1 - e(phi) given (the band's resample: one per row). */
function ovalInE(o: SkelOval, R: number, oneMinusE: number): number {
  if (R >= o.r2 || oneMinusE <= 0) return R;
  // h(R') = R' (1 - k w(R')) - R is increasing: Newton from R / (1 - k), kept in [R, r2], then a few bisections' worth.
  const k = oneMinusE;
  let lo = R;
  let hi = Math.min(o.r2, R / Math.max(1e-3, 1 - k));
  let x = hi;
  for (let it = 0; it < 8; it++) {
    const h = x * (1 - k * ovalWeight(o, x)) - R;
    if (Math.abs(h) < 1e-7 * (1 + R)) return x;
    if (h > 0) hi = x;
    else lo = x;
    const dx = 1e-4 * (o.r2 - o.r1);
    const d = ((x + dx) * (1 - k * ovalWeight(o, x + dx)) - R - h) / dx;
    const next = d > 0 ? x - h / d : 0.5 * (lo + hi);
    x = next > lo && next < hi ? next : 0.5 * (lo + hi);
  }
  return x;
}

/** The lesser arms' outer end as a share of the majors' (the default of SkeletonParams.lesserReach). */
export const LESSER_REACH = 0.92;

export const SKELETON_DEFAULTS: SkeletonParams = {
  lesser: 2,
  spurs: 4,
  pitchScale: 1,
  drift: 0.15,
  kink: 0.25,
  width: 0.6,
  outer: 18,
  fade: 0.3,
  start: 1,
  lesserStart: 1.25,
  lesserLevel: 0.75,
  seed: 11,
  pitchGrow: 0,
  pitchMin: 10,
  open: 0,
  openTurns: 0.175,
  lesserWidth: 0.85,
  lesserReach: LESSER_REACH,
  patch: 0,
  patchScale: 0.7,
  ragged: 0,
  nudge: 35,
  even: 0,
};

/** How far (rad) a lesser arm's phase may be nudged toward the pieces' strongest phase. */
export const NUDGE = (35 * Math.PI) / 180;
/** The samples per unit ln R of an arm's table. */
const PER_LN = 400;

export type ArmKind = "major" | "lesser" | "spur";

/** One ridge curve, tabulated in ln R. */
export interface SkelArm {
  kind: ArmKind;
  /** kpc */
  r0: number;
  r1: number;
  lnR0: number;
  dlnR: number;
  n: number;
  /** The crest's azimuth (rad, unwrapped), tan(pitch) and strength in [0, 1] at each sample. */
  phi: Float64Array;
  tanp: Float64Array;
  strength: Float64Array;
  /** The ridge's full width at half maximum here, kpc. */
  width: number;
  /**
   * S107 (null without patchiness or raggedness): at each sample the light's clump multiplier (mean about 1) and the
   * band's width multipliers on the inner (the centre's) and the outer side.
   */
  patch: Float64Array | null;
  wIn: Float64Array | null;
  wOut: Float64Array | null;
  /** S107: the largest of the two sides' width multipliers (1 without raggedness). */
  wMax?: number;
  /** S109 (A3): the arc length along the crest at each sample, kpc, and the 2-D mottle's share and key (null without). */
  arc?: Float64Array | null;
  mottle?: number;
  mottleKey?: number;
  mottleScale?: number;
  mottleShare?: number;
  /**
   * S109 (the hug): the band read along each RAY from the centre (the arm's crossings of the point's azimuth, the
   * nearest in R) in place of along the point's ring. A hugging arm runs nearly round its ring: read on the ring, every
   * point of the rings it hugs lay within a little of "its" crest (R dphi sin(pitch), sin(pitch) tiny) - a hard bright
   * circle - and inside its start the crest carried inward at that pitch never reached them - a hard dark disc.
   * Over its samples [0, rayEnd] only (the hug and a quarter turn past it); the ring reading takes over from sample
   * rayRing (the hug's end) on, the two overlapping between (the band takes the larger): past the hug, read along the
   * ray, the arm's broken outer end stopped square along a ray - a dark wedge in the haze.
   */
  ray?: boolean;
  rayEnd?: number;
  rayRing?: number;
}

export interface Skeleton {
  arms: SkelArm[];
  /** +1: the azimuth grows outward along an arm (the pieces' sense), -1 falls. */
  sense: number;
  /** The base pitch, degrees (the pieces' times the pitch scale). */
  pitchDeg: number;
  /** The majors' width, kpc (the params'). */
  width: number;
  /** S109 (A2): the oval round the bar (SkeletonParams.oval); absent none. */
  oval?: SkelOval;
  /** S109 (A3): SkeletonParams.foot. */
  foot?: number;
  /** S115 (A): the glow's wing as this many ridge widths wide (arms.skelwingwidth); absent 3, as since S106. */
  wingWide?: number;
  /** S115 (A): the wing on an arm's INNER side this share of that width (arms.skelwingin); absent 1, both sides alike. */
  wingIn?: number;
}

/** The pieces' winding: the length-weighted median |pitch| (degrees) and the sign of the length-weighted pitch. */
export function piecesPitch(pieces: readonly Piece[]): { pitchDeg: number; sense: number } {
  const rows: { p: number; w: number }[] = [];
  let signed = 0;
  for (const q of pieces) {
    const tan = Math.abs(Math.tan((q.pitchDeg * Math.PI) / 180));
    const w = q.r0 * Math.exp(q.extent * tan) - q.r0 + q.r0 * q.extent * 0.05;
    if (!(w > 0)) continue;
    rows.push({ p: Math.abs(q.pitchDeg), w });
    signed += Math.sign(q.pitchDeg || 1) * w;
  }
  if (rows.length === 0) return { pitchDeg: 12, sense: 1 };
  rows.sort((a, b) => a.p - b.p);
  const total = rows.reduce((s, r) => s + r.w, 0);
  let acc = 0;
  let median = rows[rows.length - 1].p;
  for (const r of rows) {
    acc += r.w;
    if (acc >= total / 2) {
      median = r.p;
      break;
    }
  }
  return { pitchDeg: Math.min(40, Math.max(3, median)), sense: signed >= 0 ? 1 : -1 };
}

const wrap = (a: number): number => a - TAU * Math.round(a / TAU);

/**
 * The pieces' loci as log-spiral phases psi = phi - sense ln R / tan(pitch), length-weighted, in `bins` bins round the
 * turn and smoothed: where along the turn the model's own arms gather.
 */
export function piecePhases(pieces: readonly Piece[], sense: number, tanp: number, bins = 72): Float64Array {
  const h = new Float64Array(bins);
  for (const q of pieces) {
    const tan = Math.tan((q.pitchDeg * Math.PI) / 180);
    const steps = Math.max(2, Math.ceil(q.extent / 0.05));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = q.r0 * Math.exp(t * q.extent * Math.abs(tan));
      const phi = q.phi0 + t * q.extent * (tan >= 0 ? 1 : -1);
      const psi = wrap(phi - (sense * Math.log(r)) / tanp);
      const b = Math.floor(((psi + TAU) % TAU) / (TAU / bins)) % bins;
      h[b] += r * (q.extent / steps);
    }
  }
  const out = new Float64Array(bins);
  for (let b = 0; b < bins; b++) for (let d = -3; d <= 3; d++) out[b] += h[(b + d + bins) % bins] * Math.exp(-(d * d) / 4);
  return out;
}

const smooth01 = (e0: number, e1: number, x: number): number => {
  if (e1 <= e0) return x < e0 ? 0 : 1;
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** One arm tabulated: from (r0, phi0) out to r1 at a pitch drifting about `pitchDeg`, its strength profile laid. */
function tabulate(kind: ArmKind, r0: number, r1: number, phi0: number, pitchDeg: number, sense: number, level: number, width: number, p: SkeletonParams, key: number, fadeIn: number, pitchAt: (lnR: number, turned?: number) => number = () => 1): SkelArm {
  const lnR0 = Math.log(r0);
  const span = Math.max(1e-3, Math.log(r1) - lnR0);
  const n = Math.max(8, Math.ceil(span * PER_LN) + 1);
  const dlnR = span / (n - 1);
  const phi = new Float64Array(n);
  const tanp = new Float64Array(n);
  const strength = new Float64Array(n);
  // Kinks: two or three short bumps of pitch at seeded places along the arm.
  const kinks = 2 + Math.floor(laneRandom(key, 90) * 2);
  const kinkAt = Array.from({ length: kinks }, (_, k) => ({ at: 0.15 + 0.7 * laneRandom(key, 91 + k), sign: laneRandom(key, 95 + k) < 0.5 ? -1 : 1 }));
  let ph = phi0;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const lnR = lnR0 + i * dlnR;
    // The slow drift: smooth noise over 0.45 in ln R (a few kpc); the kinks: bumps 0.04 wide in ln R.
    let scale = 1 + p.drift * laneNoise(lnR / 0.45 + 3.1, key ^ 0x51);
    for (const k of kinkAt) {
      const x = (f - k.at) * (span / 0.04);
      scale += p.kink * k.sign * Math.exp(-x * x);
    }
    const t = Math.tan((Math.max(1, Math.min(60, pitchDeg * Math.max(0.2, scale) * pitchAt(lnR, Math.abs(ph - phi0)))) * Math.PI) / 180);
    tanp[i] = t;
    if (i > 0) ph += (sense * dlnR) / (0.5 * (t + tanp[i - 1]));
    phi[i] = ph;
    // The strength: in over `fadeIn` of the length, out over the outer `fade`, broken into flecks as it fades.
    const inner = fadeIn > 0 ? smooth01(0, fadeIn, f) : 1;
    const outFrom = 1 - Math.max(0.02, p.fade);
    const out = 1 - smooth01(outFrom, 1, f);
    const late = smooth01(outFrom - 0.1, 1, f);
    const s = (Math.exp(lnR) * TAU) / 1.2;
    const brk = laneNoise(s / TAU / 0.9 + 0.37, key ^ 0x77) * 0.65 + 0.35 * laneNoise(s / TAU / 0.3 + 5.1, key ^ 0x99);
    const cut = -1.2 + 1.7 * late;
    const kept = 1 - Math.min(1, Math.max(0, p.breaks ?? 1)) * (1 - smooth01(cut - 0.12, cut + 0.12, brk));
    const grain = 0.88 + 0.12 * laneNoise(s / TAU / 1.7 + 9.4, key ^ 0x3c);
    strength[i] = level * inner * out * kept * grain;
  }
  const { patch, wIn, wOut, arc } = patchTables(n, lnR0, dlnR, tanp, p, key);
  let wMax = 1;
  if (wIn && wOut) for (let i = 0; i < n; i++) wMax = Math.max(wMax, wIn[i], wOut[i]);
  const arm: SkelArm = { kind, r0, r1, lnR0, dlnR, n, phi, tanp, strength, width, patch, wIn, wOut, wMax };
  const mottle = Math.min(1, Math.max(0, p.mottle ?? 0));
  if (patch && mottle > 0 && arc) {
    arm.arc = arc;
    arm.mottle = mottle;
    arm.mottleKey = key ^ 0x1f3d;
    arm.mottleScale = Math.max(0.05, p.patchScale ?? 0.7);
    arm.mottleShare = Math.min(1, Math.max(0, p.patch ?? 0));
  }
  return arm;
}

/** S109 (A3): the width growth's reference radius, kpc (SkeletonParams.widthGrow): the Sun's. */
export const WIDTH_REF = 8;

/** S109 (A3): a smooth 2-D value noise about [-1, 1] (quintic between lattice values of laneRandom). */
function noise2d(x: number, y: number, key: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  // S109 (A4): each lattice value hashed once (the band's mottle reads this per texel; the same values, the same bits).
  const k0 = key ^ Math.imul(j, 0x2c1b3c6d);
  const k1 = key ^ Math.imul(j + 1, 0x2c1b3c6d);
  const v00 = laneRandom(k0, i) * 2 - 1;
  const v01 = laneRandom(k1, i) * 2 - 1;
  const a0 = v00 + (laneRandom(k0, i + 1) * 2 - 1 - v00) * ux;
  const a1 = v01 + (laneRandom(k1, i + 1) * 2 - 1 - v01) * ux;
  return a0 + (a1 - a0) * uy;
}

/**
 * S109 (A3): an arm's clump multiplier at its sample x (fractional) and `across` kpc from its crest (signed): the old
 * noise along the arm (patch) mixed with the 2-D mottle by the arm's mottle share; the plain patch without one.
 */
export function clumpAt(a: SkelArm, x: number, across: number): number {
  if (!a.patch) return 1;
  const along = lerp(a.patch, x);
  if (!a.arc || !a.mottle) return along;
  const L = a.mottleScale ?? 0.7;
  const s = lerp(a.arc, x) / L;
  const y = across / L;
  const m = (noise2d(s + 0.71, y + 0.37, a.mottleKey ?? 0) + 0.5 * noise2d(2.07 * s + 13.7, 2.07 * y + 5.3, (a.mottleKey ?? 0) ^ 0x5bd1e995)) / 1.5;
  const u = Math.min(1, Math.max(0, 0.5 + 0.65 * m));
  // The same law as the patch table's (patchTables), at the patch's share recovered from its least value's floor.
  const share = a.mottleShare ?? 0;
  const mot = Math.min(1, 1 - share + share * 2.2 * u * u);
  return along + (mot - along) * a.mottle;
}

/** Two octaves of laneNoise, about [-1, 1]. */
const noise2 = (x: number, key: number): number => (laneNoise(x, key) + 0.5 * laneNoise(x * 2.07 + 13.7, key ^ 0x5bd1e995)) / 1.5;

/**
 * S107 (the patchy arms): an arm's clump and edge tables over its samples, from fixed noises in its arc length (kpc
 * along the crest, ds = R dlnR / sin(pitch)): the clumps min(1, (1 - patch) + patch * 2.2 u^2), u the noise in [0, 1] at the
 * `patchScale` wavelength (the full ridge in the knots, thin stretches between); each side's width 1 + ragged * noise at half
 * that wavelength. Null tables where both shares are 0.
 */
function patchTables(n: number, lnR0: number, dlnR: number, tanp: Float64Array, p: SkeletonParams, key: number) {
  const share = Math.min(1, Math.max(0, p.patch ?? 0));
  const ragged = Math.min(0.9, Math.max(0, p.ragged ?? 0));
  const grow = p.widthGrow ?? 0;
  const swell = Math.min(1.5, Math.max(0, p.swell ?? 0));
  const Ls = Math.max(0.2, p.swellScale ?? 5);
  if (share <= 0 && ragged <= 0 && grow === 0 && swell <= 0) return { patch: null, wIn: null, wOut: null, arc: null };
  const L = Math.max(0.05, p.patchScale ?? 0.7);
  // S109 (A3): the ragged sides' own wavelength (L / 2 until S109).
  const Lr = Math.max(0.05, p.raggedScale ?? L / 2);
  const patch = new Float64Array(n);
  const wIn = new Float64Array(n);
  const wOut = new Float64Array(n);
  const arc = new Float64Array(n);
  let s = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const R = Math.exp(lnR0 + (i - 0.5) * dlnR);
      const t = 0.5 * (tanp[i] + tanp[i - 1]);
      s += (R * dlnR * Math.sqrt(1 + t * t)) / t;
    }
    arc[i] = s;
    const u = Math.min(1, Math.max(0, 0.5 + 0.65 * noise2(s / L + 0.71, key ^ 0x2a17)));
    patch[i] = Math.min(1, 1 - share + share * 2.2 * u * u);
    let m = grow === 0 ? 1 : Math.min(2.5, Math.max(0.4, Math.pow(Math.exp(lnR0 + i * dlnR) / WIDTH_REF, grow)));
    // S113 (A): the swell - both sides together, a slow noise along the arm.
    if (swell > 0) m *= Math.max(0.3, 1 + swell * noise2(s / Ls + 11.3, key ^ 0x7a31));
    wIn[i] = m * Math.max(0.1, 1 + ragged * noise2(s / Lr + 3.3, key ^ 0x6c3));
    wOut[i] = m * Math.max(0.1, 1 + ragged * noise2(s / Lr + 7.9, key ^ 0x4e1));
  }
  return { patch: share > 0 ? patch : null, wIn, wOut, arc };
}

/** What the skeleton is built from: the arm pieces and the bar (lanesMap.ts LaneGeometry's own). */
export interface SkeletonGeometry {
  pieces: readonly Piece[];
  bar: { halfLength: number; angle: number } | null;
}

/** The skeleton for a geometry and its controls: deterministic in both. */
export function buildSkeleton(g: SkeletonGeometry, params: Partial<SkeletonParams> = {}): Skeleton {
  const p: SkeletonParams = { ...SKELETON_DEFAULTS, ...params };
  const { pitchDeg: base, sense } = piecesPitch(g.pieces);
  const pitchDeg = Math.min(45, Math.max(2, Math.max(base, p.pitchMin ?? 0) * p.pitchScale));
  const tanp = Math.tan((pitchDeg * Math.PI) / 180);
  const arms: SkelArm[] = [];
  // The majors: from the bar's two ends; without a bar, from the start of the longest chain of pieces and opposite it.
  let phiA = 0;
  let r0 = p.start;
  if (g.bar) {
    phiA = g.bar.angle;
    r0 = p.start * g.bar.halfLength;
  } else if (g.pieces.length) {
    const longest = [...g.pieces].sort((a, b) => b.extent * b.r0 - a.extent * a.r0)[0];
    phiA = longest.phi0 - (sense * Math.log(longest.r0 / r0)) / tanp;
  }
  const r1 = Math.max(r0 * 1.2, p.outer);
  // S107: the pitch grows outward from the majors' start (every arm the same function of R, so the arms keep their
  // spacing), and the majors leave the bar's ends more steeply (1 + open at the start, back to 1 over about a third of
  // a turn).
  const lnRef = Math.log(r0);
  const grow = p.pitchGrow ?? 0;
  const pitchAt = (lnR: number): number => Math.exp(grow * Math.max(0, lnR - lnRef));
  // S109: a negative open (down to -0.95) is the hug - the majors leave the bar's ends at a LOWER pitch and run round
  // the bar close to its ends for about openTurns of a turn (at the base pitch) before they open; openTurns (S109) the
  // easing's length, 0.175 of a turn until S109.
  const open = Math.max(-0.95, p.open ?? 0);
  const openLen = TAU * Math.max(0.02, p.openTurns ?? 0.175) * tanp;
  // (The hug eases by the winding turned from the start, not by ln R: a hugging arm gains little ln R per turn, and
  // eased in ln R it stayed low-pitched out to the edge - rings.)
  const hugTurn = TAU * Math.max(0.02, p.openTurns ?? 0.175);
  const majorPitchAt =
    open > 0
      ? (lnR: number): number => pitchAt(lnR) * (1 + open * Math.exp(-Math.max(0, lnR - lnRef) / Math.max(0.02, openLen)))
      : open < 0
        ? (lnR: number, turned = 0): number => pitchAt(lnR) * (1 + open * Math.exp(-((turned / hugTurn) ** 2)))
        : pitchAt;
  const evenRefs: SkelArm[] = [];
  const swapMajors = (p.wrap ?? 0) > 0 && Math.round(2 * (p.wrap ?? 0) * Math.min(1, Math.max(0, p.wrapKeep ?? 0))) % 2 === 1;
  for (let k = 0; k < 2; k++) {
    // S116 (A): a wrap whose kept winding is nearest an odd number of half-turns carries each major onto the other's
    // outer place: the two swap their seeds and their order, so the arms beyond the wrap are the same arms as without it.
    const major = tabulate("major", r0, r1, phiA + k * Math.PI, pitchDeg, sense, 1, p.width, p, laneKey(p.seed, 1, swapMajors ? 1 - k : k, 0), open < 0 ? 0.01 : 0.04, majorPitchAt);
    if (open < 0) {
      const turned = turnedOf(major, sense);
      const last = turned[major.n - 1];
      major.ray = true;
      major.rayRing = sampleAtTurn(turned, Math.min(last, 2 * hugTurn));
      major.rayEnd = sampleAtTurn(turned, Math.min(last, 2 * hugTurn + Math.PI / 2));
    }
    if ((p.wrap ?? 0) > 0) {
      // (The lessers are laid between the majors as they were before the wrap by 1 - wrapLessers: a copy kept.)
      const follow = Math.min(1, Math.max(0, p.wrapLessers ?? 1));
      const before = follow < 1 ? Float64Array.from(major.phi) : null;
      wrapArm(major, sense, p.wrap ?? 0, p.wrapOut ?? 3, p.wrapPeak ?? 0.3, p.wrapKeep ?? 0, p.wrapFloor ?? 0);
      if (before) evenRefs.push({ ...major, phi: before.map((v, i) => v + follow * (major.phi[i] - v)) });
    }
    if ((p.tipSwell ?? 0) > 0) swellTip(major, sense, p.tipSwell ?? 0, p.tipTurns ?? 0.5);
    arms.push(major);
  }
  if (swapMajors) {
    arms.reverse();
    evenRefs.reverse();
  }
  const [ref0, ref1] = evenRefs.length === 2 ? evenRefs : [arms[0], arms[1]];
  // The lesser arms: between the majors in the log-spiral phase, nudged to the pieces' strongest phase near there.
  const lesser = Math.max(0, Math.min(4, Math.round(p.lesser)));
  const psiA = phiA - (sense * Math.log(r0)) / tanp;
  const hist = piecePhases(g.pieces, sense, tanp);
  const bins = hist.length;
  const rL = r0 * p.lesserStart;
  const nudge = (Math.max(0, p.nudge ?? 35) * Math.PI) / 180;
  const even = Math.min(1, Math.max(0, p.even ?? 0));
  // MW2: with `even`, the gap from the first major to the second takes ceil(lesser / 2) lessers, the other the rest.
  const inGap0 = Math.ceil(lesser / 2);
  const slot = (k: number): { gap: number; f: number } => (k < inGap0 ? { gap: 0, f: (k + 1) / (inGap0 + 1) } : { gap: 1, f: (k - inGap0 + 1) / (lesser - inGap0 + 1) });
  for (let k = 0; k < lesser; k++) {
    // The first two midway between the majors; a third and fourth a quarter turn on from them (MW2, `even`: each at
    // its even fraction of its gap).
    const nominal = even > 0 ? psiA + slot(k).gap * Math.PI + slot(k).f * Math.PI : psiA + Math.PI / 2 + (k % 2) * Math.PI + (k >= 2 ? Math.PI / 4 : 0);
    let best = nominal;
    let bestH = -1;
    for (let b = 0; b < bins; b++) {
      const psi = ((b + 0.5) * TAU) / bins;
      const d = wrap(psi - nominal);
      if (Math.abs(d) > nudge) continue;
      // Preferring the midway phase a little: a flat histogram leaves it there.
      const h = hist[b] * (1 - 0.3 * (Math.abs(d) / Math.max(1e-9, nudge)));
      if (h > bestH) {
        bestH = h;
        best = nominal + d;
      }
    }
    // (With a growing pitch the phase is carried from the majors' start to the lesser start along the same winding.)
    const phiL = grow > 0 ? best + (sense * lnRef) / tanp + sense * windingTo(lnRef, Math.log(rL), tanp, pitchAt) : best + (sense * Math.log(rL)) / tanp;
    const arm = tabulate("lesser", rL, Math.max(rL * 1.2, r1 * (p.lesserReach ?? LESSER_REACH)), phiL, pitchDeg, sense, p.lesserLevel, p.width * (p.lesserWidth ?? 0.85), p, laneKey(p.seed, 2, k, 0), 0.12, pitchAt);
    if (even > 0) evenOut(arm, ref0, ref1, slot(k), best - nominal, even, sense);
    arms.push(arm);
  }
  // The spurs: off the arms' outer sides at seeded places, more open than the arm, short.
  const parents = arms.slice();
  const spurs = Math.max(0, Math.min(12, Math.round(p.spurs)));
  for (let k = 0; k < spurs; k++) {
    const key = laneKey(p.seed, 3, k, 0);
    const parent = parents[k % parents.length];
    const f = 0.3 + 0.45 * laneRandom(key, 1);
    const i = Math.round(f * (parent.n - 1));
    const rs = Math.exp(parent.lnR0 + i * parent.dlnR);
    const length = (0.12 + 0.14 * laneRandom(key, 2)) * Math.max(0.2, p.spurLength ?? 1);
    const spurPitch = pitchDeg * ((p.spurOpen ?? 0) > 0 ? (p.spurOpen as number) * (0.85 + 0.3 * laneRandom(key, 3)) : 2 + laneRandom(key, 3));
    arms.push(tabulate("spur", rs, rs * Math.exp(length), parent.phi[i], spurPitch, sense, Math.min(1, Math.max(0, p.spurLevel ?? 0.5) * parent.strength[i] + 0.1), p.width * 0.7, { ...p, fade: 0.6, drift: p.drift * 0.5, kink: 0 }, key, 0.15, pitchAt));
  }
  const sk: Skeleton = { arms, sense, pitchDeg, width: p.width };
  if ((p.foot ?? 0) > 0) sk.foot = p.foot;
  const q = p.oval ?? 1;
  if (g.bar && q < 1 && g.bar.halfLength > 0) {
    const r1 = Math.max(0, p.ovalReach ?? 1.2) * g.bar.halfLength;
    const r2 = Math.max(r1 + 0.05 * g.bar.halfLength, (p.ovalFade ?? 2.5) * g.bar.halfLength);
    sk.oval = { angle: g.bar.angle, q: Math.max(0.2, q), r1, r2 };
  }
  return sk;
}

/**
 * S112 (A): a major's band widened at its start (SkeletonParams.tipSwell): both sides' width multipliers times
 * 1 + swell, full over the first third of `turns` (turns along the arm from its start), eased back to 1 by `turns`.
 * The tables are made (at 1) where the arm had none.
 */
function swellTip(a: SkelArm, sense: number, swell: number, turns: number): void {
  const turned = turnedOf(a, sense);
  const len = TAU * Math.max(0.02, turns);
  if (!a.wIn || !a.wOut) {
    a.wIn = new Float64Array(a.n).fill(1);
    a.wOut = new Float64Array(a.n).fill(1);
  }
  let wMax = 1;
  for (let i = 0; i < a.n; i++) {
    const g = 1 + swell * (1 - smooth01(len / 3, len, turned[i]));
    a.wIn[i] *= g;
    a.wOut[i] *= g;
    wMax = Math.max(wMax, a.wIn[i], a.wOut[i]);
  }
  a.wMax = wMax;
}

/** A major's crest azimuth (unwrapped) at ln R, carried on at its end pitch outside its table. */
function crestAt(a: SkelArm, lnR: number, sense: number): number {
  const x = (lnR - a.lnR0) / a.dlnR;
  if (x <= 0) return a.phi[0] + (sense * (lnR - a.lnR0)) / a.tanp[0];
  if (x >= a.n - 1) return a.phi[a.n - 1] + (sense * (lnR - a.lnR0 - (a.n - 1) * a.dlnR)) / a.tanp[a.n - 1];
  return lerp(a.phi, x);
}

/**
 * MW2 (the even winding): a lesser arm's crest moved, by the share `even`, onto its even fraction `f` of its gap between
 * the two majors' crests on each ring (gap 0 from the first major round to the second in the sense of growing azimuth,
 * gap 1 from the second back to the first), plus its nudge `off`; its pitch read back off the moved crest.
 */
function evenOut(arm: SkelArm, m0: SkelArm, m1: SkelArm, at: { gap: number; f: number }, off: number, even: number, sense: number): void {
  let shift = 0;
  for (let i = 0; i < arm.n; i++) {
    const lnR = arm.lnR0 + i * arm.dlnR;
    const p0 = crestAt(m0, lnR, sense);
    const p1 = crestAt(m1, lnR, sense);
    const gap0 = wrap(p1 - p0 - Math.PI) + Math.PI;
    let target = (at.gap === 0 ? p0 + at.f * gap0 : p0 + gap0 + at.f * (TAU - gap0)) + off;
    if (i === 0) shift = TAU * Math.round((arm.phi[0] - target) / TAU);
    target += shift;
    arm.phi[i] += even * (target - arm.phi[i]);
  }
  const lo = Math.tan(Math.PI / 180);
  const hi = Math.tan(Math.PI / 3);
  for (let i = 0; i < arm.n; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(arm.n - 1, i + 1);
    const dphi = (arm.phi[b] - arm.phi[a]) * sense;
    arm.tanp[i] = dphi > 0 ? Math.min(hi, Math.max(lo, ((b - a) * arm.dlnR) / dphi)) : hi;
  }
}

/** The winding (rad) from ln R a to b at base tan(pitch) `tanp` times pitchAt (a constant pitch: (b - a) / tanp). */
function windingTo(a: number, b: number, tanp: number, pitchAt: (lnR: number) => number): number {
  const steps = 64;
  const base = (Math.atan(tanp) * 180) / Math.PI;
  let w = 0;
  for (let i = 0; i < steps; i++) {
    const lnR = a + ((i + 0.5) / steps) * (b - a);
    w += (b - a) / steps / Math.tan((Math.min(60, base * pitchAt(lnR)) * Math.PI) / 180);
  }
  return w;
}

/** An arm's sample index (fractional) at radius R, or null outside it. */
function at(a: SkelArm, R: number): number | null {
  const x = (Math.log(R) - a.lnR0) / a.dlnR;
  if (!(x >= 0 && x <= a.n - 1)) return null;
  return x;
}

const lerp = (v: Float64Array, x: number): number => {
  const i = Math.min(v.length - 2, Math.floor(x));
  const f = x - i;
  return v[i] * (1 - f) + v[i + 1] * f;
};

/** An arm's crest azimuth (unwrapped), tan(pitch) and strength at radius R; null outside it. */
export function armAt(a: SkelArm, R: number): { phi: number; tanp: number; strength: number } | null {
  const x = at(a, R);
  if (x === null) return null;
  return { phi: lerp(a.phi, x), tanp: lerp(a.tanp, x), strength: lerp(a.strength, x) };
}

/** S107: an arm's clump multiplier at radius R (1 without patchiness or outside it). */
export function patchAt(a: SkelArm, R: number): number {
  if (!a.patch) return 1;
  const x = at(a, R);
  return x === null ? 1 : lerp(a.patch, x);
}

/** S107: an arm's width at radius R on its inner (side +1) or outer (-1) side, kpc. */
export function sideWidth(a: SkelArm, R: number, side: number): number {
  const t = side >= 0 ? a.wIn : a.wOut;
  if (!t) return a.width;
  const x = at(a, R);
  return x === null ? a.width : a.width * lerp(t, x);
}

/** The nearest ridge to a point: its distance (kpc, across the arm on the point's ring), strength there, arm index and side. */
export interface RidgeHit {
  /** kpc, R |dphi| sin(pitch) on the point's ring; Infinity where no arm crosses it. */
  distance: number;
  /** The ridge's strength where it crosses the point's ring, [0, 1]. */
  strength: number;
  /** Index into skeleton.arms, -1 none. */
  arm: number;
  /** +1 the point lies on the ridge's inner (concave, the centre's) side, -1 its outer. */
  side: number;
  /** The ridge's FWHM there, kpc (S107: on the point's side of the crest). */
  width: number;
  /** S107: the arm's clump multiplier there (1 without patchiness). */
  patch?: number;
}

/**
 * THE REGIONS' READ (exported for the pink regions' builder): for a point (R kpc, phi rad) of the disc's plane, the
 * nearest ridge crossing its ring - the distance to its crest, the ridge's strength there, which arm and which side.
 */
export function ridgeAt(sk: Skeleton, Rplane: number, phi: number): RidgeHit {
  // S109 (A2): read at the skeleton's radius under the oval round the bar (ovalIn; the plane's own without one).
  const R = sk.oval ? ovalIn(sk, Rplane, phi) : Rplane;
  let best: RidgeHit = { distance: Infinity, strength: 0, arm: -1, side: 0, width: sk.width };
  for (let k = 0; k < sk.arms.length; k++) {
    const a = sk.arms[k];
    if (a.ray) {
      // S109: a ray arm read along the ray (skeletonBand's rayColumn).
      const hit = rayHit(a, sk.sense >= 0 ? 1 : -1, R, phi);
      if (hit && hit.distance < best.distance) {
        const strength = lerp(a.strength, hit.x);
        const width = a.wIn && a.wOut ? a.width * lerp(hit.side >= 0 ? a.wIn : a.wOut, hit.x) : a.width;
        best = a.patch || a.wIn ? { distance: hit.distance, strength, arm: k, side: hit.side, width, patch: clumpAt(a, hit.x, -hit.side * hit.distance) } : { distance: hit.distance, strength, arm: k, side: hit.side, width };
      }
      if (!(Math.log(R) >= a.lnR0 + (a.rayRing ?? Infinity) * a.dlnR)) continue;
    }
    const h = armAt(a, R);
    if (!h) continue;
    const d = wrap(phi - h.phi);
    const sin = h.tanp / Math.sqrt(1 + h.tanp * h.tanp);
    const dist = Math.abs(R * d * sin);
    if (dist < best.distance) {
      // The inner side: a point displaced from the crest along the ring in the arm's own sense lies where the arm
      // passes further out, so the arm is outside it.
      const side = Math.sign(d) * sk.sense >= 0 ? 1 : -1;
      if (a.patch || a.wIn) {
        // S109 (A3): the clumps and the side's width at the point's foot on the arm, as the band reads them.
        const cos = 1 / Math.sqrt(1 + h.tanp * h.tanp);
        const xf = Math.min(a.n - 1, Math.max(0, (Math.log(R) - a.lnR0 + (sk.sense >= 0 ? 1 : -1) * d * sin * cos) / a.dlnR));
        const t = side >= 0 ? a.wIn : a.wOut;
        best = { distance: dist, strength: h.strength, arm: k, side, width: t ? a.width * lerp(t, xf) : a.width, patch: clumpAt(a, xf, -(sk.sense >= 0 ? 1 : -1) * R * d * sin) };
      } else best = { distance: dist, strength: h.strength, arm: k, side, width: a.width };
    }
  }
  return best;
}

/** The glow's profile across a ridge: a soft Gaussian of FWHM `width` and a faint wing `wide` (three) times as wide. */
export function bandProfile(d: number, width: number, wing: number, wide = 3): number {
  const s = width / 2.3548;
  const x = d / s;
  return Math.exp(-0.5 * x * x) * (1 - wing) + wing * Math.exp(-0.5 * (x / wide) ** 2);
}

/**
 * The skeleton's band (skeletonBandOn below). S109 (A2): under the oval round the bar the band is drawn in the
 * skeleton's radius and each row resampled along R at ovalIn (linear between columns), the plain band's ring means
 * taken after the resample; byte for byte the old build without an oval.
 */
export function skeletonBand(sk: Skeleton, width: number, height: number, rHi: number, wingAll: number, plainMean: Float64Array | null = null): Float32Array {
  const o = sk.oval;
  if (!o) return skeletonBandOn(sk, width, height, rHi, wingAll, plainMean, null, 0);
  // Only the columns inside the oval's fade move (and read from no further out than its fade): the unclumped band kept
  // for those alone, each row resampled in place from a copy of its first columns.
  const cLast = Math.min(width - 1, Math.ceil((o.r2 / rHi) * width));
  const cols = Math.min(width, cLast + 2);
  const plainAll = plainMean ? new Float32Array(cols * height) : null;
  const out = skeletonBandOn(sk, width, height, rHi, wingAll, plainMean, plainAll, cols);
  const rowCopy = new Float32Array(cols);
  const plainCopy = new Float32Array(cols);
  const plainSum = plainMean ? new Float64Array(cols) : null;
  // The skeleton radius of each column centre's plane radius, by a forward sweep: ovalOut is increasing in R'.
  const fwd = new Float64Array(cols);
  for (let j = 0; j < height; j++) {
    const phi = ((j + 0.5) / height) * TAU;
    const row = j * width;
    for (let c = 0; c < cols; c++) {
      rowCopy[c] = out[row + c];
      if (plainAll) plainCopy[c] = plainAll[j * cols + c];
      fwd[c] = ovalOut(sk, ((c + 0.5) / width) * rHi, phi);
    }
    let i = 0;
    for (let c = 0; c <= cLast; c++) {
      const R = ((c + 0.5) / width) * rHi;
      while (i < cols - 2 && fwd[i + 1] < R) i++;
      // Between the column centres i and i + 1 of the skeleton's grid (before the first: column 0).
      const f = R <= fwd[0] ? 0 : Math.min(1, Math.max(0, (R - fwd[i]) / Math.max(1e-12, fwd[i + 1] - fwd[i])));
      const i0 = R <= fwd[0] ? 0 : i;
      const i1 = Math.min(cols - 1, i0 + 1);
      out[row + c] = rowCopy[i0] * (1 - f) + rowCopy[i1] * f;
      if (plainSum) plainSum[c] += plainCopy[i0] * (1 - f) + plainCopy[i1] * f;
    }
  }
  if (plainMean && plainSum) for (let c = 0; c <= cLast; c++) plainMean[c] = plainSum[c] / height;
  return out;
}

/**
 * The skeleton's band over the shared map's grid (width columns along R over [0, rHi], height rows round the turn,
 * cell-centred, row-major): at each texel the largest strength * bandProfile over the arms crossing its ring.
 * Ring by ring and arm by arm, only the rows within 3.5 sigma of the wing of each crest are touched. S107: `plainMean`,
 * if given (`width` values), takes each ring's mean of the band without the arms' clumps (the light kept per ring is
 * the unclumped arm's, so a ring crossing a bright clump is not dimmed between the arms - concentric bands otherwise).
 */
function skeletonBandOn(sk: Skeleton, width: number, height: number, rHi: number, wingAll: number, plainMean: Float64Array | null, plainAll: Float32Array | null, plainCols: number): Float32Array {
  const out = new Float32Array(width * height);
  // The unclumped band of the ring in hand (one column: every arm crossing it is drawn before the next ring).
  const plain = plainMean ? new Float32Array(height) : null;
  const dPhi = TAU / height;
  // S106 (B5): near an arm's START each texel's strength is read at the FOOT of its perpendicular on the arm (the
  // crest's point nearest it: ln R moved by sense * dphi * sin(p) cos(p)), none where that foot lies before the start;
  // from a few widths along the arm on, on its own ring as before. Read on the ring there too, a low-pitched arm's wing
  // (three widths across: most of the turn on the first ring) began everywhere at once at the start's radius - a
  // circle round the bar. (Read at the foot everywhere, the faded outer ends and the breaks stop square across the
  // wing; on the ring they trail off along it, as the goal's arms do.)
  const sense = sk.sense >= 0 ? 1 : -1;
  // S109: the ray arms' crossings of each row's azimuth (rayTable), once per build.
  const rays = sk.arms.map((a) => (a.ray ? rayTable(a, sense, height) : null));
  // S109 (A3): a ray arm's column gathered here (the ray reading's, then the ring reading's added), then laid into the
  // band: the two readings cross-fade along the arm over [rayRing, rayEnd] (weights summing to 1 on the crest) - each
  // cut square before (the ray's along a ray at rayEnd, the ring's on the circle at rayRing): straight edges and wedges.
  const scrV = new Float32Array(height);
  const scrU = new Float32Array(height);
  const footShare = Math.min(1, Math.max(0, sk.foot ?? 0));
  // S115 (A): the wing's width in ridge widths on the outer side and on the inner (3 and 3 until S115).
  const wideOut = Math.max(0.5, sk.wingWide ?? 3);
  const wideIn = Math.max(0.05, wideOut * (sk.wingIn ?? 1));
  const flushRay =(c: number, w: number, hgt: number, dst: Float32Array, pl: Float32Array | null, pa: Float32Array | null, pc: number): void => {
    for (let j = 0; j < hgt; j++) {
      const v = scrV[j];
      if (v <= 0) continue;
      const o = j * w + c;
      if (v > dst[o]) dst[o] = v;
      const u = scrU[j];
      if (pl && u > pl[j]) pl[j] = u;
      if (pa && u > pa[j * pc + c]) pa[j * pc + c] = u;
    }
  };
  for (let c = 0; c < width; c++) {
    const R = ((c + 0.5) / width) * rHi;
    const lnR = Math.log(R);
    if (plain) plain.fill(0);
    for (let ai = 0; ai < sk.arms.length; ai++) {
      const a = sk.arms[ai];
      // S107: a spur's glow has no wing (its wing, three widths across a short branch, began square across it where
      // the spur leaves its arm: a straight edge in the haze).
      const wing = a.kind === "spur" ? 0 : wingAll;
      const s = a.width / 2.3548;
      // (S107: the core's reach at its widest ragged side; the wing's at the even width.)
      const core = 3.5 * s * (a.wMax ?? 1);
      const reachKpc = wing > 0 ? Math.max(Math.max(wideOut, wideIn) * 3.2 * s, core) : core;
      const ray = rays[ai];
      // The ring reading's share (1 off a ray arm): by the sample where the arm crosses this ring.
      let ringW = 1;
      if (ray) {
        scrV.fill(0);
        scrU.fill(0);
        rayColumn(a, ray, R, height, reachKpc, wing, scrV, scrU, wideOut, wideIn);
        const xr = at(a, R);
        ringW = xr === null ? (R < a.r0 ? 0 : 1) : rayShare(a, xr, false);
      }
      // Inside the arm's start (within a reach of it) its crest carried inward at the start's pitch: texels there
      // whose foot lies on the arm are its band's rounded start.
      const h = ringW > 0 ? (armAt(a, R) ?? armBefore(a, R, reachKpc, sense) ?? (footShare > 0 ? armAfter(a, R, reachKpc, sense) : null)) : null;
      if (!h) {
        if (ray) flushRay(c, width, height, out, plain, c < plainCols ? plainAll : null, plainCols);
        continue;
      }
      const sin = h.tanp / Math.sqrt(1 + h.tanp * h.tanp);
      const cos = 1 / Math.sqrt(1 + h.tanp * h.tanp);
      const half = Math.min(Math.PI, reachKpc / Math.max(1e-6, R * sin));
      const centre = (((h.phi % TAU) + TAU) % TAU) / dPhi - 0.5;
      const jLo = Math.ceil(centre - half / dPhi);
      const jHi = Math.min(jLo + height - 1, Math.floor(centre + half / dPhi));
      const lnEnd = a.lnR0 + (a.n - 1) * a.dlnR;
      // The start's reach along the arm, in ln R: the foot's reading blends into the ring's over the next as much.
      const startLen = Math.max(4 * a.dlnR, (3 * a.width) / a.r0);
      const ringStrength = "strength" in h ? (h.strength as number) : 0;
      const clumped = !!(a.patch || a.wIn);
      for (let j = jLo; j <= jHi; j++) {
        const dphi = (j - centre) * dPhi;
        const foot = lnR + sense * dphi * sin * cos;
        if (foot < a.lnR0) continue;
        const t = Math.min(1, Math.max(0, (foot - a.lnR0 - startLen) / startLen));
        // S109 (A3): `footShare` of the strength read at the foot all along the arm (SkeletonParams.foot).
        const blend = t * t * (3 - 2 * t) * (1 - footShare);
        const xf = Math.min(a.n - 1, (foot - a.lnR0) / a.dlnR);
        const atFoot = blend < 1 ? lerp(a.strength, xf) : 0;
        const strength = (atFoot + (ringStrength - atFoot) * blend) * ringW;
        if (strength <= 1e-3) continue;
        const across = R * dphi * sin;
        const wide = dphi * sense >= 0 ? wideIn : wideOut;
        let u: number;
        let v: number;
        if (clumped) {
          // S107: the clumps and the ragged sides on the crest's core only - the wing (three widths across: much of
          // the ring at a low pitch) read at the even width and unclumped, else each ring's clump would lay a faint
          // arc along the whole wing. S109 (A3): both read at the texel's FOOT on the arm (xf), not on its ring: read
          // on the ring, one ring's clump and side widths lay across the whole core along that ring - at a pitch of
          // 15 degrees an arc four core widths long, crossing the arm obliquely: the fans of straight streaks.
          const side = dphi * sense >= 0 ? a.wIn : a.wOut;
          const ws = (side ? a.width * lerp(side, xf) : a.width) / 2.3548;
          const x = across / ws;
          const core = Math.exp(-0.5 * x * x) * (1 - wing);
          const wingPart = wing * Math.exp(-0.5 * (across / ((wide * a.width) / 2.3548)) ** 2);
          const clump = x * x < 16 ? clumpAt(a, xf, -sense * across) : 1;
          u = strength * (core + wingPart);
          v = strength * ((1 + (clump - 1) * crestShare(x)) * core + wingPart);
        } else {
          u = strength * bandProfile(across, a.width, wing, wide);
          v = u;
        }
        const row = ((j % height) + height) % height;
        if (ray) {
          scrV[row] += v;
          scrU[row] += u;
          continue;
        }
        const o = row * width + c;
        if (v > out[o]) out[o] = v;
        if (plain && u > plain[row]) plain[row] = u;
        if (plainAll && c < plainCols && u > plainAll[row * plainCols + c]) plainAll[row * plainCols + c] = u;
      }
      if (ray) flushRay(c, width, height, out, plain, c < plainCols ? plainAll : null, plainCols);
    }
    if (plain && plainMean) {
      let sum = 0;
      for (let r = 0; r < height; r++) sum += plain[r];
      plainMean[c] = sum / height;
    }
  }
  return out;
}

/** An arm's crest carried inside its start (within `reach` kpc of it) at the start's pitch; null elsewhere. */
function armBefore(a: SkelArm, R: number, reach: number, sense: number): { phi: number; tanp: number } | null {
  if (!(R < a.r0 && R > a.r0 - reach)) return null;
  return { phi: a.phi[0] + (sense * (Math.log(R) - a.lnR0)) / a.tanp[0], tanp: a.tanp[0] };
}

/** S109: an arm's winding turned from its start at each sample, rad (increasing). Cached per arm. */
const turnedCache = new WeakMap<SkelArm, Float64Array>();
function turnedOf(a: SkelArm, sense: number): Float64Array {
  let t = turnedCache.get(a);
  if (!t) {
    t = new Float64Array(a.n);
    for (let i = 0; i < a.n; i++) t[i] = sense * (a.phi[i] - a.phi[0]);
    turnedCache.set(a, t);
  }
  return t;
}

/** S109: the fractional sample where an arm has turned `t` rad (t within [0, its last]), by bisection. */
function sampleAtTurn(turned: Float64Array, t: number): number {
  let lo = 0;
  let hi = turned.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (turned[mid] <= t) lo = mid;
    else hi = mid;
  }
  const d = turned[hi] - turned[lo];
  return lo + (d > 0 ? Math.min(1, Math.max(0, (t - turned[lo]) / d)) : 0);
}

/** S109: an arm's crest radius (kpc) where it has turned `t` rad from its start (its end's past the last). */
export function radiusAtTurn(a: SkelArm, sense: number, t: number): number {
  const turned = turnedOf(a, sense);
  return Math.exp(a.lnR0 + sampleAtTurn(turned, Math.min(turned[a.n - 1], Math.max(0, t))) * a.dlnR);
}

/** S109: a ray arm's crossings of the ray at azimuth phi (rad): fractional samples, inner first. */
function crossings(a: SkelArm, sense: number, phi: number): number[] {
  const turned = turnedOf(a, sense);
  const last = turned[a.n - 1];
  const out: number[] = [];
  for (let t = (((sense * (phi - a.phi[0])) % TAU) + TAU) % TAU; t <= last; t += TAU) out.push(sampleAtTurn(turned, t));
  return out;
}

/** S109: a ray arm's crossings for each of `height` rows (row centres), K to a row: sample (-1 none), R, cos(pitch). */
interface RayTable {
  K: number;
  x: Float32Array;
  r: Float32Array;
  cos: Float32Array;
}
function rayTable(a: SkelArm, sense: number, height: number): RayTable {
  const last = turnedOf(a, sense)[a.n - 1];
  const K = Math.max(1, Math.ceil(last / TAU) + 1);
  const x = new Float32Array(height * K).fill(-1);
  const r = new Float32Array(height * K);
  const cos = new Float32Array(height * K);
  const end = a.rayEnd ?? a.n - 1;
  for (let j = 0; j < height; j++) {
    const list = crossings(a, sense, ((j + 0.5) / height) * TAU).filter((xi) => xi <= end);
    for (let k = 0; k < Math.min(K, list.length); k++) {
      const xi = list[k];
      const t = lerp(a.tanp, Math.min(a.n - 1, xi));
      x[j * K + k] = xi;
      r[j * K + k] = Math.exp(a.lnR0 + xi * a.dlnR);
      cos[j * K + k] = 1 / Math.sqrt(1 + t * t);
    }
  }
  return { K, x, r, cos };
}

/**
 * S109: one column (radius R) of a ray arm's band: on each row the arm's crossing of that row's ray nearest R, the
 * point's distance across the crest (R_k - R) cos(pitch), its strength, clumps and sides there; as the ring reading's
 * arithmetic otherwise (the wing even and unclumped, the plain band for the ring means).
 */
function rayColumn(a: SkelArm, ray: RayTable, R: number, height: number, reachKpc: number, wing: number, outV: Float32Array, outU: Float32Array, wideOut = 3, wideIn = 3): void {
  const { K, x, r, cos } = ray;
  const clumped = !!(a.patch || a.wIn);
  const lnR = Math.log(R);
  for (let j = 0; j < height; j++) {
    // S109 (A3): every crossing within reach, the largest taken (the nearest alone switched to another winding's
    // crossing, at full strength, where the nearest passed rayEnd: a step along the ray), each by its ray share.
    for (let k = 0; k < K; k++) {
      const o = j * K + k;
      if (x[o] < 0) break;
      const d = Math.abs(r[o] - R) * cos[o];
      if (d > reachKpc) continue;
      const share = rayShare(a, x[o], true);
      if (share <= 0) continue;
      // The texel's foot on the arm (moved along it from the crossing by (R - R_k) sin^2(pitch)): its strength, clumps
      // and sides read there, as the ring reading does.
      const lnRk = a.lnR0 + x[o] * a.dlnR;
      const sin2 = 1 - cos[o] * cos[o];
      const xi = Math.min(a.n - 1, Math.max(0, x[o] + ((lnR - lnRk) * sin2) / a.dlnR));
      const strength = lerp(a.strength, xi) * share;
      if (strength <= 1e-3) continue;
      const wide = R <= r[o] ? wideIn : wideOut;
      let u: number;
      let v: number;
      if (clumped) {
        const side = R <= r[o] ? a.wIn : a.wOut;
        const ws = (a.width * (side ? lerp(side, xi) : 1)) / 2.3548;
        const q = d / ws;
        const coreV = Math.exp(-0.5 * q * q) * (1 - wing);
        const wingPart = wing * Math.exp(-0.5 * (d / ((wide * a.width) / 2.3548)) ** 2);
        const clump = q * q < 16 ? clumpAt(a, xi, (R - r[o]) * cos[o]) : 1;
        u = strength * (coreV + wingPart);
        v = strength * ((1 + (clump - 1) * crestShare(q)) * coreV + wingPart);
      } else {
        u = strength * bandProfile(d, a.width, wing, wide);
        v = u;
      }
      if (v > outV[j]) outV[j] = v;
      if (u > outU[j]) outU[j] = u;
    }
  }
}

/**
 * S109 (A3): a ray arm's share of the ray reading (`ray` true) or of the ring reading at its sample x: the ray's 1 up to
 * rayRing, the ring's from rayEnd on, a smoothstep cross-fade between (the two summing to 1).
 */
function rayShare(a: SkelArm, x: number, ray: boolean): number {
  const lo = a.rayRing ?? Infinity;
  const hi = Math.max(lo + 1, a.rayEnd ?? lo + 1);
  const w = smooth01(lo, hi, x);
  return ray ? 1 - w : w;
}

/** S109: a ray arm's nearest crossing of the ray through (R, phi): distance across, sample, side; null if none. */
function rayHit(a: SkelArm, sense: number, R: number, phi: number): { distance: number; x: number; side: number } | null {
  let best: { distance: number; x: number; side: number } | null = null;
  const end = a.rayEnd ?? a.n - 1;
  for (const xi of crossings(a, sense, phi)) {
    if (xi > end) break;
    const Rk = Math.exp(a.lnR0 + xi * a.dlnR);
    const t = lerp(a.tanp, Math.min(a.n - 1, xi));
    const d = Math.abs(Rk - R) / Math.sqrt(1 + t * t);
    // S109 (A3): x the point's foot on the arm (the band's rayColumn), not the crossing.
    const xf = xi + ((Math.log(R) - Math.log(Rk)) * (t * t)) / (1 + t * t) / a.dlnR;
    if (!best || d < best.distance) best = { distance: d, x: Math.min(a.n - 1, Math.max(0, xf)), side: R <= Rk ? 1 : -1 };
  }
  return best;
}

/** An arm sampled every `step` kpc along its crest: plane positions (x = R cos phi, y = R sin phi) and strength. */
export function ridgeLine(a: SkelArm, step: number, plane: Skeleton | null = null): { x: number[]; y: number[]; strength: number[]; r: number[]; phi: number[] } {
  // S109 (A2): with `plane` (the arm's skeleton) x and y are the plane's under its oval round the bar (ovalOut); r and
  // phi stay the skeleton's.
  const sq = plane && plane.oval ? plane : null;
  const x: number[] = [];
  const y: number[] = [];
  const strength: number[] = [];
  const r: number[] = [];
  const phi: number[] = [];
  let lnR = a.lnR0;
  const lnEnd = a.lnR0 + (a.n - 1) * a.dlnR;
  while (lnR <= lnEnd + 1e-12) {
    const R = Math.exp(lnR);
    const h = armAt(a, Math.min(R, Math.exp(lnEnd)))!;
    const Rp = sq ? ovalOut(sq, R, h.phi) : R;
    x.push(Rp * Math.cos(h.phi));
    y.push(Rp * Math.sin(h.phi));
    strength.push(h.strength);
    r.push(R);
    phi.push(((h.phi % TAU) + TAU) % TAU);
    // Along the crest ds = R dlnR / sin(pitch).
    const sin = h.tanp / Math.sqrt(1 + h.tanp * h.tanp);
    lnR += Math.max(1e-5, (step * sin) / R);
  }
  return { x, y, strength, r, phi };
}

/** mulberry32. */
function generator(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * THE REGIONS' SAMPLER (exported for the pink regions' builder): `count` points along the ridges, each arm chosen by
 * its length times its mean strength, a place along it accepted with the ridge's strength there, and laid across the
 * crest by a Gaussian of `spread` times the ridge's FWHM (0: on the crest). Galaxy-frame R (kpc) and phi (rad), the
 * strength at the crest, the arm. Deterministic in (skeleton, count, seed, spread).
 */
export function sampleRidges(sk: Skeleton, count: number, seed: number, spread = 0.3): { radius: Float32Array; azimuth: Float32Array; strength: Float32Array; arm: Int16Array } {
  const next = generator(seed);
  const lines = sk.arms.map((a) => ridgeLine(a, 0.05));
  const weights = lines.map((l) => l.strength.reduce((s, v) => s + v, 0));
  const total = weights.reduce((s, v) => s + v, 0);
  const n = total > 0 ? Math.max(0, Math.floor(count)) : 0;
  const radius = new Float32Array(n);
  const azimuth = new Float32Array(n);
  const strength = new Float32Array(n);
  const arm = new Int16Array(n);
  let k = 0;
  for (let tries = 0; k < n && tries < n * 60; tries++) {
    let u = next() * total;
    let a = 0;
    while (a < weights.length - 1 && u > weights[a]) u -= weights[a++];
    const l = lines[a];
    const i = Math.floor(next() * l.x.length);
    if (next() > l.strength[i]) continue;
    const g = Math.sqrt(-2 * Math.log(Math.max(1e-12, next()))) * Math.cos(TAU * next());
    // Across the crest: along the ring, by the across distance over R sin(pitch).
    const h = armAt(sk.arms[a], l.r[i]);
    const sin = h ? h.tanp / Math.sqrt(1 + h.tanp * h.tanp) : 0.2;
    const d = g * spread * sk.arms[a].width;
    radius[k] = l.r[i];
    azimuth[k] = (((l.phi[i] + d / (l.r[i] * Math.max(0.05, sin))) % TAU) + TAU) % TAU;
    strength[k] = l.strength[i];
    arm[k] = a;
    k++;
  }
  return { radius: radius.subarray(0, k), azimuth: azimuth.subarray(0, k), strength: strength.subarray(0, k), arm: arm.subarray(0, k) };
}

/**
 * The grain's density across a ridge (the sparkle, armsSparkle.ts): dense on the crest, thinning to both sides over
 * about one ridge width, a sparse tail further, all times the ridge's strength to the power `fadePow`. `tail` the
 * tail's level against the crest's.
 */
export function grainDensity(hit: RidgeHit, tail: number, fadePow: number, spread = 1): number {
  if (!(hit.distance < Infinity) || hit.strength <= 0) return 0;
  // S112 (A): `spread` widens the crest's and the shoulder's sigmas (the grain over the band's whole width); 1 S111's.
  const x = hit.distance / Math.max(1e-3, hit.width * spread);
  const v = Math.exp(-0.5 * (x / 0.3) ** 2) * 0.7 + 0.3 * Math.exp(-0.5 * (x / 0.7) ** 2) + tail * Math.exp(-0.5 * (x / 2) ** 2);
  return Math.min(1, v * (hit.patch ?? 1)) * Math.pow(hit.strength, fadePow);
}

/**
 * S109 (A3): the share of an arm's clumps kept at x core sigmas from its crest: 1 on the crest, falling as a gaussian of
 * one sigma (a seventh at two sigmas) - the mottling inside the band only. On the band's flanks, where the core is steep
 * and faint, the clumps drew fine fibres across the gaps between the arms (seen in a dump of the band itself).
 */
function crestShare(x: number): number {
  return Math.exp(-0.5 * x * x);
}

/**
 * S109 (A3): an arm's crest carried past its outer end (within `reach` kpc of it) at the end's pitch, for the foot's
 * reading (SkeletonParams.foot): the band's texels just outside the end's ring whose foot lies on the arm. Without it the
 * band stopped on that ring right across the arm - a straight edge at each outer end (seen in a dump of the band).
 */
function armAfter(a: SkelArm, R: number, reach: number, sense: number): { phi: number; tanp: number } | null {
  if (!(R > a.r1 && R < a.r1 + reach)) return null;
  const last = a.n - 1;
  return { phi: a.phi[last] + (sense * (Math.log(R) - a.lnR0 - last * a.dlnR)) / a.tanp[last], tanp: a.tanp[last] };
}
