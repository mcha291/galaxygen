import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AgXToneMapping,
  Color,
  FloatType,
  LinearToneMapping,
  Matrix4,
  NoToneMapping,
  NormalBlending,
  type PerspectiveCamera,
  type Points,
  ReinhardToneMapping,
  type ToneMapping as ThreeToneMapping,
  Vector2,
  WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { type CaptureCamera, DEFAULT_FOV, type LensCamera, isLens, lensScale, orbitPosition, standOf } from "./capture";
import { CONTEXT_LOST_WORDS, type ContextState, contextWatch, useContextState } from "./contextLoss";
import { type NoiseProbeKind, type NoiseProbeRow, type NoiseProbeTables, runNoiseProbe } from "./noiseProbe";
import { type FrameKeep, FrameKeeper, HeldFrame, holdLeft, lightOf } from "./frameHold";
import { extent } from "./positions";
import { screenRings } from "./ringProfile";
import { POINTS_ORDER_WITHOUT_REGION, type PointsRegionUniforms, REGION_ORDER, REGION_TRANSMISSION_KEY, patchPointsForRegion } from "./region";
import { type SpritePsf, psfTexture } from "./psf";
import { AfterBloomPass, setBloomWide, withAfterBloom } from "./illustrative/afterBloom";
import { ILL_AFTER_BLOOM } from "./illustrative/feature";
import { GRADE_FRAGMENT, GRADE_VERTEX } from "./illustrative/grade";
import { rollAfterLookAt } from "./illustrative/framing";
import { linkAheadReady, withLinked } from "./linkAhead";
import { galaxyRenderer } from "./renderer";
import { type Tuning, type ToneMapping, TUNING_DEFAULTS } from "./tuning";
import { acrossOf, clipPlanes, distanceOf, zoomOf, zoomRange } from "./zoom";
import { StatusDot } from "../ui/StatusDot";
import styles from "./GalaxyView.module.css";

export type Preset = "face-on" | "edge-on" | "oblique";

export interface ViewState {
  /** Slider position in [0, 1], 1 closest. */
  zoom: number;
  /** Width of the view at the orbit target, kpc. */
  across: number;
  /** Screen pixels per kpc at the orbit target, for a scale bar. */
  pxPerKpc: number;
  /** The camera's vertical field of view, degrees: the lens the view is seen through (D213 ruling 5). */
  fov: number;
  /** The orbit target in the scene, kpc: where a close view is looking. */
  target: [number, number, number];
  /** Where the camera is and what it sees: its view-projection matrix, column-major, for a frustum test. */
  camera: { position: [number, number, number]; viewProjection: number[] };
}

/** A set of star points: positions and colours, how strongly drawn, and what a click on one does. */
export interface StarLayer {
  positions: Float32Array;
  colors: Float32Array;
  opacity?: number;
  onPick?: (row: number) => void;
}

interface Props {
  /** The star layers: the whole-galaxy sample and, close up, a region's own stars. */
  layers?: StarLayer[];
  /** Points drawn by a child on its own terms (the star-first mode's, D208) and only picked here. */
  pickable?: StarLayer[];
  /** Framing radius in kpc; without one the first layer's stars set it. */
  reach?: number;
  /** Extra layers drawn in the galaxy's frame (the field, a disc image). */
  children?: ReactNode;
  /** One of the three stands every galaxy has; null stands the camera at `stand`, a template's own (D213). */
  preset: Preset | null;
  /** A template's camera: where the view stands while no preset is chosen. Its lens is `fov`. */
  stand?: CaptureCamera | null;
  /** The lens, a vertical field of view in degrees: the template's (D213 ruling 5), 45° without one. */
  fov?: number;
  /** A new value is a fresh camera at the same stand: choosing a template again puts the view back on it. */
  epoch?: number;
  /** Set to move the camera to this zoom; the view reports every change through onView. */
  zoom?: number;
  onView?: (view: ViewState) => void;
  /** Render into a half-float target and tone-map once: needed wherever light is drawn (RENDER_PLAN R1). */
  hdr?: boolean;
  /** The stars' colours are radiance, so they add rather than blend. */
  additive?: boolean;
  /** A named instrument's sprite (S42); the default PSF without one. */
  psf?: SpritePsf | null;
  /** The Tuning panel's bloom, tone curve and sprite size (D199); the defaults are the view's before it. */
  tuning?: ViewTuning;
  /**
   * The illustrative look's grade (S105, D275; illustrative/grade.ts): its uniforms' values, a pass after the bloom with
   * the renderer's tone mapping off. Null or absent (the physical look): no such pass, the composer as it was.
   */
  grade?: Readonly<Record<string, number>> | null;
  /**
   * The illustrative look's roll of the template's stand (S105; illustrative/framing.ts), degrees counter-clockwise: since
   * S108 the camera turned about its line of sight after every look-at (framing.ts rollAfterLookAt), its up the disc's
   * axis, so the orbit is the physical look's and the roll is held at every azimuth. 0 or absent (the physical look):
   * nothing changed, the camera as it was.
   */
  roll?: number;
}

