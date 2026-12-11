import { Camera, Mesh, Object3D, Points, Scene } from "three";
import { describe, expect, it } from "vitest";

import { AfterBloomPass, hasAfterBloom, withAfterBloom } from "./afterBloom";
import { ILL_AFTER_BLOOM } from "./feature";
import { type SparkPlace, SHARP_FRAGMENT, SPARK_BLUE, SPARK_WARM, placeSparks, sharpPoints, sharpVertex, sparkFlux } from "./sharpSparks";

const PLACE: SparkPlace = { count: 100, from: 2.5, to: 7, inner: 0.15, slope: 1.2, range: 30, seed: 11, hug: 1, lean: 0 };

describe("the pass after the bloom (S112)", () => {
  it("finds only drawables on its bit", () => {
    const scene = new Scene();
    scene.add(new Points());
    expect(hasAfterBloom(scene)).toBe(false);
    const g = new Object3D();
    g.layers.set(ILL_AFTER_BLOOM);
    scene.add(g);
    expect(hasAfterBloom(scene)).toBe(false); // a group draws nothing
    const p = new Points();
    p.layers.set(ILL_AFTER_BLOOM);
    scene.add(p);
    expect(hasAfterBloom(scene)).toBe(true);
    p.visible = false;
    expect(hasAfterBloom(scene)).toBe(false);
  });

  it("draws nothing with nothing on its bit, and draws its bit alone into the read buffer otherwise", () => {
    const scene = new Scene();
    const camera = new Camera();
    const calls: { mask: number; target: unknown; autoClear: boolean; background: unknown }[] = [];
    const renderer = {
      autoClear: true,
      getContext: () => null,
      target: null as unknown,
      setRenderTarget(t: unknown) {
        this.target = t;
      },
      render(s: Scene, c: Camera) {
        calls.push({ mask: c.layers.mask, target: this.target, autoClear: this.autoClear, background: s.background });
      },
    };
    const pass = new AfterBloomPass(scene, camera);
    expect(pass.needsSwap).toBe(false);
    const read = { name: "read" };
    pass.render(renderer as never, {} as never, read as never);
    expect(calls).toHaveLength(0);
    const m = new Mesh();
    m.layers.set(ILL_AFTER_BLOOM);
    scene.add(m);
    pass.render(renderer as never, {} as never, read as never);
    expect(calls).toEqual([{ mask: 1 << ILL_AFTER_BLOOM, target: read, autoClear: false, background: null }]);
    expect(camera.layers.mask).toBe(1);
    expect(renderer.autoClear).toBe(true);
  });

  it("lets a probe see the bit and puts the camera back", () => {
    const camera = new Camera();
    const seen = withAfterBloom(camera, () => camera.layers.mask);
    expect(seen).toBe(1 | (1 << ILL_AFTER_BLOOM));
    expect(camera.layers.mask).toBe(1);
  });
});

