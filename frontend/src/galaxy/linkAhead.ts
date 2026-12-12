// Linking ahead (S120, lane D; ruling 186): a large shader program links for minutes cold on the D3D backend, and three
// links a program the first time an object is drawn and then reads its status at once - one main-thread task per
// program, one program after another (the march's fragment, the points' and the sparks' vertex programs: six minutes
// to the first illustrative frame, the page frozen; turning the bright stars on froze it for two and a half).
//
// With KHR_parallel_shader_compile the status can be asked without waiting. linkAheadReady(gl, scene, camera) asks
// three to build the programs of every object drawn in `scene` now (renderer.compile on each object not yet known to
// be ready: the link is only ISSUED, so all of them link side by side on the GPU process's threads) and answers whether
// every one of them has finished. The callers below draw only what is ready: the march re-marches when its program is
// in (FieldVolume), the composer hides an object whose program is still linking for that frame (withLinked), the
// wings' pass waits. Nothing drawn changes once the programs are in - the same programs, the same draws, the same
// bytes; the look capture and the picture test wait for linkPending() to be 0 (through __galaxygenPsfPending).
//
// Without the extension every call answers true at once and nothing is held (three's own blocking path, as before).

import type { Camera, Material, Object3D, Scene, WebGLRenderer } from "three";

/** Each material's version when it was last found ready (a new version may mean a new program). */
const readyAt = new WeakMap<Material, number>();
/** The scenes held back, and when they last were (a scene no longer drawn stops counting after a second). */
const held = new Map<object, number>();
const HOLD_MS = 1000;

/** How many scenes were held back in the last second for a program still linking (the probes' wait). */
export function linkPending(): number {
  const now = performance.now();
  let n = 0;
  for (const [scene, at] of held) {
    if (now - at > HOLD_MS) held.delete(scene);
    else n += 1;
  }
  return n;
}

type Properties = { get(m: Material): { currentProgram?: { isReady(): boolean }; __version?: number } };

const materialsOf = (o: Object3D): Material[] => {
  const m = (o as unknown as { material?: Material | Material[] }).material;
  return !m ? [] : Array.isArray(m) ? m : [m];
};
const drawable = (o: Object3D): boolean => {
  const k = o as unknown as { isMesh?: boolean; isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
  return !!(k.isMesh || k.isPoints || k.isLine || k.isSprite);
};

/** When each renderer was first asked about (its context's age), and the age before which nothing is linked, ms. */
const born = new WeakMap<WebGLRenderer, number>();
export const LINK_GRACE_MS = 1500;

/** Whether the renderer can ask a program's status without waiting (cached per renderer). */
const parallel = new WeakMap<WebGLRenderer, boolean>();
function canAsk(gl: WebGLRenderer): boolean {
  let p = parallel.get(gl);
  if (p === undefined) {
    p = gl.extensions.get("KHR_parallel_shader_compile") !== null;
    parallel.set(gl, p);
    if (p) deferDeletes(gl.getContext?.() as WebGL2RenderingContext | undefined);
  }
  return p;
}

/**
 * A program deleted while it still links (a canvas remade, a material disposed, before its link is done) makes Chrome
 * poll a deleted program: "GL_INVALID_VALUE: glGetProgramiv: Program object expected", once per program (the program
 * probe). With links issued ahead that can now happen, so on such a context a delete of a program not yet complete is
 * held until its link is done (asked every 250 ms; dropped with the context if it is lost first). Nothing else changes:
 * three has let go of the program already.
 */
export function deferDeletes(ctx: WebGL2RenderingContext | undefined): void {
  if (!ctx || typeof ctx.deleteProgram !== "function") return;
  const ext = ctx.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
  if (!ext) return;
  const own = ctx.deleteProgram.bind(ctx);
  const waiting: WebGLProgram[] = [];
  let timer: ReturnType<typeof setInterval> | null = null;
  const sweep = () => {
    if (ctx.isContextLost()) waiting.length = 0;
    for (let i = waiting.length - 1; i >= 0; i -= 1) {
      if (ctx.getProgramParameter(waiting[i], ext.COMPLETION_STATUS_KHR)) {
        own(waiting[i]);
        waiting.splice(i, 1);
      }
    }
    if (waiting.length === 0 && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
  ctx.deleteProgram = (program: WebGLProgram | null) => {
    if (program && !ctx.isContextLost() && !ctx.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) {
      waiting.push(program);
      timer ??= setInterval(sweep, 250);
      return;
    }
    own(program);
  };
}

/**
 * The visible drawn objects of `root` whose programs are not linked yet (each one's link issued if it was not). The
 * caller sets the render target the draw will use first: a program's key depends on it.
 */
export function unlinked(gl: WebGLRenderer, root: Object3D, camera: Camera, scene: Object3D = root): Object3D[] {
  if (!canAsk(gl)) return [];
  const props = (gl as unknown as { properties: Properties }).properties;
  const out: Object3D[] = [];
  // A context's first moments (LINK_GRACE_MS): nothing is linked yet - every drawn object held - so a canvas remade at
  // once (the landing's framing remount, S107) dies with no link in flight; a context lost while its programs link in
  // parallel raises Chrome's glGetProgramiv warnings (the program probe, e2e/switch/glprogram.probe.ts).
  if (!born.has(gl)) born.set(gl, performance.now());
  if (performance.now() - born.get(gl)! < LINK_GRACE_MS) {
    root.traverseVisible((o) => {
      if (drawable(o) && materialsOf(o).length > 0) out.push(o);
    });
    return out;
  }
  root.traverseVisible((o) => {
    if (!drawable(o)) return;
    for (const m of materialsOf(o)) {
      if (readyAt.get(m) === m.version) continue;
      let program = props.get(m).currentProgram;
      // No program yet, or one for an older version of the material (needsUpdate: a new text): ask for this one's.
      if (!program || props.get(m).__version !== m.version) {
        gl.compile(o, camera, scene as Scene);
        program = props.get(m).currentProgram;
      }
      if (program && !program.isReady()) {
        out.push(o);
        return;
      }
      readyAt.set(m, m.version);
    }
  });
  return out;
}

/** Whether everything visible in `scene` is linked (links issued for the rest); a scene held is counted as pending. */
export function linkAheadReady(gl: WebGLRenderer, scene: Object3D, camera: Camera): boolean {
  const ready = unlinked(gl, scene, camera).length === 0;
  if (ready) held.delete(scene);
  else held.set(scene, performance.now());
  return ready;
}

/**
 * Runs `draw` with every visible object of `scene` whose program is still linking hidden for its length (the composer:
 * the rest of the frame is drawn, the object appears when its program is in). The render target in force for the
 * object's draw is set by `target` first.
 */
export function withLinked<T>(gl: WebGLRenderer, scene: Object3D, camera: Camera, target: Parameters<WebGLRenderer["setRenderTarget"]>[0], draw: () => T): T {
  const before = gl.getRenderTarget();
  gl.setRenderTarget(target);
  const hide = unlinked(gl, scene, camera);
  gl.setRenderTarget(before);
  if (hide.length === 0) {
    held.delete(scene);
    return draw();
  }
  held.set(scene, performance.now());
  for (const o of hide) o.visible = false;
  try {
    return draw();
  } finally {
    for (const o of hide) o.visible = true;
  }
}
