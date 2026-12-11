import { describe, expect, it } from "vitest";

import { edge, edgeBulgeShape } from "./edge";
import { GRADE_FRAGMENT, grade, gradeColor, gradeTone, gradeUniforms } from "./grade";
import { MARCH_PATCHES, illDefaults, illGlsl, paramsOf } from "./index";

// The model's bulge (FieldVolume): L a / (2 pi s (s + a)^3).
const hernquist = (s: number, a: number) => a / (2 * Math.PI * s * (s + a) ** 3);

/** The bulge's light over a cylinder (R < 40 a, |z| < 40 a), drawn with the hook at grazing weight graze. */
function total(a: number, graze: number, p: Record<string, number>): number {
  const n = 300;
  const span = 40 * a;
  const d = span / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const R = (i + 0.5) * d;
    for (let j = 0; j < n; j++) {
      const z = (j + 0.5) * d;
      const s = Math.max(Math.hypot(R, z), 0.02);
      sum += hernquist(s, a) * edgeBulgeShape(R, z, a, graze, p) * 2 * Math.PI * R * d * d * 2;
    }
  }
  return sum;
}

describe("the edge-on bulge redrawn as a spheroid (S114)", () => {
  it("is the bulge hook of the march, on the bulge's light alone at the step's point", () => {
    expect(illGlsl()).toContain("  float illBulge(vec3 p, float a) { return illEdgeBulgeShape(p, a); }");
    const patch = MARCH_PATCHES.find((x) => x.anchor.includes("vec3 bulge = bulgeLight"));
    expect(patch?.apply(patch.anchor, "")).toContain("bulge *= illBulge(p, bulgeScale);");
    expect(edge.hooks?.bulge).toBe("illEdgeBulgeShape");
  });

  it("is exactly 1 face-on and with its stops and size at 0; its defaults (S114) pinned", () => {
    const shaped = { grazeBulge: 1.5, grazeBulgeRadius: 3, grazeBulgeFlat: 0.6, grazeBulgeBox: 3 };
    expect(edgeBulgeShape(0.4, 0.3, 0.5, 1, shaped)).toBe(1);
    for (const g of [0, 0.5]) expect(edgeBulgeShape(0.4, 0.3, 0.5, g, { grazeBulge: 0, grazeBulgeRadius: 0 })).toBe(1);
    const mw = paramsOf(edge, illDefaults("milky_way"));
    const n = paramsOf(edge, illDefaults("ngc_4414"));
    expect([mw.grazeBulge, mw.grazeBulgeRadius, mw.grazeBulgeFlat, mw.grazeBulgeBox]).toEqual([2.5, 2.5, 0.8, 2]);
    expect([n.grazeBulge, n.grazeBulgeRadius, n.grazeBulgeFlat, n.grazeBulgeBox]).toEqual([-1, 0.4, 1, 2]);
    for (const p of [mw, n]) expect(edgeBulgeShape(0.4, 0.3, 0.5, 1, p)).toBe(1);
    // Edge-on the Milky Way's bulge is raised above the disc; NGC 4414's drawn smaller: fainter in its outskirts.
    expect(edgeBulgeShape(0.5, 1, 0.5, 0, mw)).toBeGreaterThan(2);
    expect(edgeBulgeShape(0.5, 1, 0.5, 0, n)).toBeLessThan(0.5);
  });

  it("keeps the bulge's total light on a larger, flattened, boxy spheroid, times its stops", () => {
    const a = 0.5;
    const plain = total(a, 0, {});
    for (const p of [{ grazeBulgeRadius: 3, grazeBulgeFlat: 0.6, grazeBulgeBox: 2 }, { grazeBulgeRadius: 2, grazeBulgeFlat: 0.8, grazeBulgeBox: 3 }]) {
      // The redrawn Hernquist's wings reach past the sum's box more than the model's: within a few per cent.
      expect(total(a, 0, p) / plain).toBeGreaterThan(0.9);
      expect(total(a, 0, p) / plain).toBeLessThan(1.02);
      expect(total(a, 0, { ...p, grazeBulge: 1 }) / total(a, 0, p)).toBeCloseTo(2, 6);
    }
  });

  it("is flattened: at one distance from the centre brighter along the disc than up its axis; larger: fainter at the core", () => {
    const p = { grazeBulgeRadius: 3, grazeBulgeFlat: 0.6 };
    expect(edgeBulgeShape(1.5, 0, 0.5, 0, p)).toBeGreaterThan(edgeBulgeShape(0, 1.5, 0.5, 0, p));
    expect(edgeBulgeShape(0.05, 0, 0.5, 0, p)).toBeLessThan(1);
    expect(edgeBulgeShape(1.5, 0.5, 0.5, 0, p)).toBeGreaterThan(1);
    // Half-way through the handover, half-way between 1 and the redrawn bulge.
    const full = edgeBulgeShape(1, 0.5, 0.5, 0, p);
    expect(edgeBulgeShape(1, 0.5, 0.5, 0.5, p)).toBeCloseTo(1 + (full - 1) / 2, 12);
  });
});

