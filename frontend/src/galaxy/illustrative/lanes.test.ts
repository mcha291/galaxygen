// The dust lanes (S107, BUILD_VIII row 107): the arm pieces' geometry against model/galaxy/layer/arm_pieces.py's
// convention, the map's determinism, where a lane sits beside its ridge, the bar's angle and sides, and the feature's
// registration. Illustrative: nothing here is a number of the model's but the locus convention.

import { describe, expect, it } from "vitest";

import { fieldFragment } from "../FieldVolume";
import { ILL_MAP, type IllFrame } from "./feature";
import { features, illArrays, illContextFor, illDefaults, illEffective, illGlsl, illMapPlanes, illStale, illUniformValues, illustrativeFragment, paramsOf } from "./index";
import { currentSkeleton, skeletonKey } from "./armsSkeleton";
import { lanes, shapeOf, smudge2Uniform, smudgeUniform } from "./lanes";
import { LANE_ARRAYS, LANE_MAP, SHAPE_KEYS, type LaneGeometry, type LaneShape, type Piece, barAngle, barRidges, buildLaneMap, chainRidge, geometryOf, laneLateral, pieceLength, piecePoint, shapeAt } from "./lanesMap";

const DEG = Math.PI / 180;
const piece = (over: Partial<Piece>): Piece => ({ chain: 0, order: 0, r0: 4, phi0: 1, pitchDeg: 15, extent: 1.2, join: 0, ...over });

/** One plain strand and nothing else: no wander, no breaks, no branches, no bar. */
const PLAIN: LaneShape = {
  ...shapeOf(paramsOf(lanes, illDefaults(null))),
  offset: 150, width: 100, strands: 1, spread: 0, wiggle: 0, gaps: 0, clump: 0, envelope: 0, followGas: 0, taper: 0, innerRadius: 0, outerRadius: 30,
  featherSpacing: 0, fray: 0, barDepth: 0,
};
const geometry = (pieces: Piece[]): LaneGeometry => ({ rHi: 30, pieces, gas: null, bar: null });

describe("an arm piece's locus (arm_pieces.py Piece.reach / advance / ends, the model's turn +1)", () => {
  it("is ln R = ln r0 + t extent |tan pitch|, phi = phi0 + t extent: one piece worked by hand", () => {
    // r0 = 4 kpc, phi0 = 1 rad, pitch 15 degrees, extent 1.2 rad. tan 15 = 0.2679492.
    // Half way: ln(R / 4) = 0.6 x 0.2679492 = 0.1607695, R = 4 x 1.1744142 = 4.697657; phi = 1 + 0.6 = 1.6.
    const mid = piecePoint(piece({}), 0.5);
    expect(mid.r).toBeCloseTo(4.697657, 5);
    expect(mid.phi).toBeCloseTo(1.6, 12);
    // The outer end: ln(R / 4) = 1.2 x 0.2679492 = 0.3215390, R = 4 x 1.3792488 = 5.516995; phi = 2.2.
    const end = piecePoint(piece({}), 1);
    expect(end.r).toBeCloseTo(5.516995, 5);
    expect(end.phi).toBeCloseTo(2.2, 12);
    expect(piecePoint(piece({}), 0)).toEqual({ r: 4, phi: 1 });
    // Its length along the locus: (R1 - r0) / sin 15 = 1.516995 / 0.2588190 = 5.86122 kpc.
    expect(pieceLength(piece({}))).toBeCloseTo(5.86122, 4);
  });

  it("gains azimuth outward for a positive pitch (trailing: the disc turns the other way) and loses it for a negative one, the radius growing either way", () => {
    // Pitch -10 degrees: tan 10 = 0.1763270, ln(R / 4) = 1.2 x 0.1763270 = 0.2115924, R = 4 x 1.2356441 = 4.942576; phi = 1 - 1.2.
    const back = piecePoint(piece({ pitchDeg: -10 }), 1);
    expect(back.r).toBeCloseTo(4.942576, 5);
    expect(back.phi).toBeCloseTo(-0.2, 12);
    // A pitch of exactly nothing is an arc at its radius, its azimuth growing (advance takes tan >= 0 as positive).
    const arc = piecePoint(piece({ pitchDeg: 0 }), 1);
    expect(arc.r).toBe(4);
    expect(arc.phi).toBeCloseTo(2.2, 12);
    expect(pieceLength(piece({ pitchDeg: 0 }))).toBeCloseTo(4.8, 12);
  });

  it("joins a chain's pieces end to end, a measured piece of negative pitch taken from its high-azimuth end", () => {
    // The Milky Way template's chain 0: a trailing piece, then a measured piece of pitch -1 entered by its inner end,
    // which lies at the HIGH azimuth - its outer end is where the first piece ends.
    const first = piece({ r0: 3.57, phi0: 359 * DEG, pitchDeg: 19.5, extent: 36 * DEG });
    const end = piecePoint(first, 1);
    const second = piece({ order: 1, r0: end.r / Math.exp(13 * DEG * Math.tan(1 * DEG)), phi0: 48 * DEG, pitchDeg: -1, extent: 13 * DEG });
    const ridge = chainRidge([first, second], 0.02);
    let longest = 0;
    for (let i = 1; i < ridge.n; i += 1) longest = Math.max(longest, Math.hypot(ridge.x[i] - ridge.x[i - 1], ridge.y[i] - ridge.y[i - 1]));
    expect(longest).toBeLessThan(0.03); // no jump where the two meet
    const last = ridge.n - 1;
    expect(Math.hypot(ridge.x[last], ridge.y[last])).toBeCloseTo(second.r0, 9);
    expect(Math.atan2(ridge.y[last], ridge.x[last])).toBeCloseTo(48 * DEG, 9);
    expect(ridge.length).toBeCloseTo(pieceLength(first) + pieceLength(second), 2);
    // The normal points to the centre's side everywhere.
    for (let i = 0; i < ridge.n; i += 1) expect(ridge.nx[i] * ridge.x[i] + ridge.ny[i] * ridge.y[i]).toBeLessThan(0);
  });
});

