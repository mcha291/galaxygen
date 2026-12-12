import { BufferGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene } from "three";
import { describe, expect, it, vi } from "vitest";

import { linkAheadReady, linkPending, unlinked, withLinked } from "./linkAhead";

// S120 (lane D, ruling 186): links issued ahead and asked after, never waited on.
type Prog = { isReady(): boolean };
function fakeRenderer(parallel: boolean) {
  const props = new Map<object, { currentProgram?: Prog }>();
  const ready = new Set<object>();
  const compiled: object[] = [];
  let target: unknown = null;
  const gl = {
    extensions: { get: (name: string) => (parallel && name === "KHR_parallel_shader_compile" ? {} : null) },
    properties: { get: (m: object) => (props.get(m) ?? props.set(m, {}).get(m))! },
    compile: vi.fn((o: Mesh) => {
      const m = o.material as object;
      compiled.push(m);
      gl.properties.get(m).currentProgram = { isReady: () => ready.has(m) };
    }),
    getRenderTarget: () => target,
    setRenderTarget: (t: unknown) => (target = t),
  };
  return { gl: gl as never, ready, compiled, target: () => target };
}

const sceneOf = (n: number) => {
  const scene = new Scene();
  const meshes = Array.from({ length: n }, () => new Mesh(new BufferGeometry(), new MeshBasicMaterial()));
  scene.add(...meshes);
  return { scene, meshes };
};
const camera = new PerspectiveCamera();

describe("linking ahead (S120)", () => {
  it("holds nothing without KHR_parallel_shader_compile (three's own path)", () => {
    const { gl } = fakeRenderer(false);
    const { scene } = sceneOf(2);
    expect(unlinked(gl, scene, camera)).toEqual([]);
    expect(linkAheadReady(gl, scene, camera)).toBe(true);
  });

  it("issues each program once, answers false while one links, and counts the scene as pending", () => {
    const { gl, ready, compiled } = fakeRenderer(true);
    const { scene, meshes } = sceneOf(2);
    expect(linkAheadReady(gl, scene, camera)).toBe(false);
    expect(compiled.length).toBe(2);
    expect(linkPending()).toBeGreaterThan(0);
    ready.add(meshes[0].material);
    expect(linkAheadReady(gl, scene, camera)).toBe(false);
    expect(compiled.length).toBe(2);
    ready.add(meshes[1].material);
    expect(linkAheadReady(gl, scene, camera)).toBe(true);
    expect(linkPending()).toBe(0);
  });

  it("draws the frame with a linking object hidden for the draw only, under the draw's render target", () => {
    const { gl, ready, target } = fakeRenderer(true);
    const { scene, meshes } = sceneOf(2);
    ready.add(meshes[0].material);
    const seen: boolean[][] = [];
    const drawTarget = { name: "readBuffer" };
    const before = target();
    withLinked(gl, scene, camera, drawTarget as never, () => seen.push(meshes.map((m) => m.visible)));
    expect(seen).toEqual([[true, false]]);
    expect(meshes.map((m) => m.visible)).toEqual([true, true]);
    expect(target()).toBe(before);
    ready.add(meshes[1].material);
    withLinked(gl, scene, camera, drawTarget as never, () => seen.push(meshes.map((m) => m.visible)));
    expect(seen[1]).toEqual([true, true]);
  });

  it("skips invisible objects (never drawn, never waited for)", () => {
    const { gl, compiled } = fakeRenderer(true);
    const { scene, meshes } = sceneOf(2);
    meshes[1].visible = false;
    expect(unlinked(gl, scene, camera)).toEqual([meshes[0]]);
    expect(compiled).toEqual([meshes[0].material]);
  });
});