describe("the exposure as brightness (S114)", () => {
  it("moves nothing at exposure 0 or at a share of 0", () => {
    const p = { expshare: 1, explift: 0.5, stretch: 100, gain: -3, black: 0.18 };
    expect(gradeUniforms(p, 0).uExpIn).toBe(1);
    expect(gradeUniforms(p, 0).uExpOut).toBe(1);
    expect(gradeUniforms({ ...p, expshare: 0 }, 3).uExpIn).toBe(1);
    expect(gradeUniforms({ ...p, expshare: 0 }, 3).uExpOut).toBe(1);
    const c: [number, number, number] = [0.3, 0.2, 0.1];
    expect(gradeColor(c, p, 0)).toEqual(gradeColor(c, p));
    expect(GRADE_FRAGMENT).toContain("if (uExpIn != 1.0) c *= uExpIn;");
    // S116: the scale guarded the same way, now with its roll-off inside (grade.exproll)
    expect(GRADE_FRAGMENT).toContain("if (uExpOut != 1.0) {");
    expect(GRADE_FRAGMENT).toContain("float lin = y * uExpOut;");
    expect(gradeUniforms(p, 0).uBlack).toBe(0.18);
  });

  it("is on by default (S114): the whole share, 0.35 stops of brightness a stop, the black level following", () => {
    for (const t of ["milky_way", "ngc_4414"]) {
      const g = paramsOf(grade, illDefaults(t));
      expect([g.expshare, g.explift, g.expblack]).toEqual([1, 0.35, 1]);
      const u = gradeUniforms(g, 3);
      expect(u.uExpIn).toBe(1 / 8);
      expect(u.uExpOut).toBeCloseTo(2 ** 1.05, 12);
      expect(u.uBlack).toBeCloseTo(Math.min(g.black * 2 ** 1.05, Math.max(g.black, 0.45)), 12);
    }
  });

  it("with the whole share, scales the stretched brightness below the knee instead of adding to it", () => {
    const p = { expshare: 1, explift: 0.5, stretch: 100, gain: 0, knee: 0.9, black: 0, contrast: 1 };
    for (const L of [1e-3, 1e-2, 3e-2]) {
      // The light at +2 stops is 4 L; drawn as the light at 0 stops, its brightness 2 times (a grey keeps its hue).
      const y0 = gradeColor([L, L, L], p, 0);
      const y2 = gradeColor([4 * L, 4 * L, 4 * L], p, 2);
      for (let i = 0; i < 3; i++) expect(y2[i]).toBeCloseTo(2 * y0[i], 12);
      expect(gradeTone(L, p, 2)).toBeCloseTo(2 * gradeTone(L, p, 0), 12);
    }
    // The sky stays black.
    expect(gradeTone(0, p, 3)).toBe(0);
  });
});
