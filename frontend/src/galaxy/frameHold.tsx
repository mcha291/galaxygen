// The last drawn frame held over a remount (S117 lane D, BUILD_VIII section 6: the blank frame at a look switch).
//
// GalaxyView's canvas is made again whenever its stand, lens, selection or HDR changes (its key): a look switch moves
// the stand, so the new canvas starts with no frame - it compiles its programs and builds its field first, and the
// page shows the bare ground behind it (the switch probe's dark samples, 0.4 to 6.6 s a switch). Here every COPY_EVERY
// frames the canvas's frame is copied (after every root has rendered, while its drawing buffer is valid) onto a plain
// 2D canvas; at a remount GalaxyView lays the old canvas's last copy over the view, and takes it away at the first
// frame of the new canvas whose light is a fair share of the copy's (or after HOLD_MS). The copy is a DOM element over
// the WebGL canvas: what the canvas renders, and every capture read from it, is untouched. (A first version drew one
// more frame at the remount, from GalaxyView's render: that runs the frame's callbacks, whose view report re-rendered
// the tab into a loop that locked the page.)

import { addAfterEffect, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { linkPending } from "./linkAhead";

/** The side of the sample a frame's light is read from, px. */
const SAMPLE = 16;
/** The longest a copy is held, ms, whatever the new canvas draws. */
export const HOLD_MS = 8000;
/** The share of the held copy's light at which a new frame counts as drawn. */
export const DRAWN_SHARE = 0.25;

/** Every how many frames the canvas is copied (a GPU blit of the frame into a 2D canvas). */
export const COPY_EVERY = 6;

export type FrameKeep = {
  /** The live canvas's latest copy (null before its first). Set by FrameKeeper. */
  grab: (() => HTMLCanvasElement | null) | null;
  /** The copy over the view while the new canvas has not drawn, its light, and when it was taken. */
  held: { image: HTMLCanvasElement; light: number; at: number } | null;
};

/** A canvas's mean light (0-255, the channels' mean) on a SAMPLE x SAMPLE reduction; null where it cannot be read. */
export function lightOf(source: CanvasImageSource, width: number, height: number): number | null {
  if (width <= 0 || height <= 0 || typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = SAMPLE;
  c.height = SAMPLE;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, width, height, 0, 0, SAMPLE, SAMPLE);
  const d = ctx.getImageData(0, 0, SAMPLE, SAMPLE).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
  return sum / (3 * SAMPLE * SAMPLE);
}

/**
 * S117 review: how many frames running the new canvas's light, lit and unchanged (within STEADY_TOL of the last read),
 * counts as drawn whatever its share of the copy's - a look much darker than the old one (the physical look at
 * exposure -2 after the illustrative: about a fifth of its light) was drawn in half a second and held under the old
 * copy for the whole HOLD_MS, read back every frame. Not before STEADY_MS into the hold: a new canvas still building
 * can hold a partial frame (its stars, no field yet) steady for a few frames, and going then showed it for 2-3 frames.
 */
export const STEADY_FRAMES = 8;
export const STEADY_MS = 1000;
const STEADY_TOL = 0.01;

/** Whether the held copy can go: the new frame's light a fair share of the copy's, or the hold over. */
export function released(held: { light: number; at: number }, light: number | null, now: number): boolean {
  if (now - held.at >= HOLD_MS) return true;
  return light !== null && light >= DRAWN_SHARE * held.light;
}

/** S118 review: the ms left of the hold at `now` (0 once it is over): GalaxyView's clock, for a canvas that draws no frame. */
export function holdLeft(held: { at: number }, now: number): number {
  return Math.max(0, HOLD_MS - (now - held.at));
}

/** The count of frames running whose light is lit and steady, after a read of `light` (the last read `last`). */
export function steadied(count: number, last: number | null, light: number | null): number {
  if (light === null || last === null || !(light > 0)) return 0;
  return Math.abs(light - last) <= STEADY_TOL * Math.max(light, last) ? count + 1 : 0;
}

/**
 * S120 review: whether the held copy goes at this frame. While a program is still linking (linkAhead.ts: an object
 * whose program is not in yet is left out of the frame) the new canvas can be lit and steady with only its points
 * drawn, so neither the steady count nor the light's share lets the copy go then - only the hold's own limit does.
 */
export function letGo(linking: boolean, steady: number, held: { light: number; at: number }, light: number | null, now: number): boolean {
  if (linking) return now - held.at >= HOLD_MS;
  return (steady >= STEADY_FRAMES && now - held.at >= STEADY_MS) || released(held, light, now);
}

/**
 * Inside the canvas: keeps a copy of its frame every COPY_EVERY frames (offered as `keep.grab`), and while a copy of
 * the previous canvas is held, reads each frame this canvas draws until `released`, then calls `onRelease`.
 */
export function FrameKeeper({ keep, onRelease }: { keep: { current: FrameKeep }; onRelease: () => void }) {
  const get = useThree((s) => s.get);
  const release = useRef(onRelease);
  release.current = onRelease;
  useLayoutEffect(() => {
    const k = keep.current;
    let copy: HTMLCanvasElement | null = null;
    let frame = 0;
    let waiting = k.held !== null;
    let last: number | null = null;
    let steady = 0;
    const grab = () => copy;
    k.grab = grab;
    const stop = addAfterEffect(() => {
      const canvas = get().gl.domElement;
      if (waiting) {
        const held = k.held;
        if (!held) waiting = false;
        else {
          const light = lightOf(canvas, canvas.width, canvas.height);
          const linking = linkPending() > 0;
          steady = linking ? 0 : steadied(steady, last, light);
          last = light;
          const now = performance.now();
          if (letGo(linking, steady, held, light, now)) {
            waiting = false;
            release.current();
          }
        }
      }
      frame += 1;
      if (frame % COPY_EVERY !== 1 || canvas.width <= 0 || canvas.height <= 0) return;
      copy ??= document.createElement("canvas");
      if (copy.width !== canvas.width || copy.height !== canvas.height) {
        copy.width = canvas.width;
        copy.height = canvas.height;
      }
      copy.getContext("2d")?.drawImage(canvas, 0, 0);
    });
    return () => {
      stop();
      if (k.grab === grab) k.grab = null;
    };
  }, [get, keep]);
  return null;
}

/** The held copy laid over the view (no pointer events: the new canvas under it takes the drags). */
export function HeldFrame({ image }: { image: HTMLCanvasElement }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.display = "block";
    el.appendChild(image);
    return () => {
      if (image.parentNode === el) el.removeChild(image);
    };
  }, [image]);
  return <div ref={box} aria-hidden data-held-frame="" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