export type ViewTuning = Pick<Tuning, "bloomStrength" | "bloomRadius" | "bloomThreshold" | "toneMapping" | "spriteSize">;

/** The tone curves the Tuning panel offers, as three.js's constants. */
const TONE_MAPPINGS: Record<ToneMapping, ThreeToneMapping> = {
  agx: AgXToneMapping,
  aces: ACESFilmicToneMapping,
  reinhard: ReinhardToneMapping,
  linear: LinearToneMapping,
};

/**
 * The galaxy in 3D: drag to orbit, wheel to zoom towards the cursor, right-drag to pan.
 * It composites whatever it is given: the field as a child, star layers on top.
 */
export function GalaxyView({
  layers = [],
  pickable = [],
  reach: framing,
  children,
  preset,
  stand = null,
  fov: lens = DEFAULT_FOV,
  epoch = 0,
  zoom,
  onView,
  hdr = false,
  additive = false,
  psf = null,
  tuning = TUNING_DEFAULTS,
  grade = null,
  roll = 0,
}: Props) {
  const first = layers[0]?.positions;
  const reach = useMemo(() => framing || (first ? extent(first) : 0) || 20, [first, framing]);
  const fov = isLens(lens) ? lens : DEFAULT_FOV;
  // Where the view starts: a preset's stand, or the template's own camera while none is chosen.
  const placed = preset === null ? stand : null;
  const standRadius = placed?.radius_kpc ?? 0;
  // The distances are the 45° view's, carried to the lens (zoom.ts): the same widths of view through any lens.
  const range = useMemo(() => zoomRange(reach, fov, standRadius), [reach, fov, standRadius]);
  const planes = clipPlanes(range);
  const position = placed ? orbitPosition(placed, fov) : cameraFor(preset ?? "oblique", reach, fov);
  // A roll only on a template's stand (the illustrative look's); none, the camera options exactly as they were.
  const rolled = placed && roll ? roll : 0;
  const standKey = placed ? `${placed.inclination_deg},${placed.azimuth_deg},${placed.radius_kpc}${rolled ? `,${rolled}` : ""}` : preset;
  const cameraOptions = { position, fov, near: planes.near, far: planes.far };
  // T13 (S83): the context lost, and since restored but not yet drawn again - the frame loop paused while lost, and the
  // status line shown until the first frame after the restore (contextLoss.ts).
  const [context, setContext] = useState<{ lost: boolean; redrawing: boolean }>(NOT_LOST);
  // S117 (D, frameHold.tsx): a new key remakes the canvas, which shows nothing until it has drawn; the old canvas's last
  // frame is copied just before (here, in the render that changes the key) and held over the view until then.
  const canvasKey = `${standKey}:${fov}:${epoch}:${hdr}`;
  const keep = useRef<FrameKeep>({ grab: null, held: null });
  const lastKey = useRef(canvasKey);
  const [, setHeldTurn] = useState(0);
  if (lastKey.current !== canvasKey) {
    lastKey.current = canvasKey;
    const image = keep.current.grab?.() ?? null;
    const light = image ? lightOf(image, image.width, image.height) : null;
    keep.current.held = image && light !== null && light > 0 ? { image, light, at: performance.now() } : null;
  }
  const held = keep.current.held;
  // S118 review: the hold's end on a clock too - FrameKeeper releases it from the new canvas's frames, and a canvas that
  // draws none (its context lost, frameloop "never") would leave the old frame over the view for good.
  useEffect(() => {
    if (!held) return;
    const id = window.setTimeout(() => {
      if (keep.current.held !== held) return;
      keep.current.held = null;
      setHeldTurn((n) => n + 1);
    }, holdLeft(held, performance.now()));
    return () => window.clearTimeout(id);
  }, [held]);

  return (
    <div className={styles.view}>
      <Canvas
        key={canvasKey} // a preset, a template's stand or a lens is a fresh camera; orbiting from there is the user's
        camera={cameraOptions}
        dpr={[1, 2]}
        gl={galaxyRenderer} // alpha and antialias, three's shader checks off in a production build (renderer.ts, S80)
        frameloop={context.lost ? "never" : "always"} // no frame while the context is lost (T13): nothing marched is recorded as drawn
      >
        <ContextGuard onChange={setContext} />
        <FrameKeeper
          keep={keep}
          onRelease={() => {
            keep.current.held = null;
            setHeldTurn((n) => n + 1);
          }}
        />
        {rolled ? <RollAfterOrbit roll={rolled} /> : null}
        {children}
        {layers.map((layer, i) => (
          <Stars key={i} layer={layer} additive={additive} psf={psf} spriteSize={tuning.spriteSize} />
        ))}
        {hdr && <HdrOutput tuning={tuning} grade={grade} />}
        {!hdr && grade !== null && <AfterBloomInline />}
        <Picker layers={pickable.length > 0 ? [...layers, ...pickable] : layers} />
        <FrameProbe />
        <RingProbe spriteSize={psf?.size ?? tuning.spriteSize} defaultSprite={psf === null} />
        <NoiseProbe />
        <CaptureProbe reach={reach} standRadius={standRadius} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.12} zoomToCursor minDistance={range.min} maxDistance={range.max} />
        <ZoomBridge reach={reach} standRadius={standRadius} zoom={zoom} onView={onView} />
      </Canvas>
      {held && <HeldFrame image={held.image} />}
      {(context.lost || context.redrawing) && (
        <p role="status" style={LOST_LINE}>
          <StatusDot tone="caution" style={{ marginRight: "var(--space-3)" }} />
          {CONTEXT_LOST_WORDS}
        </p>
      )}
    </div>
  );
}

