// S116 (D): the canvas's programs still linking are waited for (LINK_STATUS) before its unmount deletes them; finished
// ones are only asked their completion, and nothing is asked without the parallel-compile extension or on a lost context.
import { describe, expect, it } from "vitest";

import { settleLinks } from "./GalaxyView";

const LINK_STATUS = 0x8b82;
const COMPLETION = 0x91b1;

function fake(done: boolean[], { parallel = true, lost = false } = {}) {
  const calls: [number, number][] = [];
  const programs = done.map((_, i) => ({ program: { i } as unknown }));
  const ctx = {
    LINK_STATUS,
    isContextLost: () => lost,
    getProgramParameter: (p: { i: number }, pname: number) => {
      calls.push([p.i, pname]);
      return pname === COMPLETION ? done[p.i] : true;
    },
  };
  const renderer = {
    getContext: () => ctx as unknown as WebGL2RenderingContext,
    extensions: { has: (n: string) => parallel && n === "KHR_parallel_shader_compile" },
    info: { programs: [...programs, { program: undefined }] },
  };
  return { renderer, calls };
}

describe("settleLinks", () => {
  it("waits on the links still pending only", () => {
    const { renderer, calls } = fake([true, false, true]);
    settleLinks(renderer);
    expect(calls).toEqual([
      [0, COMPLETION],
      [1, COMPLETION],
      [1, LINK_STATUS],
      [2, COMPLETION],
    ]);
  });
  it("asks nothing without the extension or on a lost context", () => {
    const a = fake([false], { parallel: false });
    settleLinks(a.renderer);
    expect(a.calls).toEqual([]);
    const b = fake([false], { lost: true });
    settleLinks(b.renderer);
    expect(b.calls).toEqual([]);
  });
});