describe("the lanes' map", () => {
  const one = piece({ r0: 6, phi0: 0, pitchDeg: 12, extent: 1.5 });

  it("is the same bytes for the same inputs, and another drawing for another seed", () => {
    const shape = { ...shapeOf(paramsOf(lanes, illDefaults("milky_way"))), barDepth: 0 };
    const a = buildLaneMap(geometry([one]), shape, 500, 900);
    const b = buildLaneMap(geometry([one]), { ...shape }, 500, 900);
    expect(a.drawn).toBe(true);
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(true);
    const c = buildLaneMap(geometry([one]), { ...shape, seed: shape.seed + 1 }, 500, 900);
    expect(Buffer.from(a.data).equals(Buffer.from(c.data))).toBe(false);
  });

  /** Along the radial cut at azimuth phi: the radius of the deepest texel and its shape. */
  const deepest = (map: ReturnType<typeof buildLaneMap>, phi: number) => {
    const j = Math.floor((phi / (2 * Math.PI)) * map.sectors);
    let best = 0;
    for (let i = 1; i < map.rings; i += 1) if (shapeAt(map, i, j) > shapeAt(map, best, j)) best = i;
    return { r: ((best + 0.5) * 30) / map.rings, shape: shapeAt(map, best, j), phi: ((j + 0.5) * 2 * Math.PI) / map.sectors };
  };

  it("puts a lane to the inner side of its ridge by the offset", () => {
    const cos = Math.cos(12 * DEG);
    for (const offset of [0, 150, 400]) {
      const map = buildLaneMap(geometry([one]), { ...PLAIN, offset });
      const cut = deepest(map, 0.75);
      // The ridge crosses this azimuth at r0 exp(phi tan pitch); a lane `offset` to its inner side, measured across
      // the lane, crosses the same radial line offset / cos(pitch) nearer the centre. One ring is 15 pc.
      const ridge = 6 * Math.exp(cut.phi * Math.tan(12 * DEG));
      expect(Math.abs(cut.r - (ridge - offset / 1000 / cos))).toBeLessThan(0.016);
      expect(cut.shape).toBeGreaterThan(0.9); // one full strand's centre holds a shape of 1
      expect(cut.shape).toBeLessThan(1.1);
    }
    // And to the outer side for an offset below nothing.
    const out = deepest(buildLaneMap(geometry([one]), { ...PLAIN, offset: -200 }), 0.75);
    expect(out.r).toBeGreaterThan(6 * Math.exp(out.phi * Math.tan(12 * DEG)) + 0.15);
  });

  it("draws a strand of the stated width, and nothing where there is no arm piece and no bar", () => {
    const map = buildLaneMap(geometry([one]), PLAIN);
    const j = Math.floor((0.75 / (2 * Math.PI)) * map.sectors);
    let above = 0;
    for (let i = 0; i < map.rings; i += 1) if (shapeAt(map, i, j) >= 0.5) above += 1;
    // 100 pc across the lane is 100 / cos(12 degrees) = 102 pc along the radial cut: seven rings of 15 pc, give or take one.
    expect(Math.abs(above * 15 - 102)).toBeLessThanOrEqual(15);
    expect(buildLaneMap(geometry([]), PLAIN, 200, 360).drawn).toBe(false);
  });
});

