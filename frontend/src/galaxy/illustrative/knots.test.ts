// The pink HII regions (S106, BUILD_VIII row 106): the arithmetic of knotsMath.ts and the feature's registration.

import { describe, expect, it } from "vitest";

import { features, illDefaults, illKey } from "./index";
import { knots } from "./knots";
import { groupGate, laneLineOf, modelLightRef, paretoRadius, placeOnSkeleton, saturated, skeletonAttributes, skeletonLobes } from "./knotsPlace";
import { shapeOf as laneShapeOf } from "./lanes";
import type { Piece } from "./lanesMap";
import { armAt, buildSkeleton, ridgeAt } from "./skeleton";
import {
  CORE_COLOUR,
  MAX_BLOBS,
  PINK,
  type Placement,
  armWeight,
  brightest,
  compressLight,
  hash01,
  quantile,
  radialWeight,
  regionAttributes,
  regionBlobs,
  regionColour,
  regionRadius,
  ringContrast,
  ringRanges,
} from "./knotsMath";

describe("the regions' size", () => {
  it("is the radius times the multiplier, clamped to the floor and the ceiling", () => {
    expect(regionRadius(10, 8, 40, 150)).toBe(80);
    expect(regionRadius(2, 8, 40, 150)).toBe(40);
    expect(regionRadius(70, 8, 40, 150)).toBe(150);
    expect(regionRadius(NaN, 8, 40, 150)).toBe(40);
    expect(regionRadius(0, 8, 40, 150)).toBe(40);
    // A ceiling under the floor: the floor.
    expect(regionRadius(10, 8, 100, 50)).toBe(100);
  });
});