const NOT_LOST = { lost: false, redrawing: false } as const;

/**
 * The illustrative roll (S108; framing.ts rollAfterLookAt): the camera's look-at followed by the turn about its line of
 * sight, installed before the first frame and the view looked at its target again, so the controls' every update - an
 * orbit, a zoom, a pan, the capture's place - ends rolled. Mounted only where there is a roll.
 */
function RollAfterOrbit({ roll }: { roll: number }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  useLayoutEffect(() => {
    const undo = rollAfterLookAt(camera, roll);
    if (controls) controls.update();
    else camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    return undo;
  }, [camera, controls, roll]);
  return null;
}

/**
 * The context's status line (T13), drawn as the app's caution lines are (App.module.css `.stale`: the same tokens),
 * inline because the view's stylesheet is the comparison view's to change this session; below the app's own status
 * line, so the two never cover each other.
 */
const LOST_LINE: CSSProperties = {
  position: "absolute",
  top: "calc(var(--space-4) + var(--space-10))",
  left: "50%",
  zIndex: 1,
  maxWidth: "min(320px, calc(100% - 2 * var(--space-4)))",
  transform: "translateX(-50%)",
  textAlign: "center",
  margin: 0,
  padding: "var(--space-2) var(--space-4)",
  border: "var(--hair) solid var(--status-caution)",
  borderRadius: "var(--radius-sm)",
  background: "var(--status-caution-bg)",
  color: "var(--status-caution)",
  font: "var(--text-data)",
  pointerEvents: "none",
};

/**
 * The renderer's context watched (T13, S83; contextLoss.ts): tells the view when the context is lost - its frame loop
 * paused and its status line shown - and when it is back and a frame has been drawn again. three.js prevents the loss's
 * default itself, so the browser restores the context; what the viewer keeps on the GPU on its own terms is rebuilt by
 * its owners on the restore's `generation` (FieldVolume, RegionVolume, FluxPoints). An instrument beside it (rule B1):
 * `window.__galaxygenContext()`, the state of this canvas's context - lost, restores, losses.
 */
function ContextGuard({ onChange }: { onChange: (c: { lost: boolean; redrawing: boolean }) => void }) {
  const gl = useThree((s) => s.gl);
  const state: ContextState = useContextState(gl.domElement);
  const tell = useRef(onChange);
  tell.current = onChange;
  // A restore's first frame not yet drawn: the status line stays until it is.
  const redrawing = useRef(false);
  useEffect(() => {
    if (state.lost) {
      redrawing.current = true;
      tell.current({ lost: true, redrawing: true });
    } else if (redrawing.current) {
      tell.current({ lost: false, redrawing: true });
    }
  }, [state.lost, state.generation]);
  // Priority 0: a positive one would take the render over from react-three-fiber where no composer draws (hdr off).
  useFrame(() => {
    if (!redrawing.current || state.lost) return;
    redrawing.current = false;
    tell.current(NOT_LOST);
  });
  useEffect(() => {
    const holder = window as unknown as Record<string, unknown>;
    const watch = contextWatch(gl.domElement);
    const probe = () => ({ ...watch.state });
    holder.__galaxygenContext = probe;
    return () => {
      if (holder.__galaxygenContext === probe) delete holder.__galaxygenContext;
      tell.current(NOT_LOST); // a new canvas is a new context
    };
  }, [gl]);
  return null;
}

/**
 * Keeps the camera distance and an outside zoom slider in step, in both directions, and reports where the view is.
 * The lens is read from the camera at each report, never from a constant: the width of the view and the zoom's
 * range both follow it (D213 ruling 5), and the picture test's `place` may change it under a mounted view.
 */