describe("the bar's lanes", () => {
  it("reads the bar's angle off the m = 2 phase of a pattern field", () => {
    const rings = 40;
    const sectors = 72;
    const field = new Float64Array(rings * sectors);
    for (let i = 0; i < rings; i += 1) for (let j = 0; j < sectors; j += 1) field[i * sectors + j] = 1 + 0.5 * Math.cos(2 * (((j + 0.5) * 2 * Math.PI) / sectors - 0.4));
    expect(barAngle(field, rings, sectors, 30, 5)).toBeCloseTo(0.4, 9);
    expect(barAngle(field, rings, sectors, 30, NaN)).toBeNaN();
    expect(barAngle(new Float64Array(rings * sectors).fill(1), rings, sectors, 30, 5)).toBeNaN();
  });

  it("lie on each half's leading side: the low-azimuth side of the half along the bar's angle, mirrored through the centre", () => {
    const [first, second] = barRidges({ halfLength: 5, axisRatio: 0.4, angle: 0 }, { ...PLAIN, barDepth: 1, barOffset: 0.4, barCurve: 2.5, barReach: 1 }, 0.02);
    // The disc turns toward decreasing azimuth (the arms trail), so the half along +x leads on its -y side.
    let checked = 0;
    for (let i = 0; i < first.n; i += 1) {
      if (first.x[i] > 1 && first.x[i] < 4.5) {
        expect(first.y[i]).toBeLessThan(0);
        expect(first.y[i]).toBeGreaterThan(-0.4 * 5 * 0.4 - 1e-9); // within the offset: 0.4 of the half-width (2 kpc)
        checked += 1;
      }
      expect(second.x[i]).toBeCloseTo(-first.x[i], 12);
      expect(second.y[i]).toBeCloseTo(-first.y[i], 12);
    }
    expect(checked).toBeGreaterThan(50);
    expect(Math.hypot(first.x[0], first.y[0])).toBeCloseTo(5, 9); // it begins at the bar's end
  });

  it("has no bar where the frame's bar scalars are null (a galaxy without one)", () => {
    const frame = { header: { scalars: { bar_half_length: null, bar_axis_ratio: null } }, arrays: {} } as unknown as IllFrame;
    const g = geometryOf(frame);
    expect(g.bar).toBeNull();
    expect(g.pieces).toEqual([]);
    expect(geometryOf(null).pieces).toEqual([]);
  });
});