describe("the light's compression", () => {
  it("is ref (L / ref)^power: the reference fixed, the range shrunk, nothing for none", () => {
    expect(compressLight(100, 100, 0.3)).toBeCloseTo(100, 12);
    expect(compressLight(1e4, 100, 0.5)).toBeCloseTo(1000, 9);
    expect(compressLight(1, 100, 0.5)).toBeCloseTo(10, 12);
    expect(compressLight(5, 100, 1)).toBeCloseTo(5, 12);
    expect(compressLight(0, 100, 0.5)).toBe(0);
    expect(compressLight(-1, 100, 0.5)).toBe(0);
    expect(compressLight(Infinity, 100, 0.5)).toBe(0);
    // Six decades of H-alpha come out as under two at power 0.3.
    expect(Math.log10(compressLight(1e6, 1, 0.3) / compressLight(1, 1, 0.3))).toBeCloseTo(1.8, 12);
  });

  it("takes its reference at a quantile of the positive values", () => {
    expect(quantile([0, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBe(9);
    expect(quantile([], 0.9)).toBe(0);
  });

  it("keeps the brightest N, brightest first, ties by index", () => {
    expect(brightest([1, 5, 0, 5, 3], 3)).toEqual([1, 3, 4]);
    expect(brightest([1, 5, 0, 5, 3], 10)).toEqual([1, 3, 4, 0]);
  });
});

describe("the arm weight", () => {
  it("is min(1, (t / level)^power)", () => {
    expect(armWeight(0.8, 0.8, 3)).toBe(1);
    expect(armWeight(1, 0.8, 3)).toBe(1);
    expect(armWeight(0.4, 0.8, 3)).toBeCloseTo(0.125, 12);
    expect(armWeight(0, 0.8, 3)).toBe(0);
    expect(armWeight(0.1, 0.8, 0)).toBe(1);
  });

  // A grid of 2 R cells by 4 phi cells: the inner ring with contrast 0.5..2, the outer flat at 1.
  const data = new Float32Array(2 * 4 * 4);
  const contrast = [
    [0.5, 1],
    [1, 1],
    [2, 1],
    [1.5, 1],
  ];
  contrast.forEach((row, j) => row.forEach((c, i) => (data[(j * 2 + i) * 4 + 3] = c)));
  const placement: Placement = { data, width: 2, height: 4, rLo: 0, rHi: 2 };

  it("reads the contrast relative to its own ring, flat where the ring has none", () => {
    const ranges = ringRanges(placement);
    expect(Array.from(ranges)).toEqual([0.5, 2, 1, 1]);
    const at = (j: number) => ((j + 0.5) / 4) * 2 * Math.PI;
    expect(ringContrast(placement, ranges, 0.5, at(0), 0.05)).toBe(0);
    expect(ringContrast(placement, ranges, 0.5, at(2), 0.05)).toBe(1);
    expect(ringContrast(placement, ranges, 0.5, at(3), 0.05)).toBeCloseTo(2 / 3, 6);
    // phi wraps: -pi/4 is the last sector's.
    expect(ringContrast(placement, ranges, 0.5, at(3) - 2 * Math.PI, 0.05)).toBeCloseTo(2 / 3, 6);
    expect(ringContrast(placement, ranges, 1.5, at(2), 0.05)).toBe(0.05);
    expect(ringContrast(placement, ranges, 2.5, at(2), 0.05)).toBeNull();
  });

  it("and the radial fade: 1 inside, nothing past the width, fading in under the inner radius", () => {
    expect(radialWeight(5, 11, 3, 0)).toBe(1);
    expect(radialWeight(12.5, 11, 3, 0)).toBeCloseTo(0.5, 12);
    expect(radialWeight(14, 11, 3, 0)).toBe(0);
    expect(radialWeight(0.2, 11, 3, 1.5)).toBe(0);
    expect(radialWeight(1.5, 11, 3, 1.5)).toBe(1);
  });

  it("weights the regions' attributes, which are compacted to the regions drawn", () => {
    // Three regions on the inner ring at sectors 0, 2, 3, one past the grid.
    const at = (j: number) => ((j + 0.5) / 4) * 2 * Math.PI;
    const places = [
      [0.5, at(0)],
      [0.5, at(2)],
      [0.5, at(3)],
      [1.2, at(1)],
    ];
    const positions = new Float32Array(places.flatMap(([r, phi]) => [r * Math.cos(phi), 0, -r * Math.sin(phi)]));
    const flux = new Float32Array([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
    const extent = new Float32Array([10, 10, 10, 10]);
    const local = { armPower: 1, armLevel: 1, armFlat: 0.5, fadeR: 30, fadeWidth: 1, innerR: 0, count: 10, lumPower: 1, pink: 0 };
    const a = regionAttributes({ positions, flux, extent }, local, placement);
    // Region 0 at t = 0 is not drawn; region 1 (t = 1) the brightest, then region 2 (t = 2/3), then region 3 (flat, 0.5).
    expect(a.order).toEqual([1, 2, 3]);
    expect(a.light[0]).toBeCloseTo(1, 5);
    expect(a.light[3]).toBeCloseTo(2 / 3, 5);
    expect(a.light[6]).toBeCloseTo(0.5, 5);
    expect(Array.from(a.positions.subarray(0, 3))).toEqual(Array.from(positions.subarray(3, 6)));
    expect(a.radius.length).toBe(3);
    // Without a placement every arm weight is 1.
    expect(regionAttributes({ positions, flux, extent }, local, null).order).toEqual([0, 1, 2, 3]);
  });
});

describe("the colour", () => {
  it("mixes the region's own colour toward the pink, at mean 1", () => {
    expect(regionColour([2, 2, 2], 0, 0).map((v) => +v.toFixed(12))).toEqual([1, 1, 1]);
    const pink = regionColour([1, 1, 1], 1, 0);
    pink.forEach((v, k) => expect(v).toBeCloseTo(PINK[k], 12));
    const half = regionColour([1, 1, 1], 0.5, 0);
    expect((half[0] + half[1] + half[2]) / 3).toBeCloseTo(1, 12);
    expect(half[0]).toBeGreaterThan(1);
    expect(CORE_COLOUR[2]).toBeGreaterThan(CORE_COLOUR[0]);
  });

  it("goes past the pink toward a deep red below 0 on the magenta slider, every channel positive to its end", () => {
    const red = regionColour([1, 1, 1], 1, -1);
    expect((red[0] + red[1] + red[2]) / 3).toBeCloseTo(1, 12);
    red.forEach((v) => expect(v).toBeGreaterThan(0));
    expect(red[2] / red[0]).toBeLessThan(PINK[2] / PINK[0]);
  });
});

describe("the hash and the shape", () => {
  it("is stable: the same index and salt give the same value, in [0, 1)", () => {
    expect(hash01(12345, 7)).toBe(hash01(12345, 7));
    expect(hash01(0, 0)).toBe(0);
    const seen = new Set<number>();
    for (let i = 1; i < 2000; i += 1) {
      const v = hash01(i, 3);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      seen.add(v);
    }
    expect(seen.size).toBe(1999);
    // Its mean is about a half.
    let s = 0;
    for (let i = 0; i < 10000; i += 1) s += hash01(i, 11);
    expect(s / 10000).toBeGreaterThan(0.48);
    expect(s / 10000).toBeLessThan(0.52);
    expect(regionBlobs(42, 4, 1, 1)).toEqual(regionBlobs(42, 4, 1, 1));
  });

  it("gives each region its sub-blobs, weights summing to 1, the unused weighing nothing", () => {
    const b = regionBlobs(7, 2, 1, 1);
    expect(b.length).toBe(MAX_BLOBS);
    expect(b[0][3] + b[1][3]).toBeCloseTo(1, 12);
    expect(b[2][3]).toBe(0);
    expect(b[3][3]).toBe(0);
    expect(Math.hypot(b[0][0], b[0][1])).toBeLessThanOrEqual(0.25 + 1e-12);
    expect(Math.hypot(b[1][0], b[1][1])).toBeGreaterThanOrEqual(0.5 - 1e-12);
    const round = regionBlobs(7, 4, 0, 1);
    for (const blob of round) expect(Math.hypot(blob[0], blob[1])).toBe(0);
    expect(regionBlobs(7, 4, 1, 2)[0][2]).toBeCloseTo(2 * regionBlobs(7, 4, 1, 1)[0][2], 12);
  });
});

describe("the feature", () => {
  it("registers, draws in place of the knots by default, and every default lies in its control's range", () => {
    expect(features()).toContain(knots);
    expect(knots.layer).toBeDefined();
    for (const template of [null, "milky_way", "ngc_4414"]) {
      const d = illDefaults(template);
      for (const c of knots.controls) {
        const v = d[illKey(knots, c)];
        expect(v).toBeGreaterThanOrEqual(c.min);
        expect(v).toBeLessThanOrEqual(c.max);
        expect(c.about).toMatch(/Illustrative|appearance/);
        if (c.log) expect(c.min).toBeGreaterThan(0);
      }
    }
    expect(knots.replacesKnots?.({ draw: 1 })).toBe(true);
    expect(knots.replacesKnots?.({ draw: 0 })).toBe(false);
    expect(new Set(knots.controls.map((c) => c.key)).size).toBe(knots.controls.length);
  });
});

describe("the regions on the skeleton (S106, K: knots.ts place = 1, knotsPlace.ts)", () => {
  const tanp = Math.tan((12 * Math.PI) / 180);
  const pieces: Piece[] = [0, 1].flatMap((c) =>
    [0, 1, 2].map((o) => ({ chain: c, order: o, r0: 5 * Math.exp(o * 0.8 * tanp), phi0: c * Math.PI + 1 + o * 0.8, pitchDeg: 12, extent: 0.8, join: 0 })),
  );
  const sk = buildSkeleton({ pieces, bar: { halfLength: 4, angle: 0.6 } }, { lesser: 2, spurs: 2 });
  const p = { ...illDefaults("milky_way") } as Record<string, number>;
  // (S116 B2: the structure is checked with the bar ends as S106 laid them; barEndLoose has its own test below.)
  const local: Record<string, number> = { ...Object.fromEntries(knots.controls.map((c) => [c.key, p[illKey(knots, c)]])), barEndLoose: 1 };

  it("is the Milky Way's default and not NGC 4414's", () => {
    expect(illDefaults("milky_way")["knots.place"]).toBe(1);
    expect(illDefaults("ngc_4414")["knots.place"]).toBe(0);
  });

  it("lays about `total` regions, deterministically, all on a ridge and biased to its inner edge", () => {
    const t0 = performance.now();
    const a = placeOnSkeleton(sk, local);
    const ms = performance.now() - t0;
    expect(ms).toBeLessThan(300);
    expect(placeOnSkeleton(sk, local)).toEqual(a);
    const nebulae = a.filter((r) => r.kind === 0);
    // About `total`: fewer where the gaps leave no room on the ridges. (S114: this skeleton lies wholly inside the
    // Milky Way's inner zone, thinned there by innerGroups and innerKeep - the count is read without that thinning.)
    const outer = placeOnSkeleton(sk, { ...local, innerGroups: 0, innerKeep: 1 }).filter((r) => r.kind === 0);
    // S115 (B): the inner thinning is mild now (innerGroups 0.4, innerKeep 0.8) and the bunches small and 0.3 kpc
    // apart, so this short skeleton's ridges are full either way (601 against 598 without the thinning) and hold
    // about half of `total` (0.54; 0.74 at S112's gap of 0.15 kpc).
    // S115 (the lead's pick, total 600 / groups 0.6): the bare share outside is now LARGER than the inner zone's
    // (innerGroups 0.4 in place of groups 0.6), so on this skeleton, which lies wholly inside the inner zone, the
    // inner rule leaves more regions than the plain share does (405 against 358): bounded both ways.
    expect(nebulae.length).toBeLessThan(1.25 * outer.length);
    expect(nebulae.length).toBeGreaterThan(0.75 * outer.length);
    expect(outer.length).toBeGreaterThan(0.45 * local.total);
    expect(nebulae.length).toBeLessThan(1.2 * local.total + 40);
    let inner = 0;
    let inside = 0;
    for (const r of nebulae) {
      const hit = ridgeAt(sk, Math.hypot(r.x, r.y), Math.atan2(r.y, r.x));
      // Inside the arms' start (a bar-end complex's inner members): no arm crosses the ring.
      if (hit.distance === Infinity) {
        inside += 1;
        continue;
      }
      // None floats in the inter-arm disc: within two ridge widths of a crest.
      // (S107: scattered 0.4 widths across, with the complexes: within two and a half.)
      expect(hit.distance).toBeLessThan(2.5 * hit.width);
      if (hit.side > 0) inner += 1;
    }
    // (S117 B: total 600 -> 400 and bunches of 3.5 - the bar ends' complexes, whose inner members are these, are as many
    // as before among fewer regions: 10 of 476, so 2.5 %, not 2 %.)
    // (S119: the Milky Way's total 550 -> 300 (lane B) -> 500 (the lead's picks); the bound was widened to 3 % at 300, when
    // the same bar-end complexes sat among fewer regions - 9 of 331 - and holds at 500.)
    expect(inside).toBeLessThan(0.03 * nebulae.length);
    // (S107: the Milky Way's regions scattered 0.4 widths across, not 0.15: still mostly on the inner side.)
    expect(inner / nebulae.length).toBeGreaterThan(0.65);
    // The blue-white points beside them.
    expect(a.some((r) => r.kind === 1)).toBe(true);
  });

  it("draws sizes from a steep spread: many small, few large, within the floor and the ceiling", () => {
    const radii = placeOnSkeleton(sk, local).filter((r) => r.kind === 0).map((r) => r.radius);
    const small = radii.filter((r) => r < 2 * local.sizeMin).length;
    // (S109: "large" four floors - the ceiling came down to 110 pc, 4.4 floors, so half of it no longer meant large.)
    const large = radii.filter((r) => r > Math.min(4 * local.sizeMin, 0.9 * local.sizeMax)).length;
    expect(small / radii.length).toBeGreaterThan(0.4);
    expect(large).toBeGreaterThan(0);
    expect(large / radii.length).toBeLessThan(0.25); // S112 (B): floor 10 pc, slope 1.2 - a wider spread (pin-points to patches), 0.19 of them past four floors
    for (const r of radii) expect(r).toBeGreaterThanOrEqual(local.sizeMin);
    for (const r of radii) expect(r).toBeLessThanOrEqual(local.sizeMax);
    expect(paretoRadius(1, 10, 100, 1)).toBe(10);
    expect(paretoRadius(0.2, 10, 100, 1)).toBeCloseTo(50, 9);
    expect(paretoRadius(1e-6, 10, 100, 1)).toBe(100);
  });

  it("puts a bright complex at each bar end (the major arms' starts), none with barEnds 0", () => {
    const a = placeOnSkeleton(sk, local);
    for (const k of [0, 1]) {
      const arm = sk.arms[k];
      const crest = armAt(arm, arm.r0 * 1.06)!;
      const x = arm.r0 * 1.06 * Math.cos(crest.phi);
      const y = arm.r0 * 1.06 * Math.sin(crest.phi);
      const near = a.filter((r) => r.kind === 0 && Math.hypot(r.x - x, r.y - y) < 0.8);
      expect(near.some((r) => r.radius === local.sizeMax && r.light > local.barEnds)).toBe(true);
    }
    // A region's light at most (sizeMax / sizeMin)^lightSize; a bar end's member barEnds times that.
    const top = Math.pow(local.sizeMax / local.sizeMin, local.lightSize);
    expect(a.filter((r) => r.light > 2 * top).length).toBeGreaterThanOrEqual(2);
    const none = placeOnSkeleton(sk, { ...local, barEnds: 0, complexes: 0 });
    expect(none.some((r) => r.light > top * 1.0001)).toBe(false);
  });

  it("S116 (B2): loosens a bar end's complex only when asked (barEndLoose 1 the same placement)", () => {
    const a = placeOnSkeleton(sk, local);
    expect(placeOnSkeleton(sk, { ...local, barEndLoose: 1 })).toEqual(a);
    expect(p["knots.barEndLoose"]).toBe(2.5);
    const loose = placeOnSkeleton(sk, { ...local, barEndLoose: 2.5 });
    // (The draws are kept; a few bunches near the ends are kept or dropped by the wider members' gaps.)
    expect(Math.abs(loose.length - a.length)).toBeLessThan(0.02 * a.length);
    // The two bar ends' first members (the first regions placed) no longer the ceiling's ball.
    expect(a[0].radius).toBe(local.sizeMax);
    expect(loose[0].radius).toBeLessThan(local.sizeMax);
    // Spread wider about the end: the members' mean distance from their centre grows.
    const n = Math.max(3, Math.round((local.bunch ?? 4) * 1.5 * (local.complexMembers ?? 1)));
    const spread = (rs: typeof a) => {
      const m = rs.slice(0, n);
      const cx = m.reduce((s, r) => s + r.x, 0) / n;
      const cy = m.reduce((s, r) => s + r.y, 0) / n;
      return m.reduce((s, r) => s + Math.hypot(r.x - cx, r.y - cy), 0) / n;
    };
    expect(spread(loose)).toBeGreaterThan(1.5 * spread(a));
  });

  it("S107: keeps the S106 placement at the new controls' zeros; no bunch on a weak ridge; complexes on the majors", () => {
    const s106 = { ...local, minStrength: 0, patchPow: 0, complexes: 0 };
    const { minStrength: _m, patchPow: _p, complexes: _c, ...bare } = s106;
    void _m;
    void _p;
    void _c;
    expect(placeOnSkeleton(sk, s106)).toEqual(placeOnSkeleton(sk, bare));
    const strong = placeOnSkeleton(sk, { ...s106, minStrength: 0.5, barEnds: 0, sparkle: 0 });
    // (A bunch's members spread along the arm and across it, so a few stand where the ridge is a little weaker.)
    const weak = strong.filter((r) => ridgeAt(sk, Math.hypot(r.x, r.y), Math.atan2(r.y, r.x)).strength < 0.4).length;
    expect(strong.length).toBeGreaterThan(0);
    expect(weak).toBeLessThan(0.05 * strong.length);
    const top = Math.pow(local.sizeMax / local.sizeMin, local.lightSize);
    const withC = placeOnSkeleton(sk, { ...s106, barEnds: 0, sparkle: 0, complexes: 6, complexGain: 4 });
    const bright = withC.filter((r) => r.light > top * 1.0001);
    expect(bright.length).toBeGreaterThanOrEqual(6);
    // Each within reach of a major arm's crest (the members spread along and across it).
    for (const r of bright) {
      const R = Math.hypot(r.x, r.y);
      const phi = Math.atan2(r.y, r.x);
      const near = sk.arms.some((a) => {
        if (a.kind !== "major") return false;
        const h = armAt(a, R);
        if (!h) return R < a.r0 + 3 * a.width;
        const d = Math.abs(Math.atan2(Math.sin(phi - h.phi), Math.cos(phi - h.phi)));
        return R * d * (h.tanp / Math.sqrt(1 + h.tanp * h.tanp)) < 3 * a.width;
      });
      expect(near).toBe(true);
    }
  });

  it("gives each region lobes along the arm, hues between the two pinks, and the attributes' lengths", () => {
    const { blobs, tint } = skeletonLobes(5, 0, 4, 1, 1, 3);
    expect(blobs.reduce((s, b) => s + b[3], 0)).toBeCloseTo(1, 9);
    const along = blobs.reduce((s, b) => s + Math.abs(b[0]), 0);
    const across = blobs.reduce((s, b) => s + Math.abs(b[1]), 0);
    expect(along).toBeGreaterThan(0);
    expect(across).toBeGreaterThanOrEqual(0);
    for (const t of tint) expect(t >= 0 && t < 1).toBe(true);
    const regions = placeOnSkeleton(sk, local);
    const at = skeletonAttributes(regions, local, 2);
    expect(at.positions.length).toBe(3 * regions.length);
    expect(at.tint.length).toBe(4 * regions.length);
    // Red-pink: red the strongest channel, green the weakest.
    const k = regions.findIndex((r) => r.kind === 0);
    expect(at.light[3 * k]).toBeGreaterThan(2 * Math.max(at.light[3 * k + 1], at.light[3 * k + 2]));
    expect(at.light2[3 * k]).toBeGreaterThan(2 * Math.max(at.light2[3 * k + 1], at.light2[3 * k + 2]));
    // The more magenta colour the bluer.
    expect(at.light2[3 * k + 2] / at.light2[3 * k]).toBeGreaterThan(at.light[3 * k + 2] / at.light[3 * k]);
    // The scene's frame: z = -y, the disc's plane y = 0.
    expect(at.positions[3 * k + 2]).toBeCloseTo(-regions[k].y, 5);
    expect(at.positions[3 * k + 1]).toBe(0);
    expect(modelLightRef(new Float32Array([3, 3, 3, 1, 1, 1]))).toBe(3);
  });
});

describe("the complexes and ragged regions (S107, MW2)", () => {
  const tanp = Math.tan((12 * Math.PI) / 180);
  const pieces: Piece[] = [0, 1].flatMap((c) =>
    [0, 1, 2].map((o) => ({ chain: c, order: o, r0: 5 * Math.exp(o * 0.8 * tanp), phi0: c * Math.PI + 1 + o * 0.8, pitchDeg: 12, extent: 0.8, join: 0 })),
  );
  const sk = buildSkeleton({ pieces, bar: { halfLength: 4, angle: 0.6 } }, { lesser: 2, spurs: 4 });
  const base = { total: 300, complexes: 6, complexGain: 5, barEnds: 8, sparkle: 3, minStrength: 0.25 };

  it("places as before at the new controls' defaults", () => {
    const a = placeOnSkeleton(sk, base);
    expect(placeOnSkeleton(sk, { ...base, complexMembers: 1, complexSpread: 1, satellites: 0, halo: 0, haloSize: 3, spurCrest: 0 })).toEqual(a);
    expect(a.some((r) => r.kind === 2)).toBe(false);
    for (const key of ["complexMembers", "complexSpread", "satellites", "halo", "ragged", "spurCrest"]) {
      const c = knots.controls.find((x) => x.key === key)!;
      expect(c.perTemplate?.ngc_4414).toBeUndefined();
      expect(c.default).toBe(key === "complexMembers" || key === "complexSpread" ? 1 : 0);
    }
  });

  it("gives each complex more members, satellites and a soft halo without a core", () => {
    const plain = placeOnSkeleton(sk, base).filter((r) => r.kind === 0).length;
    const rich = placeOnSkeleton(sk, { ...base, complexMembers: 2, satellites: 5, halo: 0.5, haloSize: 2 });
    expect(rich.filter((r) => r.kind === 0).length).toBeGreaterThan(plain);
    const halos = rich.filter((r) => r.kind === 2);
    // One per complex and per bar end.
    expect(halos.length).toBeGreaterThanOrEqual(2);
    expect(halos.length).toBeLessThanOrEqual(8);
    for (const h of halos) expect(h.radius).toBeCloseTo(2 * 200, 6);
    const attrs = skeletonAttributes(rich, { ...base, coreShare: 1 }, 1);
    rich.forEach((r, k) => {
      if (r.kind === 2) expect(attrs.core[3 * k] + attrs.core[3 * k + 1] + attrs.core[3 * k + 2]).toBe(0);
    });
    const { blobs } = skeletonLobes(7, 2, 4, 1, 1, 4);
    expect(blobs.reduce((s, b) => s + b[3], 0)).toBeCloseTo(1, 9);
    // Laid along the arm: the outer lobes further along than across.
    expect(Math.abs(blobs[0][0])).toBeGreaterThan(5 * Math.abs(blobs[0][1]));
  });

  it("turns a region's core toward its own pink by corePink (S119 B: a brighter heart of the same hue, no white ball)", () => {
    const regions = [{ id: 3, kind: 0, x: 5, y: 0, tx: 0, ty: 1, radius: 40, light: 1 }] as unknown as Parameters<typeof skeletonAttributes>[0];
    const p = { pink: 1, magenta: 0.1, coreShare: 1, coreBlue: 0 };
    const white = skeletonAttributes(regions, p, 1);
    const pink = skeletonAttributes(regions, { ...p, corePink: 1 }, 1);
    // 0 leaves the white core as before; 1 gives the core the lobe's own colour.
    expect(Array.from(white.core)).toEqual([1, 1, 1]);
    for (let ch = 0; ch < 3; ch++) expect(pink.core[ch]).toBeCloseTo(pink.light[ch], 6);
    expect(pink.core[0]).toBeGreaterThan(pink.core[1]);
  });

  it("draws a spur's regions onto its crest", () => {
    const spurs = sk.arms.map((a, k) => (a.kind === "spur" ? k : -1)).filter((k) => k >= 0);
    const offCrest = (crest: number) => {
      const d: number[] = [];
      for (const r of placeOnSkeleton(sk, { ...base, total: 900, complexes: 0, barEnds: 0, sparkle: 0, spurCrest: crest, across: 0.4, bunchLen: 0 })) {
        const hit = ridgeAt(sk, Math.hypot(r.x, r.y), Math.atan2(r.y, r.x));
        if (spurs.includes(hit.arm)) d.push(hit.distance / hit.width);
      }
      return d.reduce((s, v) => s + v, 0) / Math.max(1, d.length);
    };
    expect(offCrest(1)).toBeLessThan(0.8 * offCrest(0));
  });
});

describe("the regions in groups, saturated, with blue knots at the bar tips (S112, B)", () => {
  const tanp = Math.tan((12 * Math.PI) / 180);
  const pieces: Piece[] = [0, 1].flatMap((c) =>
    [0, 1, 2].map((o) => ({ chain: c, order: o, r0: 5 * Math.exp(o * 0.8 * tanp), phi0: c * Math.PI + 1 + o * 0.8, pitchDeg: 12, extent: 0.8, join: 0 })),
  );
  const sk = buildSkeleton({ pieces, bar: { halfLength: 4, angle: 0.6 } }, { lesser: 2, spurs: 2 });
  const base = { total: 600, gap: 0.15, complexes: 0, barEnds: 8, sparkle: 2, minStrength: 0.1 };

  it("place as before at the new controls' defaults", () => {
    const a = placeOnSkeleton(sk, base);
    expect(placeOnSkeleton(sk, { ...base, groups: 0, groupLength: 2, tipPoints: 0, tipGain: 1, tipSpread: 1.5 })).toEqual(a);
    expect(skeletonAttributes(a, { ...base, sat: 1 }, 1)).toEqual(skeletonAttributes(a, base, 1));
  });

  it("leave bare stretches: fewer regions, and a gate that is 0 or 1 over most of an arm", () => {
    const plain = placeOnSkeleton(sk, { ...base, total: 20000 }).filter((r) => r.kind === 0).length;
    const grouped = placeOnSkeleton(sk, { ...base, total: 20000, groups: 0.6 }).filter((r) => r.kind === 0).length;
    expect(grouped).toBeLessThan(0.75 * plain);
    const arm = sk.arms[0];
    let bare = 0;
    let n = 0;
    for (let R = arm.r0; R < arm.r1; R += 0.02, n++) if (groupGate(arm, 0, R, 0.6, 1.5, 7) < 0.5) bare++;
    expect(bare / n).toBeGreaterThan(0.3);
    expect(bare / n).toBeLessThan(0.9);
    expect(groupGate(arm, 0, arm.r0 + 1, 0, 1.5, 7)).toBe(1);
  });

  it("saturates the pink away from grey, keeping its mean", () => {
    const c = saturated([1.6, 0.6, 0.8], 2);
    expect((c[0] + c[1] + c[2]) / 3).toBeCloseTo(1, 9);
    expect(c[0] - c[1]).toBeGreaterThan(1.0);
    expect(Math.min(...c)).toBeGreaterThan(0);
    expect(saturated([1.6, 0.6, 0.8], 1)).toEqual([1.6, 0.6, 0.8]);
  });

  it("scatters blue-white knots about each bar end", () => {
    const a = placeOnSkeleton(sk, { ...base, sparkle: 0 }).filter((r) => r.kind === 1).length;
    const b = placeOnSkeleton(sk, { ...base, sparkle: 0, tipPoints: 20 }).filter((r) => r.kind === 1).length;
    expect(b - a).toBe(40);
  });
});

describe("the regions' nebulosity (S112, B second pass)", () => {
  const tanp = Math.tan((12 * Math.PI) / 180);
  const pieces: Piece[] = [0, 1].flatMap((c) =>
    [0, 1, 2].map((o) => ({ chain: c, order: o, r0: 5 * Math.exp(o * 0.8 * tanp), phi0: c * Math.PI + 1 + o * 0.8, pitchDeg: 12, extent: 0.8, join: 0 })),
  );
  const sk = buildSkeleton({ pieces, bar: { halfLength: 4, angle: 0.6 } }, { lesser: 2, spurs: 2 });
  const base = { total: 400, gap: 0.15, complexes: 0, barEnds: 0, sparkle: 0, minStrength: 0.1, sizeMin: 10, sizeMax: 80, slope: 1.2 };
  it("places as before at its default and wraps each larger region in one wide coreless halo", () => {
    const a = placeOnSkeleton(sk, base);
    expect(placeOnSkeleton(sk, { ...base, haze: 0, hazeSize: 3, hazeFrom: 2 })).toEqual(a);
    const b = placeOnSkeleton(sk, { ...base, haze: 0.5, hazeSize: 3, hazeFrom: 2 });
    const large = a.filter((r) => r.kind === 0 && r.radius >= 20);
    const halos = b.filter((r) => r.kind === 2);
    expect(halos.length).toBe(large.length);
    expect(halos[0].radius).toBeCloseTo(3 * large[0].radius, 9);
    expect(b.slice(0, a.length)).toEqual(a);
  });

  it("(S113) carries no veil on the halo: its light is added, every other point keeps the veil", () => {
    const b = placeOnSkeleton(sk, { ...base, haze: 0.5, hazeSize: 3, hazeFrom: 2 });
    const at = skeletonAttributes(b, { ...base, haze: 0.5 }, 1);
    b.forEach((r, k) => expect(at.veil[k]).toBe(r.kind === 2 ? 0 : 1));
    expect(b.some((r) => r.kind === 2)).toBe(true);
  });
});

describe("the inner zone's regions thinned (S114, B)", () => {
  const tanp = Math.tan((12 * Math.PI) / 180);
  const pieces: Piece[] = [0, 1].flatMap((c) =>
    [0, 1, 2].map((o) => ({ chain: c, order: o, r0: 5 * Math.exp(o * 0.8 * tanp), phi0: c * Math.PI + 1 + o * 0.8, pitchDeg: 12, extent: 0.8, join: 0 })),
  );
  const sk = buildSkeleton({ pieces, bar: { halfLength: 4, angle: 0.6 } }, { lesser: 2, spurs: 2 });
  const base = { total: 4000, gap: 0.15, complexes: 0, barEnds: 8, sparkle: 0, minStrength: 0.1, groups: 0.3 };
  const inside = (rs: { x: number; y: number; kind: number }[], R: number) => rs.filter((r) => r.kind === 0 && Math.hypot(r.x, r.y) < R).length;

  it("place as before at the new controls' defaults", () => {
    expect(placeOnSkeleton(sk, { ...base, innerGroups: 0, innerGroupsR: 6, innerKeep: 1 })).toEqual(placeOnSkeleton(sk, base));
  });

  it("leave fewer regions inside the zone and the outer ones much as they were", () => {
    const a = placeOnSkeleton(sk, base);
    const b = placeOnSkeleton(sk, { ...base, innerGroups: 0.7, innerGroupsR: 6, innerKeep: 0.5 });
    expect(inside(b, 5)).toBeLessThan(0.6 * inside(a, 5));
    // S114 review: the outer ones, past the zone's ramp (6 + 1 kpc), much as they were (measured 2279 against 2352).
    const outside = (rs: { x: number; y: number; kind: number }[]) => rs.filter((r) => r.kind === 0 && Math.hypot(r.x, r.y) > 8).length;
    expect(outside(a)).toBeGreaterThan(500);
    expect(Math.abs(outside(b) - outside(a))).toBeLessThan(0.1 * outside(a));
  });
});

describe("the regions strung on the dust lane, the points after the bloom (S115, B)", () => {
  const tanp = Math.tan((12 * Math.PI) / 180);
  const pieces: Piece[] = [0, 1].flatMap((c) =>
    [0, 1, 2].map((o) => ({ chain: c, order: o, r0: 5 * Math.exp(o * 0.8 * tanp), phi0: c * Math.PI + 1 + o * 0.8, pitchDeg: 12, extent: 0.8, join: 0 })),
  );
  const sk = buildSkeleton({ pieces, bar: { halfLength: 4, angle: 0.6 } }, { lesser: 2, spurs: 2 });
  // Every region on its crest (no bias, no scatter), no complexes or points: the lane's line is then the only offset.
  const base = { total: 600, gap: 0.3, bunch: 2, bunchLen: 0.1, inner: 0, across: 0, complexes: 0, barEnds: 0, sparkle: 0, spurCrest: 1 };
  // A straight lane: 100 pc inside the ridge, no meander, one strand, none on the spurs.
  const lane = { ...laneShapeOf({}), offset: 100, wiggle: 0, spread: 0, strands: 1, spurDepth: 0 };

  it("place as before at onLane 0 and without a lane", () => {
    const a = placeOnSkeleton(sk, base);
    expect(placeOnSkeleton(sk, { ...base, onLane: 0, laneScatter: 40 }, lane)).toEqual(a);
    expect(placeOnSkeleton(sk, { ...base, onLane: 1 }, null)).toEqual(a);
  });

  it("set each region on the lane's line: the lane's offset to the ridge's inner side, the same place along the arm", () => {
    const a = placeOnSkeleton(sk, base);
    const b = placeOnSkeleton(sk, { ...base, onLane: 1, laneScatter: 0 }, lane);
    expect(b.length).toBe(a.length);
    let moved = 0;
    for (let i = 0; i < a.length; i++) {
      const dx = b[i].x - a[i].x;
      const dy = b[i].y - a[i].y;
      const d = Math.hypot(dx, dy);
      if (d === 0) continue;
      moved += 1;
      const R = Math.hypot(a[i].x, a[i].y);
      // Across the arm (no part along its tangent), toward the centre, the lane's offset (smaller inside 3 kpc).
      expect(Math.abs(dx * a[i].tx + dy * a[i].ty)).toBeLessThan(1e-9);
      expect(dx * a[i].x + dy * a[i].y).toBeLessThan(0);
      expect(d).toBeLessThanOrEqual(0.1 + 1e-9);
      if (R > 4) expect(d).toBeCloseTo(0.1, 6);
    }
    expect(moved).toBeGreaterThan(0.5 * a.length);
  });

  it("follow the lane's meander: the offset is the lanes' own laneLateral along the arm", () => {
    const line = laneLineOf(sk, { ...lane, wiggle: 150 });
    const offsets = [5.2, 5.6, 6.1, 6.7, 7.4].map((R) => line(0, R, 0)!);
    expect(Math.max(...offsets) - Math.min(...offsets)).toBeGreaterThan(0.02);
    for (const o of offsets) expect(Math.abs(o - 0.1)).toBeLessThan(0.15 * 1.35 + 1e-9);
    // A spur whose lane is not drawn has no line.
    const spur = sk.arms.findIndex((arm) => arm.kind === "spur");
    if (spur >= 0) expect(line(spur, sk.arms[spur].r0 * 1.05, 0)).toBeNull();
  });

  it("gather on the lane's knots: fewer regions where the lane is a thread", () => {
    const many = { ...base, total: 3000, gap: 0.05, bunch: 1 };
    const knot = laneLineOf(sk, lane, true);
    const arms = sk.arms.map((_, k) => k).filter((k) => sk.arms[k].kind !== "spur");
    // The swell at each region's place, read on the nearest arm's line (the regions lie on their crests here).
    const mean = (rs: { x: number; y: number; kind: number }[]) => {
      let sum = 0;
      let n = 0;
      for (const r of rs) {
        if (r.kind !== 0) continue;
        const R = Math.hypot(r.x, r.y);
        const phi = Math.atan2(r.y, r.x);
        let best = -1;
        let bestD = Infinity;
        for (const k of arms) {
          const h = armAt(sk.arms[k], R);
          if (!h) continue;
          const d = Math.abs(Math.atan2(Math.sin(h.phi - phi), Math.cos(h.phi - phi)));
          if (d < bestD) { bestD = d; best = k; }
        }
        if (best < 0 || bestD > 0.02) continue;
        sum += knot(best, R, 0) ?? 0;
        n += 1;
      }
      return { mean: sum / Math.max(1, n), n };
    };
    const a = mean(placeOnSkeleton(sk, many, lane));
    expect(placeOnSkeleton(sk, { ...many, laneKnots: 0 }, lane)).toEqual(placeOnSkeleton(sk, many));
    const b = mean(placeOnSkeleton(sk, { ...many, laneKnots: 1 }, lane));
    expect(a.n).toBeGreaterThan(200);
    expect(b.n).toBeGreaterThan(100);
    expect(b.mean).toBeGreaterThan(a.mean + 0.1);
  });

  it("are controls off by default on both templates until a template's frames say otherwise", () => {
    expect(illDefaults("ngc_4414")["knots.onLane"]).toBe(0);
    expect(illDefaults("ngc_4414")["knots.sharp"]).toBe(0);
    expect(knots.controls.map((c) => c.key)).toEqual(expect.arrayContaining(["onLane", "laneScatter", "laneKnots", "sharp", "sharpGain"]));
  });
});
