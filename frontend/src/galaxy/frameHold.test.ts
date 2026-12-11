import { describe, expect, it } from "vitest";

import { DRAWN_SHARE, HOLD_MS, released } from "./frameHold";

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
});