describe("the lanes feature", () => {
  it("registers with every default inside its range, and names its arrays", () => {
    const feature = features().find((f) => f.id === "lanes");
    expect(feature).toBe(lanes);
    expect(lanes.controls.length).toBeGreaterThan(10);
    for (const c of lanes.controls) {
      for (const v of [c.default, ...Object.values(c.perTemplate ?? {})]) {
        expect(v, c.key).toBeGreaterThanOrEqual(c.min);
        expect(v, c.key).toBeLessThanOrEqual(c.max);
      }
      expect(c.about, c.key).toMatch(/Illustrative|appearance/);
    }
    expect(new Set(lanes.controls.map((c) => c.key)).size).toBe(lanes.controls.length);
    for (const name of LANE_ARRAYS) expect(illArrays()).toContain(name);
    expect(lanes.hooks).toEqual({ dustAv: "illLanesAv", veil: "illLanesVeil", glow: "illLanesGlow" });
  });

  it("takes part in the march through the dust hook and the veil, and reads a one-texel map until the arrays arrive", () => {
    expect(illGlsl()).toContain("float illLanesAv(vec2 rp)");
    expect(illGlsl()).toMatch(/vec3 illVeil\(vec2 rp\) \{ return .*illLanesVeil\(rp\)/);
    expect(illustrativeFragment(fieldFragment())).toContain("gl_FragColor = vec4(light * illVeil(screenRP) * gain, 1.0);");
    expect(fieldFragment()).not.toContain("illVeil"); // the physical look's fragment is untouched
    const values = lanes.uniforms!(paramsOf(lanes, illDefaults("milky_way")), { template: "milky_way", frame: null });
    // S105 fix: the map is the shared map's R channel (index.ts), null (zero) until the arrays arrive
    expect(lanes.map!.channels).toEqual([0]);
    expect(lanes.map!.build(paramsOf(lanes, illDefaults("milky_way")), { template: "milky_way", frame: null })).toEqual([null]);
    expect(lanes.glsl).not.toMatch(/sampler/);
    expect([ILL_MAP.width, ILL_MAP.height]).toEqual([LANE_MAP.rings, LANE_MAP.sectors]);
    expect(values.illLanesDepth).toBe(illDefaults("milky_way")["lanes.depth"]);
    expect(LANE_MAP.rings * LANE_MAP.sectors).toBeLessThanOrEqual(8 * 1024 * 1024); // a byte a texel: under 8 MiB
  });
});

describe("the lanes read the arms' live skeleton (S106, B4: IllContext.paramsOf)", () => {
  // Two chains of arm pieces, no bar: enough for the skeleton's arms.
  const col = (v: number[]) => Float64Array.from(v);
  const frame: IllFrame = {
    header: { scalars: {} },
    arrays: {
      arm_piece_chain: col([0, 1]),
      arm_piece_order: col([0, 0]),
      arm_piece_start_radius: col([4, 4]),
      arm_piece_start_azimuth: col([0, Math.PI]),
      arm_piece_pitch: col([13, 13]),
      arm_piece_extent: col([4, 4]),
      arm_piece_join: col([0, 0]),
    },
  };
  const ctx = { template: "milky_way", frame };
  const base = illDefaults("milky_way");

  it("rebuilds the lanes' plane when an arms.skel* slider moves, and binds every feature's params into the context", () => {
    expect(base["lanes.skeleton"]).toBe(1);
    const bound = illContextFor(ctx, base);
    expect(bound.paramsOf!("arms").skelpitch).toBe(base["arms.skelpitch"]);
    expect(bound.paramsOf!("nothing")).toEqual({});
    const a = illMapPlanes(base, ctx)[0];
    expect(a).not.toBeNull();
    expect(illMapPlanes(base, ctx)[0]).toBe(a);
    const moved: Record<string, number> = { ...base, "arms.skelpitch": base["arms.skelpitch"] * 1.3 };
    const b = illMapPlanes(moved, ctx)[0];
    expect(b).not.toBe(a);
    expect(Buffer.from(a!).equals(Buffer.from(b!))).toBe(false);
    // currentSkeleton: the arms' skeleton at the context's live values.
    const s0 = currentSkeleton(illContextFor(ctx, base));
    const s1 = currentSkeleton(illContextFor(ctx, moved));
    expect(s0).not.toBeNull();
    expect(s1).not.toBe(s0);
    expect(skeletonKey(illContextFor(ctx, moved))).not.toBe(skeletonKey(illContextFor(ctx, base)));
  }, 30000);

  it("holds a cross-read change until the sliders settle, also with the arms' own skeleton switch off", () => {
    const off: Record<string, number> = { ...base, "arms.skeleton": 0 };
    illUniformValues(off, ctx);
    const live = { ...off, "arms.skelpitch": off["arms.skelpitch"] * 0.8 };
    const e = illEffective(live, off, ctx);
    expect(e.held).toContain("arms");
    expect(e.ill["arms.skelpitch"]).toBe(off["arms.skelpitch"]);
    expect(illStale(e.ill, ctx)).toBe(false);
  }, 30000);
});

describe("the lanes' splits and the majors' feathers (S107, MW2)", () => {
  const one = piece({ r0: 5, extent: 2.5 });
  it("leave the map as it was at their defaults", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, splitSpacing: 0, splitLength: 0.8, splitSeparation: 120, majorFeather: 1 }, 300, 600);
    expect(b.data).toEqual(a.data);
  });

  it("part a thread from the strand for a stretch: more of the map dark, and the shape the same far from any split", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, splitSpacing: 1, splitLength: 0.8, splitSeparation: 200 }, 300, 600);
    const count = (m: ReturnType<typeof buildLaneMap>) => m.data.reduce((n, v) => n + (v > 40 ? 1 : 0), 0);
    expect(count(b)).toBeGreaterThan(1.15 * count(a));
  });
});