function ZoomBridge({ reach, standRadius, zoom, onView }: { reach: number; standRadius: number; zoom?: number; onView?: (v: ViewState) => void }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const size = useThree((s) => s.size);
  const reported = useRef<{ zoom: number; x: number; z: number; width: number; height: number; eye: [number, number, number] } | null>(null);
  // Read through a ref, not listed as dependencies: the subscription below must not be torn down
  // and re-made on a render. It was, once per render, and each time it reported the view afresh;
  // the report set the parent's state, the parent rendered, the effect ran again, and the page
  // spent two thousand renders a second doing it until one more update locked it for good.
  const latest = useRef({ reach, standRadius, size, onView });
  latest.current = { reach, standRadius, size, onView };
  // The range the controls hold, for the camera's lens as it is now.
  const rangeNow = () => zoomRange(latest.current.reach, camera.fov, Math.max(latest.current.standRadius, placedRadius(camera)));

  const report = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!controls) return;
    report.current = () => {
      const { size: s, onView: notify } = latest.current;
      const d = camera.position.distanceTo(controls.target);
      const z = zoomOf(d, rangeNow());
      const across = acrossOf(d, camera.fov, s.width / Math.max(s.height, 1));
      const { x, y, z: tz } = controls.target;
      const eye: [number, number, number] = [camera.position.x, camera.position.y, camera.position.z];
      const last = reported.current;
      // A pan matters as well as a zoom now: close up, where the view looks decides which stars load.
      // And an orbit, which moves the camera and not the target: the frustum decides too.
      if (
        last && Math.abs(last.zoom - z) < 1e-3 && Math.hypot(last.x - x, last.z - tz) < across / 20 &&
        Math.hypot(last.eye[0] - eye[0], last.eye[1] - eye[1], last.eye[2] - eye[2]) < across / 20 &&
        last.width === s.width && last.height === s.height
      ) return;
      reported.current = { zoom: z, x, z: tz, width: s.width, height: s.height, eye };
      camera.updateMatrixWorld();
      const viewProjection = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements.slice();
      notify?.({ zoom: z, across, pxPerKpc: s.width / across, fov: camera.fov, target: [x, y, tz], camera: { position: eye, viewProjection } });
    };
    const onChange = () => report.current?.();
    onChange();
    controls.addEventListener("change", onChange);
    return () => controls.removeEventListener("change", onChange);
  }, [camera, controls]);
  // A resize or a new zoom range changes what the view is without moving the camera.
  useEffect(() => report.current?.(), [size.width, size.height, reach, standRadius]);

  useEffect(() => {
    if (!controls || zoom === undefined) return;
    if (reported.current !== null && Math.abs(reported.current.zoom - zoom) < 1e-3) return;
    const direction = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(direction, distanceOf(zoom, rangeNow()));
    controls.update();
  }, [zoom, camera, controls]);

  return null;
}

/**
 * S113 (D): on a canvas without HDR there is no composer and so no pass after the bloom (there is no bloom either): the
 * illustrative look's objects on the after-bloom bit are drawn with the scene, by the camera seeing that bit as well.
 * Mounted only under the illustrative look (its grade); the camera's layers restored when it leaves.
 */
function AfterBloomInline() {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    const mask = camera.layers.mask;
    camera.layers.enable(ILL_AFTER_BLOOM);
    return () => {
      camera.layers.mask = mask;
    };
  }, [camera]);
  return null;
}

/**
 * Light is additive, so it is summed into a half-float target, where a core of a thousand
 * giants is a thousand times one giant, and tone-mapped once on the way to the screen. Tone-mapping
 * each star as it is drawn would clip it to white before the sum.
 *
 * AgX, not ACES filmic: the colours here are published temperatures, and a tone curve should
 * change how bright they are, not what colour. ACES adds saturation in the shadows (a dim
 * 5000 K ring came out brown, R/B 1.59 → 1.89; a dim 9000 K one bluer, 0.67 → 0.58), and most
 * of a disc is dim. AgX holds the source's hue to within a few percent below unit intensity and
 * only whitens the brightest light, as film does.
 */
