import { describe, expect, it } from "vitest";

import { DRAWN_SHARE, HOLD_MS, STEADY_FRAMES, STEADY_MS, holdLeft, letGo, released, steadied } from "./frameHold";

// S117 (D): the copy of the last frame held over a remount goes at the new canvas's first fair frame, or after the hold.
describe("the held frame (S117)", () => {
  const held = { light: 80, at: 1000 };
  it("is kept while the new canvas is dark or unread", () => {
    expect(released(held, 0, 1100)).toBe(false);
    expect(released(held, null, 1100)).toBe(false);
    expect(released(held, DRAWN_SHARE * 80 - 0.01, 1100)).toBe(false);
  });
  it("goes at the first frame with a fair share of its light", () => {
    expect(released(held, DRAWN_SHARE * 80, 1100)).toBe(true);
    expect(released(held, 200, 1100)).toBe(true);
  });
  it("goes after the hold whatever is drawn", () => {
    expect(released(held, 0, 1000 + HOLD_MS)).toBe(true);
    expect(released(held, null, 1000 + HOLD_MS)).toBe(true);
  });
  // S118 review: the hold's clock (GalaxyView), for a canvas that draws no frame to release it (its context lost).
  it("has the hold's time left on a clock, 0 once it is over", () => {
    expect(holdLeft(held, 1000)).toBe(HOLD_MS);
    expect(holdLeft(held, 1000 + HOLD_MS / 2)).toBe(HOLD_MS / 2);
    expect(holdLeft(held, 1000 + 2 * HOLD_MS)).toBe(0);
  });
  // S117 review: a new look far darker than the old (physical at exposure -2) goes once its light is lit and steady.
  it("counts the frames whose light is lit and steady, and starts again on a change, a blank or an unread frame", () => {
    const run = (reads: (number | null)[]) => {
      let n = 0;
      let last: number | null = null;
      for (const l of reads) {
        n = steadied(n, last, l);
        last = l;
      }
      return n;
    };
    expect(run(Array(STEADY_FRAMES + 1).fill(12))).toBe(STEADY_FRAMES);
    expect(run(Array(STEADY_FRAMES + 1).fill(0))).toBe(0);
    expect(run([12, 12, 12, null, 12, 12])).toBe(1);
    expect(run([5, 8, 12, 12.05, 12])).toBe(2);
    expect(run([12, 12, 20])).toBe(0);
    // ... and it counts only from STEADY_MS into the hold (a partial frame held steady early is not taken as drawn).
    expect(STEADY_MS).toBeGreaterThan(0);
    expect(STEADY_MS).toBeLessThan(HOLD_MS);
  });

  it("is not let go while a program still links, whatever the new canvas shows, until the hold is over (S120 review)", () => {
    // Lit to the copy's own light and steady for long: a frame with only its points drawn can be both.
    expect(letGo(true, STEADY_FRAMES + 5, held, held.light, held.at + STEADY_MS + 500)).toBe(false);
    expect(letGo(true, 0, held, held.light, held.at + HOLD_MS - 1)).toBe(false);
    expect(letGo(true, 0, held, null, held.at + HOLD_MS)).toBe(true);
    // With nothing linking it goes as before: at a fair share of the light, or steady from STEADY_MS, or after the hold.
    expect(letGo(false, 0, held, DRAWN_SHARE * held.light, held.at + 10)).toBe(true);
    expect(letGo(false, STEADY_FRAMES, held, 1, held.at + STEADY_MS)).toBe(true);
    expect(letGo(false, STEADY_FRAMES, held, 1, held.at + STEADY_MS - 1)).toBe(false);
    expect(letGo(false, 0, held, 0, held.at + HOLD_MS)).toBe(true);
  });
});
