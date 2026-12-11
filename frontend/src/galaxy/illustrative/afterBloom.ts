// The pass after the bloom (S112, BUILD_VIII section 6 item 2): what a layer's object marks with the layer bit
// ILL_AFTER_BLOOM (feature.ts) is drawn by GalaxyView's composer after the UnrealBloomPass and before the illustrative
// grade, additively onto the bloomed linear light in the composer's read buffer - so the tone curve and the grade still
// apply to it but the bloom does not spread it (the sharp sparks: a point stays a point). The main render pass's camera
// sees layer 0 only, so such an object is drawn here alone. Under the physical look the composer has no such pass.
//
// With nothing on the bit the pass draws nothing (the scene's background is held off while it renders), so the frames
// are the bytes they were before it existed.

import type { Camera, Object3D, Scene, WebGLRenderer, WebGLRenderTarget } from "three";
import { Pass } from "three/examples/jsm/postprocessing/Pass.js";

import { type GpuTimer, gpuTimer } from "../gpuTimer";
import { ILL_AFTER_BLOOM } from "./feature";

/** Whether anything in the scene is on the after-bloom bit (and visible): the pass draws nothing otherwise. */
export function hasAfterBloom(scene: Object3D): boolean {
  let found = false;
  scene.traverseVisible((o) => {
    if (found || !o.layers.isEnabled(ILL_AFTER_BLOOM)) return;
    const d = o as { isMesh?: boolean; isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
    if (d.isMesh || d.isPoints || d.isLine || d.isSprite) found = true;
  });
  return found;
}

/**
 * Draws the scene's objects on the ILL_AFTER_BLOOM bit, through the composer's camera, into the read buffer without
 * clearing it (needsSwap false: the next pass reads the same buffer). The camera's own layers are restored after.
 */
export class AfterBloomPass extends Pass {
  constructor(
    private readonly scene: Scene,
    private readonly camera: Camera,
  ) {
    super();
    this.needsSwap = false;
    this.clear = false;
  }

  /** The pass's GPU time (gpuTimer.ts), published as window.__galaxygenAfterBloomGpu: an instrument, it draws nothing. */
  private timer: GpuTimer | null = null;

  render(renderer: WebGLRenderer, _writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget): void {
    if (!hasAfterBloom(this.scene)) return;
    this.timer ??= gpuTimer(renderer.getContext() as WebGL2RenderingContext);
    const ms = this.timer.poll();
    if (typeof window !== "undefined") (window as unknown as Record<string, unknown>).__galaxygenAfterBloomGpu = { available: this.timer.available, ms };
    this.timer.begin();
    this.draw(renderer, readBuffer);
    this.timer.end();
  }

  dispose(): void {
    this.timer?.dispose();
    this.timer = null;
  }

  private draw(renderer: WebGLRenderer, readBuffer: WebGLRenderTarget): void {
    const mask = this.camera.layers.mask;
    const background = this.scene.background;
    const autoClear = renderer.autoClear;
    this.camera.layers.set(ILL_AFTER_BLOOM);
    this.scene.background = null;
    renderer.autoClear = false;
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
    renderer.render(this.scene, this.camera);
    renderer.autoClear = autoClear;
    this.scene.background = background;
    this.camera.layers.mask = mask;
  }
}

/**
 * S117 (D): the bloom's wide share. UnrealBloomPass sums five blurred mips, the last ones a few hundred pixels wide; a
 * large bright area (the Milky Way's bar) blooms mostly through those into a pale plate round itself, where small
 * bright things (a cloud's edge, a star, a region) bloom mostly through the first, narrow ones. Each mip's tint is
 * scaled: the first two by 1, the third by `wide` ** 0.5, the last two by `wide`. At 1 the tints are three's own ones,
 * set to exactly 1 (the bytes kept).
 */
export function setBloomWide(pass: { bloomTintColors: { set(x: number, y: number, z: number): unknown }[] }, wide: number): void {
  const w = Math.min(Math.max(wide, 0), 1);
  pass.bloomTintColors.forEach((tint, i) => {
    const k = i < 2 ? 1 : i === 2 ? Math.sqrt(w) : w;
    tint.set(k, k, k);
  });
}

/** Runs `draw` with the camera seeing the after-bloom bit as well as its own (the frame probes count those objects). */
export function withAfterBloom<T>(camera: Camera, draw: () => T): T {
  const mask = camera.layers.mask;
  camera.layers.enable(ILL_AFTER_BLOOM);
  try {
    return draw();
  } finally {
    camera.layers.mask = mask;
  }
}