describe("the sharp sparks (S112)", () => {
  it("are placed deterministically in their zone, the seed moving them", () => {
    const a = placeSparks(PLACE, null);
    const b = placeSparks(PLACE, null);
    expect(a.x).toEqual(b.x);
    expect(a.weight.length).toBe(100);
    const r = Array.from(a.x, (x, i) => Math.hypot(x, a.y[i]));
    expect(Math.max(...r)).toBeLessThanOrEqual(7 + 1e-5);
    const outer = r.filter((v) => v >= 2.5 - 1e-5).length;
    expect(outer).toBeGreaterThan(70);
    for (const w of a.weight) expect(w >= 1 && w <= 30).toBe(true);
    const c = placeSparks({ ...PLACE, seed: 12 }, null);
    expect(c.x).not.toEqual(a.x);
  });

  it("hang on the clouds' density", () => {
    // A density that is 1 on the half-plane x > 0 and 0 elsewhere: every outer spark lands there.
    const s = placeSparks({ ...PLACE, inner: 0 }, (x) => (x > 0 ? 1 : 0));
    for (const x of s.x) expect(x).toBeGreaterThan(0);
    const even = placeSparks({ ...PLACE, inner: 0, hug: 0 }, (x) => (x > 0 ? 1 : 0));
    expect(Array.from(even.x).some((x) => x < 0)).toBe(true);
  });

  it("lean bright where the clouds are rich", () => {
    const flat = placeSparks({ ...PLACE, lean: 0 }, () => 1);
    const lean = placeSparks({ ...PLACE, lean: 4 }, () => 1);
    const mean = (w: Float32Array) => w.reduce((t, v) => t + v, 0) / w.length;
    expect(mean(lean.weight)).toBeGreaterThan(mean(flat.weight));
  });

  it("come in groups about their centres", () => {
    const s = placeSparks({ ...PLACE, group: 5, groupSize: 0.05 }, null);
    // The nearest neighbour of a grouped spark is far nearer than of a single one.
    const nearest = (p: { x: Float32Array; y: Float32Array }) => {
      const d: number[] = [];
      for (let i = 0; i < p.x.length; i += 1) {
        let m = Infinity;
        for (let j = 0; j < p.x.length; j += 1) if (j !== i) m = Math.min(m, Math.hypot(p.x[i] - p.x[j], p.y[i] - p.y[j]));
        d.push(m);
      }
      return d.sort((a, b) => a - b)[d.length >> 1];
    };
    expect(nearest(s)).toBeLessThan(0.5 * nearest(placeSparks(PLACE, null)));
  });

  it("form knots (S118): every member off the bands, a steep law inside a group, lone singles faint", () => {
    const knot = { ...PLACE, count: 400, inner: 0, group: 6, groupSize: 0.3, rank: 1.4, groupSpread: 0.6 };
    // A band where |y| < 0.5: no member lands on it, though the groups are wide.
    const keep = (_x: number, y: number) => (Math.abs(y) < 0.5 ? 0 : 1);
    const s = placeSparks(knot, null, keep);
    expect(s.x.length).toBeGreaterThan(300);
    for (const y of s.y) expect(Math.abs(y)).toBeGreaterThanOrEqual(0.5);
    // Without the keep, members do land there (the groups straddle it).
    const free = placeSparks(knot, null);
    expect(Array.from(free.y).some((y) => Math.abs(y) < 0.5)).toBe(true);
    // The steep law: the brightest over the median far above the independent draws'.
    const spread = (w: Float32Array) => {
      const a = Array.from(w).sort((p, q) => p - q);
      return a[Math.floor(0.97 * a.length)] / a[a.length >> 1];
    };
    expect(spread(placeSparks(knot, null).weight)).toBeGreaterThan(spread(placeSparks({ ...knot, rank: 0 }, null).weight));
    // Lone singles: never brighter than twice the faintest.
    const lone = placeSparks({ ...knot, singles: 1 }, () => 1);
    for (const w of lone.weight) expect(w).toBeLessThanOrEqual(2);
  });

  it("carry their light, blue-white with a share warm, times the fall-off", () => {
    const s = { x: new Float32Array([1, 2, 3, 4]), y: new Float32Array(4), weight: new Float32Array([1, 2, 3, 4]) };
    const allBlue = sparkFlux(s, 10, 0, 11, () => 1);
    expect(Array.from(allBlue.slice(0, 3))).toEqual(SPARK_BLUE.map((c) => Math.fround(c * 10)));
    expect(allBlue[3 * 3 + 2]).toBeCloseTo(SPARK_BLUE[2] * 40, 4);
    const allWarm = sparkFlux(s, 10, 1, 11, (r) => (r > 2.5 ? 0.5 : 1));
    expect(allWarm[3 * 3]).toBeCloseTo(SPARK_WARM[0] * 40 * 0.5, 4);
  });

  it("draw with FluxPoints' own dust, on the after-bloom bit, without a sampler of their own", () => {
    const v = sharpVertex();
    expect(v.split("void main()").length - 1).toBe(1);
    expect(v).toContain("void illFluxMainUnused()");
    expect(v).toContain("exp(-dustTo(position))");
    expect(v).toContain("illDustAv(");
    expect(SHARP_FRAGMENT).not.toContain("sampler");
    const p = sharpPoints(new Float32Array(6), new Float32Array(6), { uniforms: {} });
    expect(p.layers.mask).toBe(1 << ILL_AFTER_BLOOM);
  });

  it("take the ink veil's colour by sparkTint (S113): 1 as before, below it the veil's mean", () => {
    const v = sharpVertex();
    expect(v).toContain("uniform float sparkTint;");
    expect(v).toContain("if (sparkTint < 1.0) veil = mix(");
    const p = sharpPoints(new Float32Array(6), new Float32Array(6), { uniforms: {} });
    expect((p.material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms.sparkTint.value).toBe(1);
  });
});

describe("the pass after the bloom's disposal (S113)", () => {
  it("frees its timer and may be disposed twice", () => {
    const pass = new AfterBloomPass(new Scene(), new Camera());
    // No timer before the first render: a dispose then is a no-op, and throws nothing.
    expect(() => pass.dispose()).not.toThrow();
    // A timer as the first render makes it: freed once, then forgotten, so a second dispose frees nothing again.
    let freed = 0;
    const held = pass as unknown as { timer: { dispose(): void } | null };
    held.timer = { dispose: () => { freed += 1; } };
    pass.dispose();
    expect(freed).toBe(1);
    expect(held.timer).toBeNull();
    expect(() => pass.dispose()).not.toThrow();
    expect(freed).toBe(1);
  });
});