function HdrOutput({ tuning, grade = null }: { tuning: ViewTuning; grade?: Readonly<Record<string, number>> | null }) {
  const latest = useRef(tuning);
  latest.current = tuning;
  // The illustrative look's grade (S105): whether its pass is in the composer; absent under the physical look.
  const graded = grade !== null;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const gradeNow = useRef(grade);
  gradeNow.current = grade;
  const composer = useMemo(() => {
    const c = new EffectComposer(gl); // half-float render targets by default
    c.addPass(new RenderPass(scene, camera));
    // R5, kept restrained: only light above unit intensity blooms (the core, the brightest
    // giants), and not by much. Bloom is also the fastest way to make an instrument look like
    // a screensaver (RENDER_PLAN R5).
    const t = latest.current;
    c.addPass(new UnrealBloomPass(new Vector2(size.width, size.height), t.bloomStrength, t.bloomRadius, t.bloomThreshold));
    // The illustrative grade (S105): on the bloomed linear light, before the output pass, which then only encodes sRGB.
    if (graded) {
      // S112 (illustrative/afterBloom.ts): the objects on the after-bloom bit, added onto the bloomed light unbloomed.
      c.addPass(new AfterBloomPass(scene, camera));
      const uniforms: Record<string, { value: unknown }> = { tDiffuse: { value: null } };
      for (const [k, v] of Object.entries(gradeNow.current ?? {})) uniforms[k] = { value: v };
      c.addPass(new ShaderPass({ uniforms, vertexShader: GRADE_VERTEX, fragmentShader: GRADE_FRAGMENT }));
    }
    c.addPass(new OutputPass()); // tone mapping and the sRGB encode, once
    return c;
  }, [gl, scene, camera, graded]); // eslint-disable-line react-hooks/exhaustive-deps -- resized below, not rebuilt
  useEffect(() => {
    const before = { toneMapping: gl.toneMapping, clear: gl.getClearColor(new Color()), alpha: gl.getClearAlpha() };
    gl.toneMapping = graded ? NoToneMapping : TONE_MAPPINGS[latest.current.toneMapping];
    // An opaque black ground: additive light over a transparent canvas leaves the alpha of the
    // brightest star, and light added to the design system's navy tints every faint pixel.
    gl.setClearColor(new Color(0, 0, 0), 1);
    return () => {
      gl.toneMapping = before.toneMapping;
      gl.setClearColor(before.clear, before.alpha);
      // S113: the after-bloom pass's timer queries only (EffectComposer.dispose frees only its targets). NOT every
      // pass: disposing the bloom's and the grade's materials here deletes programs the renderer still asks about
      // when the look is toggled quickly - twelve "glGetProgramiv: Program object expected" warnings in the remount
      // probe (e2e/switch/remount.probe.ts) where S112's build had none. The other passes are left as they were.
      for (const pass of composer.passes) if (pass instanceof AfterBloomPass) pass.dispose();
      composer.dispose();
    };
  }, [gl, composer]);
  useEffect(() => composer.setSize(size.width, size.height), [composer, size]);
  // The Tuning panel's bloom and tone curve, set in place: the pass reads its numbers at each render, and
  // the output pass rebuilds its tone curve when the renderer's changes.
  const { bloomStrength, bloomRadius, bloomThreshold, toneMapping } = tuning;
  const expBloom = grade?.uExpBloom;
  const bloomWide = grade?.uBloomWide ?? 1;
  useEffect(() => {
    // The pass is read from the composer that renders, not kept in a ref filled inside the memo: in development
    // React builds a memo twice and keeps one, so a ref set there could hold the discarded composer's pass and the
    // sliders would move a bloom nobody draws (S67: the owner saw no change at any strength).
    const pass = composer.passes.find((p): p is UnrealBloomPass => p instanceof UnrealBloomPass);
    if (!pass) return;
    pass.strength = bloomStrength;
    pass.radius = bloomRadius;
    // S116 (D): under the illustrative look the grade may ask the threshold to follow the exposure it hands over
    // (grade.expbloom; uExpBloom 1 otherwise and at exposure 0), so the same light blooms at every exposure.
    pass.threshold = bloomThreshold / (expBloom ?? 1);
    // S117 (D): the illustrative bloom's wide share (grade.bloomwide; 1, three's own tints, where there is no grade).
    setBloomWide(pass, bloomWide);
  }, [composer, bloomStrength, bloomRadius, bloomThreshold, expBloom, bloomWide]);
  useEffect(() => {
    gl.toneMapping = graded ? NoToneMapping : TONE_MAPPINGS[toneMapping];
  }, [gl, composer, toneMapping, graded]);
  // The grade's values, set in place on the pass the composer renders (as the bloom's above).
  useEffect(() => {
    if (!grade) return;
    const pass = composer.passes.find((p): p is ShaderPass => p instanceof ShaderPass);
    if (!pass) return;
    for (const [k, v] of Object.entries(grade)) if (pass.uniforms[k]) pass.uniforms[k].value = v;
  }, [composer, grade]);
  // A positive priority takes the render over from react-three-fiber. S120 (linkAhead.ts): an object whose program is
  // still linking is left out of the frame (the link issued and asked after, never waited on), so the page is never
  // frozen on a link; it appears when its program is in, and the view counts as pending until then.
  useFrame(() => withLinked(gl, scene, camera, composer.readBuffer, () => composer.render()), 1);
  return null;
}

/**
 * An instrument for V7's noise (S66, D226 R9b; rule B1): `window.__galaxygenNoiseProbe(kind, rows, tables)` evaluates
 * the GLSL include's function `kind` (noise.glsl.ts, through noiseProbe.ts) at each row's inputs on this canvas's GPU
 * and returns the values, N x 4 floats - so the e2e spec holds the shader's own arithmetic to the model's vectors. It
 * draws into its own target and changes nothing that is drawn.
 */