describe("the lanes' weave (S117, B)", () => {
  const one = piece({ r0: 5, extent: 2.5 });
  const WEAVE = { weave: 0.8, weaveSpacing: 0.1, weaveLength: 0.4, weaveSpread: 300, weaveInner: 0.7, weaveCover: 0.6, weaveKnot: 1, weaveBranch: 0.3 };
  const count = (m: ReturnType<typeof buildLaneMap>) => m.data.reduce((n, v) => n + (v > 40 ? 1 : 0), 0);
  it("leaves the map as it was at weave 0", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, ...WEAVE, weave: 0 }, 300, 600);
    expect(b.data).toEqual(a.data);
  });

  it("lays filaments beside the strand: more of the map inked, the same bytes twice, another drawing for another seed", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, ...WEAVE }, 300, 600);
    expect(count(b)).toBeGreaterThan(1.3 * count(a));
    expect(buildLaneMap(geometry([one]), { ...PLAIN, ...WEAVE }, 300, 600).data).toEqual(b.data);
    expect(Buffer.from(buildLaneMap(geometry([one]), { ...PLAIN, ...WEAVE, seed: PLAIN.seed + 1 }, 300, 600).data).equals(Buffer.from(b.data))).toBe(false);
  });

  it("covers less of the lane at a lower cover", () => {
    const lo = buildLaneMap(geometry([one]), { ...PLAIN, ...WEAVE, weaveCover: 0.1 }, 300, 600);
    const hi = buildLaneMap(geometry([one]), { ...PLAIN, ...WEAVE, weaveCover: 0.9 }, 300, 600);
    expect(count(hi)).toBeGreaterThan(count(lo));
  });
});

describe("the lanes' knots and threads (S112, B)", () => {
  const one = piece({ r0: 5, extent: 2.5 });
  it("leave the map as it was at their defaults", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, knot: 0, knotLength: 0.25, lightPow: 1, lanePatch: 0 }, 300, 600);
    expect(b.data).toEqual(a.data);
  });

  it("swell a strand into knots and thin it to threads: the deepest texels deeper, more of the lane faint", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, knot: 1.5, knotLength: 0.25 }, 300, 600);
    const max = (m: ReturnType<typeof buildLaneMap>) => m.data.reduce((n, v) => Math.max(n, v), 0);
    expect(max(b)).toBeGreaterThan(max(a));
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(false);
  });
});

describe("the lanes kept to their arm's band (S113, B)", () => {
  const one = piece({ r0: 5, extent: 2.5 });
  it("leave the map as it was without a mask and at their defaults", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const b = buildLaneMap(geometry([one]), { ...PLAIN, holdFloor: 0, bandReach: 0, barDrawn: 0 }, 300, 600);
    expect(b.data).toEqual(a.data);
    const c = buildLaneMap({ ...geometry([one]), bandMask: () => 1 }, PLAIN, 300, 600);
    expect(c.data).toEqual(a.data);
  }, 30_000);

  it("cut the arms' lanes where the mask is 0, and only there", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    const none = buildLaneMap({ ...geometry([one]), bandMask: () => 0 }, PLAIN, 300, 600);
    expect(none.drawn).toBe(false);
    // Half the turn kept: the lane on the kept half as before, none on the other.
    const half = buildLaneMap({ ...geometry([one]), bandMask: (_r, phi) => (phi < Math.PI ? 1 : 0) }, PLAIN, 300, 600);
    for (let j = 0; j < 600; j += 7) {
      for (let i = 0; i < 300; i += 3) {
        const o = j * 300 + i;
        expect(half.data[o]).toBe((j + 0.5) * ((2 * Math.PI) / 600) < Math.PI ? a.data[o] : 0);
      }
    }
  }, 30_000);
});

describe("the lanes following the arm's drawn light (S114, B)", () => {
  it("are uniforms: off on NGC 4414 and on by default on the Milky Way, the bar exempt only with a frame", () => {
    const on = (t: string) => Object.fromEntries(lanes.controls.map((c) => [c.key, c.perTemplate?.[t] ?? c.default]));
    const ngc = lanes.uniforms!(on("ngc_4414"), { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(ngc.illLanesFollow[0]).toBe(0);
    expect(ngc.illLanesFollowBar[0]).toBe(0);
    const mw = lanes.uniforms!(on("milky_way"), { template: "milky_way", frame: null }) as Record<string, number[]>;
    expect(mw.illLanesFollow[0]).toBe(1); // S118 (A): no lane past its ribbon's light (S115 0.85: a faint thread kept through the gaps)
    expect(mw.illLanesFollow[2]).toBeGreaterThan(mw.illLanesFollow[1]);
    expect(mw.illLanesFollowBar[0]).toBe(0);
  });

  it("read the arms' band in the GLSL, before the mottle", () => {
    const g = lanes.glsl ?? "";
    expect(g).toContain("uniform vec3 illLanesFollow;");
    expect(g.indexOf("illLanesFollow.x > 0.0")).toBeLessThan(g.indexOf("if (illLanesMottle > 0.0)"));
  });
});

describe("the bar lanes' breaks (S114, B)", () => {
  const bar = { halfLength: 4, axisRatio: 0.4, angle: 0.5 };
  it("leave the map as it was at 0 and break the bar lanes above it", () => {
    const g = { ...geometry([]), bar };
    const a = buildLaneMap(g, { ...PLAIN, barDepth: 1 }, 300, 600);
    expect(buildLaneMap(g, { ...PLAIN, barDepth: 1, barBreaks: 0 }, 300, 600).data).toEqual(a.data);
    const b = buildLaneMap(g, { ...PLAIN, barDepth: 1, barBreaks: 0.4 }, 300, 600);
    let inkA = 0;
    let inkB = 0;
    for (let i = 0; i < a.data.length; i++) { inkA += a.data[i]; inkB += b.data[i]; }
    expect(inkB).toBeLessThan(0.9 * inkA);
    expect(inkB).toBeGreaterThan(0.2 * inkA);
  }, 30_000);
});

describe("the ink's floor and paint (S115, B)", () => {
  const on = (t: string) => Object.fromEntries(lanes.controls.map((c) => [c.key, c.perTemplate?.[t] ?? c.default]));

  it("are on by default on the Milky Way: a brown wash with a body colour", () => {
    const mw = lanes.uniforms!(on("milky_way"), { template: "milky_way", frame: null }) as Record<string, number[]>;
    // S115 (the lead's pick on the early reader's finding - an even reddish rope): floor 0.45 -> 0.3, paint 0.2 -> 0.1.
    expect(mw.illLanesPaint).toEqual([0.3, 1, 0.1, 4]);
  });

  it("are uniforms, off on NGC 4414: no floor, no paint", () => {
    const ngc = lanes.uniforms!(on("ngc_4414"), { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(ngc.illLanesPaint[0]).toBe(0);
    expect(ngc.illLanesPaint[2]).toBe(0);
    const u = lanes.uniforms!({ ...on("ngc_4414"), floor: 0.4, floorWarm: 0.5, paint: 0.3, paintScale: 5 }, { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(u.illLanesPaint).toEqual([0.4, 0.5, 0.3, 5]);
  });

  it("add the paint through the glow hook, under the veil, and read the shape once per point", () => {
    const g = lanes.glsl ?? "";
    expect(lanes.hooks?.glow).toBe("illLanesGlow");
    expect(g).toContain("uniform vec4 illLanesPaint;");
    // Off at 0: the veil's own law alone, no added light.
    expect(g).toContain("if (illLanesPaint.z <= 0.0) return vec3(0.0);");
    expect(g).toContain("if (illLanesPaint.x > 0.0) {");
    // The shape's memo: the raw shape defined before it, the hooks reading the memo.
    expect(g.indexOf("float illLanesShapeRaw(vec2 rp)")).toBeLessThan(g.indexOf("float illLanesShape(vec2 rp)"));
    expect(illGlsl()).toMatch(/vec3 illGlow\(vec2 rp\) \{ return .*illLanesGlow\(rp\)/);
  });

  it("laneLateral is the strand's line drawChain draws: the offset alone without meander or braid", () => {
    const s = { ...PLAIN, offset: 120, wiggle: 0, spread: 0, strands: 1 };
    for (const at of [0, 0.7, 3.3, 12]) expect(laneLateral(s, 2000, 0, at)).toBeCloseTo(0.12, 12);
    const w = { ...s, wiggle: 100 };
    const vals = [0, 0.4, 0.9, 1.7, 2.6, 3.8].map((at) => laneLateral(w, 2000, 0, at));
    expect(Math.max(...vals) - Math.min(...vals)).toBeGreaterThan(0.02);
    for (const v of vals) expect(Math.abs(v - 0.12)).toBeLessThanOrEqual(0.1 * 1.35 + 1e-12);
  });
});

describe("the lanes' tatter (S118, A)", () => {
  const on = (t: string) => Object.fromEntries(lanes.controls.map((c) => [c.key, c.perTemplate?.[t] ?? c.default]));
  it("is a uniform: on by default on the Milky Way, off on NGC 4414, and no key of the map's", () => {
    const mw = lanes.uniforms!(on("milky_way"), { template: "milky_way", frame: null }) as Record<string, number[]>;
    expect(mw.illLanesTatter[0]).toBeGreaterThan(0);
    expect(mw.illLanesTatter[0]).toBe(illDefaults("milky_way")["lanes.tatter"]);
    expect(mw.illLanesTatter[1]).toBeCloseTo(illDefaults("milky_way")["lanes.tatterGrain"] / 1000, 12);
    expect(mw.illLanesTatter2[0]).toBe(1);
    const ngc = lanes.uniforms!(on("ngc_4414"), { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(ngc.illLanesTatter[0]).toBe(0);
    for (const k of ["tatter", "tatterGrain", "tatterBite", "tatterSwell", "tatterStretch", "tatterSoft"]) expect((SHAPE_KEYS as readonly string[]).includes(k)).toBe(false);
  });

  it("breaks the stroke in the GLSL after the mottle and before the edge, and only when on", () => {
    const g = lanes.glsl ?? "";
    expect(g).toContain("uniform vec4 illLanesTatter;");
    expect(g).toContain("if (illLanesTatter.x > 0.0) {");
    expect(g.indexOf("if (illLanesMottle > 0.0)")).toBeLessThan(g.indexOf("if (illLanesTatter.x > 0.0)"));
    expect(g.indexOf("if (illLanesTatter.x > 0.0)")).toBeLessThan(g.indexOf("float inked ="));
  });
});

describe("the lanes' smudge (S119, A)", () => {
  const on = (t: string) => Object.fromEntries(lanes.controls.map((c) => [c.key, c.perTemplate?.[t] ?? c.default]));
  it("is a uniform, no key of the map's; NGC 4414 keeps the veil and S118's tatter contrast", () => {
    for (const k of ["smudge", "smudgeWarm", "smudgeSpread", "tatterContrast"]) expect((SHAPE_KEYS as readonly string[]).includes(k)).toBe(false);
    const ngc = smudgeUniform(on("ngc_4414"));
    expect(ngc[0]).toBe(0);
    expect(ngc[3]).toBe(3);
    const mw = lanes.uniforms!(on("milky_way"), { template: "milky_way", frame: null }) as Record<string, number[]>;
    expect(mw.illLanesSmudge).toEqual(smudgeUniform(on("milky_way")));
    expect(mw.illLanesSmudge[0]).toBe(illDefaults("milky_way")["lanes.smudge"]);
  });

  it("clamps its values and reads the warmth from grey to brown", () => {
    expect(smudgeUniform({ smudge: 2, smudgeWarm: -1, smudgeSpread: 0, tatterContrast: 0.1 })).toEqual([1, 0, 0.2, 0.5]);
    expect(smudgeUniform({ smudge: 0.5, smudgeWarm: 1, smudgeSpread: 3, tatterContrast: 1.2 })).toEqual([0.5, 1, 3, 1.2]);
  });

  it("replaces the veil's law in the GLSL only when on, and stretches the tatter's noise by its contrast", () => {
    const g = lanes.glsl ?? "";
    expect(g).toContain("uniform vec4 illLanesSmudge;");
    expect(g).toContain("if (illLanesSmudge.x > 0.0) {");
    expect(g).toContain("float u = clamp(0.5 + illLanesSmudge.w * (n - 0.5), 0.0, 1.0);");
    expect(g.indexOf("vec3 illLanesVeil(vec2 rp) {")).toBeLessThan(g.indexOf("if (illLanesSmudge.x > 0.0) {"));
    expect(g.indexOf("if (illLanesSmudge.x > 0.0) {")).toBeLessThan(g.indexOf("vec3 law ="));
  });
});

describe("the smudge's filter law and width taps (S120, B)", () => {
  const on = (t: string) => Object.fromEntries(lanes.controls.map((c) => [c.key, c.perTemplate?.[t] ?? c.default]));
  it("are uniforms, no keys of the map's; NGC 4414 keeps both off", () => {
    for (const k of ["smudgeLaw", "smudgeWidth", "smudgeGreen", "smudgeBlue"]) expect((SHAPE_KEYS as readonly string[]).includes(k)).toBe(false);
    expect(smudge2Uniform(on("ngc_4414"))).toEqual([0, 0, 0.4, 0.15]);
    const mw = lanes.uniforms!(on("milky_way"), { template: "milky_way", frame: null }) as Record<string, number[]>;
    expect(mw.illLanesSmudge2).toEqual(smudge2Uniform(on("milky_way")));
  });

  it("clamps the law to 0-1 and reads the width in kpc", () => {
    expect(smudge2Uniform({ smudgeLaw: 3, smudgeWidth: -5, smudgeGreen: 0, smudgeBlue: 2 })).toEqual([1, 0, 0.02, 1]);
    expect(smudge2Uniform({ smudgeLaw: 0.5, smudgeWidth: 60, smudgeGreen: 0.5, smudgeBlue: 0.1 })).toEqual([0.5, 0.06, 0.5, 0.1]);
  });

  it("filters only inside the smudge, and widens only the veil's read (the dust's layer and the paint keep the stroke)", () => {
    const g = lanes.glsl ?? "";
    expect(g).toContain("uniform vec4 illLanesSmudge2;");
    const veil = g.slice(g.indexOf("vec3 illLanesVeil(vec2 rp) {"), g.indexOf("vec3 illLanesGlow(vec2 rp) {"));
    expect(veil).toContain("if (illLanesSmudge2.y > 0.0) {");
    expect(veil).toContain("sh = illLanesShapeOf(rp, s);");
    expect(veil).toContain("pow(max(mix(vec3(0.45), vec3(1.0, illLanesSmudge2.z, illLanesSmudge2.w), illLanesSmudge.y), vec3(0.01)), vec3(a))");
    expect(g.slice(g.indexOf("float illLanesAv(vec2 rp) {"), g.indexOf("vec3 illLanesVeil(vec2 rp) {"))).not.toContain("illLanesSmudge2");
  });
});

describe("the smudge's scatter (S120, B)", () => {
  const on = (t: string) => Object.fromEntries(lanes.controls.map((c) => [c.key, c.perTemplate?.[t] ?? c.default]));
  it("is a uniform pair in kpc, no key of the map's, off on NGC 4414, moving only the veil's read point", () => {
    for (const k of ["smudgeScatter", "smudgeScatterGrain"]) expect((SHAPE_KEYS as readonly string[]).includes(k)).toBe(false);
    const ngc = lanes.uniforms!(on("ngc_4414"), { template: "ngc_4414", frame: null }) as Record<string, number[]>;
    expect(ngc.illLanesSmudge3[0]).toBe(0);
    const moved = lanes.uniforms!({ ...on("milky_way"), smudgeScatter: 60, smudgeScatterGrain: 5 }, { template: "milky_way", frame: null }) as Record<string, number[]>;
    expect(moved.illLanesSmudge3[0]).toBeCloseTo(0.06, 9);
    expect(moved.illLanesSmudge3[1]).toBeCloseTo(0.01, 9);
    const g = lanes.glsl ?? "";
    const veil = g.slice(g.indexOf("vec3 illLanesVeil(vec2 rp) {"), g.indexOf("vec3 illLanesGlow(vec2 rp) {"));
    expect(veil).toContain("if (illLanesSmudge3.x > 0.0) {");
    expect(g.slice(g.indexOf("float illLanesAv(vec2 rp) {"), g.indexOf("vec3 illLanesVeil(vec2 rp) {"))).not.toContain("illLanesSmudge3");
  });
});

describe("the band mask on its coarse lattice (S118, A)", () => {
  const one = piece({ r0: 5, extent: 2.5 });
  it("keeps the lane where the mask is 1 and cuts it where 0, smoothly between, reading the mask far fewer times than texels", () => {
    const a = buildLaneMap(geometry([one]), PLAIN, 300, 600);
    let reads = 0;
    const ramp = buildLaneMap({ ...geometry([one]), bandMask: (r) => { reads += 1; return Math.min(1, Math.max(0, (r - 5.5) / 1)); } }, PLAIN, 300, 600);
    let inked = 0;
    for (let o = 0; o < a.data.length; o++) if (a.data[o] > 0) inked += 1;
    expect(reads).toBeLessThan(inked / 4);
    const dR = 30 / 300;
    for (let j = 0; j < 600; j += 5) {
      for (let i = 0; i < 300; i += 1) {
        const r = (i + 0.5) * dR;
        const o = j * 300 + i;
        if (r < 4.8) expect(ramp.data[o]).toBe(0);
        if (r > 7.2 && r < 29) expect(Math.abs(ramp.data[o] - a.data[o])).toBeLessThanOrEqual(1);
      }
    }
  }, 30_000);
});