function NoiseProbe() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const holder = window as unknown as Record<string, unknown>;
    const probe = (kind: NoiseProbeKind, rows: NoiseProbeRow[], tables?: NoiseProbeTables) => Array.from(runNoiseProbe(gl, kind, rows, tables));
    holder.__galaxygenNoiseProbe = probe;
    return () => {
      if (holder.__galaxygenNoiseProbe === probe) delete holder.__galaxygenNoiseProbe;
    };
  }, [gl]);
  return null;
}

/**
 * An instrument for the star-first mode's gate (D208, rule B1): the frame's summed linear light per channel,
 * before bloom and tone mapping. `window.__galaxygenFrameSum()` draws the scene once into a float target at the
 * drawing buffer's size and adds its pixels up, so two component settings at one camera can be compared as light
 * (the points and the field's remainder against the whole field). It changes nothing that is drawn.
 */
function FrameProbe() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    const holder = window as unknown as Record<string, unknown>;
    const probe = () => {
      // One frame first, so the march and the points' uniforms are this moment's: a hidden or throttled tab
      // draws no frames on its own, and the probe would add up a frame from before the last change.
      advance(performance.now());
      const size = gl.getDrawingBufferSize(new Vector2());
      const target = new WebGLRenderTarget(size.x, size.y, { type: FloatType, depthBuffer: false });
      const before = gl.getRenderTarget();
      const clear = gl.getClearColor(new Color());
      const alpha = gl.getClearAlpha();
      gl.setRenderTarget(target);
      gl.setClearColor(0x000000, 1);
      gl.clear();
      // S120 (linkAhead.ts): nothing drawn while a program links - the probe reads black and the view counts as pending.
      if (linkAheadReady(gl, scene, camera)) withAfterBloom(camera, () => gl.render(scene, camera)); // S112: the after-bloom objects' light counted too
      const pixels = new Float32Array(size.x * size.y * 4);
      gl.readRenderTargetPixels(target, 0, 0, size.x, size.y, pixels);
      gl.setRenderTarget(before);
      gl.setClearColor(clear, alpha);
      target.dispose();
      const sum = [0, 0, 0];
      for (let p = 0; p < pixels.length; p += 4) {
        for (let k = 0; k < 3; k += 1) sum[k] += pixels[p + k];
      }
      return { sum, width: size.x, height: size.y };
    };
    holder.__galaxygenFrameSum = probe;
    return () => {
      if (holder.__galaxygenFrameSum === probe) delete holder.__galaxygenFrameSum;
    };
  }, [gl, scene, camera, advance]);
  return null;
}

/**
 * An instrument for the surface-brightness gate (S67, D227 R5; rule B1, the probe above's precedent):
 * `window.__galaxygenRingProfile(edges)` draws the scene once into a float target at the drawing buffer's size, as
 * `__galaxygenFrameSum` does, and sums each pixel's linear light times the sky's area it covers at the disc's plane in
 * rings of galactocentric radius (`edges`, kpc; ringProfile.ts screenRings) - a read-only copy of what is on screen,
 * which divided by the field's gain is L_sun over the white point, the render's own unit. It changes nothing drawn.
 * Beside the rings (the fix pass, F1): the sprite the points are drawn with - its size in drawing-buffer pixels as
 * FluxPoints sets it (the instrument's or the tuning's spriteSize, times the pixel ratio) and whether it is the default
 * PSF's texture - so the gate bins each point's sprite at the size the page drew it.
 */
function RingProbe({ spriteSize, defaultSprite }: { spriteSize: number; defaultSprite: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    const holder = window as unknown as Record<string, unknown>;
    const probe = (edges: number[]) => {
      advance(performance.now());
      const size = gl.getDrawingBufferSize(new Vector2());
      const target = new WebGLRenderTarget(size.x, size.y, { type: FloatType, depthBuffer: false });
      const before = gl.getRenderTarget();
      const clear = gl.getClearColor(new Color());
      const alpha = gl.getClearAlpha();
      gl.setRenderTarget(target);
      gl.setClearColor(0x000000, 1);
      gl.clear();
      // S120 (linkAhead.ts): nothing drawn while a program links - the probe reads black and the view counts as pending.
      if (linkAheadReady(gl, scene, camera)) withAfterBloom(camera, () => gl.render(scene, camera)); // S112: the after-bloom objects' light counted too
      const pixels = new Float32Array(size.x * size.y * 4);
      gl.readRenderTargetPixels(target, 0, 0, size.x, size.y, pixels);
      gl.setRenderTarget(before);
      gl.setClearColor(clear, alpha);
      target.dispose();
      camera.updateMatrixWorld();
      const e = camera.matrixWorld.elements;
      // The camera's axes in the world: its local x (right), y (up) and -z (forward), as columns of its matrix.
      const right: [number, number, number] = [e[0], e[1], e[2]];
      const up: [number, number, number] = [e[4], e[5], e[6]];
      const forward: [number, number, number] = [-e[8], -e[9], -e[10]];
      const eye: [number, number, number] = [e[12], e[13], e[14]];
      const tanHalfY = Math.tan((camera.fov * Math.PI) / 360);
      // The camera it binned by, returned too (the lead's fourth pass): a point's screen ring can be traced against it.
      const cam = { eye, forward, right, up, tanHalfY };
      const sprite = { px: spriteSize * gl.getPixelRatio(), default: defaultSprite };
      return { ...screenRings(pixels, size.x, size.y, cam, edges), width: size.x, height: size.y, camera: cam, sprite };
    };
    holder.__galaxygenRingProfile = probe;
    return () => {
      if (holder.__galaxygenRingProfile === probe) delete holder.__galaxygenRingProfile;
    };
  }, [gl, scene, camera, advance, spriteSize, defaultSprite]);
  return null;
}

/**
 * An instrument for the picture test (T12, rule B1; the precedent is the probe above, D208):
 * `window.__galaxygenCapture.place(camera)` stands the orbit camera at a stated inclination, azimuth and framing
 * radius about the galaxy's centre (capture.ts) - and, where the camera states one, through a stated lens
 * (`fov_deg`, S54: the zoom's range and the near and far planes follow it, as they do for a template's);
 * since S65 (V6b, R6) about a `target` in the disc's plane - a radius and an azimuth in the model's galactocentric frame
 * (positions.ts), the orbit controls' target, which a drag on the target reaches too - rather than the centre;
 * `.where()` reads the stand back from the camera, `.target()` the target it stands about (scene kpc), and
 * `.picture()` draws one frame and returns the canvas as it
 * is displayed - after the bloom and the tone curve, with none of the page over it - as a PNG data URL. A camera a
 * drag or a template could reach and a copy of what is on screen: it adds nothing to what is drawn and holds no
 * parameter of it.
 */
function CaptureProbe({ reach, standRadius }: { reach: number; standRadius: number }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    if (!controls) return;
    const holder = window as unknown as Record<string, unknown>;
    const probe = {
      place(view: CaptureCamera & { fov_deg?: number }, target?: { radius_kpc: number; azimuth_deg: number }) {
        const fov = view.fov_deg ?? camera.fov;
        const position = orbitPosition(view, fov); // refuses a camera or a lens that is not one, before anything moves
        if (target && !(Number.isFinite(target.radius_kpc) && target.radius_kpc >= 0 && Number.isFinite(target.azimuth_deg))) {
          throw new Error(`capture target: radius ${target.radius_kpc}, azimuth ${target.azimuth_deg}`);
        }
        const phi = ((target?.azimuth_deg ?? 0) * Math.PI) / 180;
        const at: [number, number, number] = target ? [target.radius_kpc * Math.cos(phi), 0, -target.radius_kpc * Math.sin(phi)] : [0, 0, 0];
        // The lens, and everything that was written for one: the range the controls hold and the two planes.
        const range = zoomRange(reach, fov, Math.max(standRadius, view.radius_kpc));
        const planes = clipPlanes(range);
        camera.fov = fov;
        camera.near = planes.near;
        camera.far = planes.far;
        camera.updateProjectionMatrix();
        camera.userData.placedRadius = view.radius_kpc;
        controls.minDistance = range.min;
        controls.maxDistance = range.max;
        controls.target.set(...at);
        camera.position.set(position[0] + at[0], position[1] + at[1], position[2] + at[2]);
        controls.update(); // looks at the target and tells the view's listeners, as a drag does
      },
      where(): LensCamera {
        return standOf(camera.position.toArray(), controls.target.toArray(), camera.fov);
      },
      target(): [number, number, number] {
        return controls.target.toArray() as [number, number, number];
      },
      picture() {
        // The frame and its read in one task: the drawing buffer is not kept once the browser has shown it.
        advance(performance.now());
        const size = gl.getDrawingBufferSize(new Vector2());
        return { png: gl.domElement.toDataURL("image/png"), width: size.x, height: size.y };
      },
    };
    holder.__galaxygenCapture = probe;
    return () => {
      if (holder.__galaxygenCapture === probe) delete holder.__galaxygenCapture;
    };
  }, [gl, camera, controls, advance, reach, standRadius]);
  return null;
}

/** The framing radius the picture test last placed this camera at (its `place`), or 0: the range must hold it. */
const placedRadius = (camera: PerspectiveCamera): number => Number(camera.userData.placedRadius) || 0;

/** How far from the cursor, in CSS pixels, a click still picks a star. */
const PICK_PX = 8;
/** A press that moves further than this is a drag, not a click. */
const DRAG_PX = 4;

/**
 * Clicking a star, in screen space. Every drawn star is projected and the nearest to the cursor
 * within PICK_PX is picked: linear in the stars, allocation-free, and the same at any zoom.
 *
 * Not three.js's raycaster. It tests points against a tolerance in *world* units, and one set
 * for the whole galaxy is half the screen close up, so every star of a dense region became a
 * hit; each hit allocated, the events system sorted and wrapped them all, and a click on a close
 * view of a quarter of a million stars locked the page.
 */
function Picker({ layers }: { layers: StarLayer[] }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const current = useRef(layers);
  current.current = layers;

  useEffect(() => {
    const element = gl.domElement;
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > DRAG_PX) return;
      down = null;
      const rect = element.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      camera.updateMatrixWorld();
      const m = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
      let best: { layer: StarLayer; row: number; d2: number } | null = null;
      for (const layer of current.current) {
        if (!layer.onPick || (layer.opacity ?? 1) < 0.05) continue;
        const pos = layer.positions;
        for (let i = 0, row = 0; i < pos.length; i += 3, row += 1) {
          const x = pos[i];
          const y = pos[i + 1];
          const z = pos[i + 2];
          const w = m[3] * x + m[7] * y + m[11] * z + m[15];
          if (w <= 0) continue; // behind the camera
          const sx = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) * 0.5 * rect.width;
          const sy = (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5 * rect.height;
          const d2 = (sx - px) ** 2 + (sy - py) ** 2;
          if (d2 <= PICK_PX * PICK_PX && (!best || d2 < best.d2)) best = { layer, row, d2 };
        }
      }
      if (best) best.layer.onPick!(best.row);
    };
    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointerup", onUp);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointerup", onUp);
    };
  }, [gl, camera]);

  return null;
}

/**
 * A layer of star points. In the region regime (S64, T5) each star takes the clouds' transmission itself, behind
 * the clouds' front only (region.ts `patchPointsForRegion`, an `onBeforeCompile` patch on the points material: the
 * smallest change that does it - the material's sprite, alpha test, size, vertex colours and blending stay three's
 * own, and a ShaderMaterial would re-write all of them), drawn after the region's multiply quad so the quad no
 * longer dims them. Without a region in the scene the order and every colour are as before.
 */
function Stars({ layer, additive, psf, spriteSize }: { layer: StarLayer; additive: boolean; psf: SpritePsf | null; spriteSize: number }) {
  const opacity = layer.opacity ?? 1;
  const points = useRef<Points>(null);
  const region = useMemo(() => {
    const uniforms: PointsRegionUniforms = { regionTransmission: { value: null }, regionOn: { value: false } };
    return { uniforms, onBeforeCompile: (shader: Parameters<typeof patchPointsForRegion>[0]) => patchPointsForRegion(shader, uniforms) };
  }, []);
  // Each frame, before the scene is sorted: the region volume's transmission texture if one is in the scene.
  useFrame(({ scene }) => {
    const texture = scene.userData[REGION_TRANSMISSION_KEY] ?? null;
    region.uniforms.regionTransmission.value = texture;
    region.uniforms.regionOn.value = texture !== null;
    if (points.current) points.current.renderOrder = texture !== null ? REGION_ORDER.points : POINTS_ORDER_WITHOUT_REGION;
  });
  return (
    // No pointer handlers: picking is the Picker's, in screen space.
    <points ref={points} visible={opacity > 0.01}>
      <bufferGeometry key={layer.positions.length}>
        <bufferAttribute attach="attributes-position" args={[layer.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[layer.colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        map={psf?.texture ?? psfTexture()} // RENDER_PLAN R2: a point spread function, not a square
        alphaTest={psf?.alphaTest ?? 0.01}
        // A star is a point at any distance, so its sprite keeps one size on screen: the PSF's wings
        // need about this many pixels for its bright core to stay near two.
        size={psf?.size ?? spriteSize}
        sizeAttenuation={false}
        // Field colours blend normally: overlapping stars adding up to white would paint a colour
        // the field declaration never gave (design brief §3). Radiance adds, because light does.
        blending={additive ? AdditiveBlending : NormalBlending}
        transparent
        opacity={opacity}
        depthWrite={false}
        onBeforeCompile={region.onBeforeCompile}
      />
    </points>
  );
}

/**
 * Where a preset stands: 2.4 framing radii away at 45°, and as many times further through another lens as
 * that lens needs to show the same width (capture.ts lensScale).
 */
function cameraFor(preset: Preset, reach: number, fov: number): [number, number, number] {
  const d = reach * 2.4 * lensScale(fov);
  if (preset === "face-on") return [0, d, 0.0001]; // looking down -y; the offset keeps "up" defined
  if (preset === "edge-on") return [0, 0, d];
  return [0, d * 0.55, d * 0.85];
}
