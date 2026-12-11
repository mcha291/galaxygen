import { X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import {
  type BlackbodyTable,
  type Census,
  type FieldsPayload,
  type Frame,
  type Query,
  type Sample,
  STAR_SAMPLE,
  type WhitePoint,
  loadBlackbody,
  loadBrightTable,
  loadBrightCounts,
  loadBrightTiles,
  loadClouds,
  loadArrays,
  loadClusters,
  loadRegion,
} from "../api";
import { CellOutlines, CloudMarkers } from "./ComponentLayers";
import { CLOUD_COLUMNS, type DustPaintShown, WHERE_LEVEL, agesOf, brightestLayers, cloudColors, diagnosticOn, dustRamp, fieldLayers, marchWanted, publishedRingEdges, rowsInWindow } from "./components";
import { SETTLE_MS, useLoad } from "../useLoad";
import { formatNumber } from "../workflow/logic";
import { type Template, pinWords, switcherItems, templateLabel } from "../workflow/templates";
import { DEFAULT_FOV } from "./capture";
import type { CameraLink } from "./cameraLink";
import { CameraLinkProbe } from "./CameraLinkProbe";
import { RenderCaption } from "./PictureBeside";
import { compareCaption } from "./compare";
import { PHOTOMETRIC, photometricColors, responseColors, starColors } from "./colors";
import { Exposure } from "./Exposure";
import { FieldLegend } from "./FieldLegend";
import { wholeDiscOf } from "./fieldLoads";
import { type AgePart, FieldVolume, LIGHT_PER_LSUN_PC2, type MarchStats } from "./FieldVolume";
import { fluxOf } from "./flux";
import { FluxPoints, type PointDust } from "./FluxPoints";
import { knotExtentColumn, knotsGain as knotsGainOf, knotsOf, undrawnShare } from "./knots";
import { CLUSTER_SUMMARY, STAR_SUMMARY, type SummaryRow, summaryRows } from "./summary";
import { PHYSICS_ONLY } from "./layer";
import { levelFor } from "./region";
import { RegionVolume } from "./RegionVolume";
import { FILTER_SETS, FILTER_SET_NAMES, type FilterSetName, curvesOf } from "./filters";
import { instrumentPsf, usePhysicalPsf, viewOptics } from "./psf";
import { footprint } from "./frustum";
import { type BrightTable, type CellCounts, CountRows, TileCache, type TilesFrame, cellsIn, cellsToFetch, covers, frustumWeights, levelCounts, ofGalaxy, pickThreshold, shownTable, tilesFrame, weighted } from "./brightTiles";
import { GalaxyView, type Preset, type StarLayer, type ViewState } from "./GalaxyView";
import { extent, toScene } from "./positions";
import { REGIME_KPC, regimeWeights, regionAround, regionSampleSize, starsInWindow } from "./regimes";
import { LOOK_SUSPENDED_WHAT, TUNING_CONTROLS, type Tuning, drawnLook, drawnTuning, heldTemplate, loadTuning, lookDefaultsFor, lookSuspended, lookSwitchedByTuning, saveTuning } from "./tuning";
import {
  type IllContext,
  type Look,
  createRuntime,
  features as illFeatures,
  illArrays,
  illContextFor,
  ILL_SETTLE_MS,
  illEffective,
  illSeeded,
  illStale,
  knotsReplaced,
  paramsOf,
  releaseRuntime,
  stepRuntime,
  withIllReroll,
} from "./illustrative";
import { illMeasure, illNow } from "./illustrative/feature";
import { illArrivals, illJobsPending, illMapFailure, setIllDrawnFor, setIllViewPending, subscribeIll } from "./illustrative/illMapClient";
import { grade as gradeFeature, gradeUniforms } from "./illustrative/grade";
import { base as baseFeature, regionExtinction } from "./illustrative/base";
import { framing as framingFeature, standRoll, standScale, standTilt, standTurn, tiltedInclination } from "./illustrative/framing";
import { sampleOpacity, speckle as speckleFeature } from "./illustrative/speckle";
import { TuningPanel, useDebounced } from "./TuningPanel";
import { ZOOM_SPAN, scaleBar } from "./zoom";
import { regimePlace } from "./drawerLayout";
import { dropRows, starLoads } from "./regionStars";
import { type Column, DataTable } from "../ui/DataTable";
import { IconButton } from "../ui/IconButton";
import { StatusDot, type StatusTone } from "../ui/StatusDot";
import styles from "./GalaxyTab.module.css";

// The picked object's published numbers (T17, S84): the design system's DataTable at the telemetry density.
const PICKED_COLUMNS: Column<SummaryRow>[] = [
  { key: "label", label: "Quantity", muted: true, wrap: true },
  { key: "value", label: "Value", mono: true, align: "right", width: "58%" },
];
// The regime caption's StatusDot, as the mockup tones it (Galaxygen.dc.html regimeTone): the field idle, the sampled
// points the accent, the stars nominal; the star-first mode draws stars.
const REGIME_TONES: StatusTone[] = ["idle", "accent", "nominal"];

// The regime caption's class by where it stands: left of the edit drawer while that is open (S82, #190).
const regimeClass = {
  home: styles.regime,
  besideDrawer: `${styles.regime} ${styles.besideDrawer}`,
  besideDrawerHalf: `${styles.regime} ${styles.besideDrawerHalf}`,
};

interface Props {
  meta: FieldsPayload;
  sample: Sample;
  fields: string[];
  field: string;
  onField(name: string): void;
  exposure: number;
  onExposure(stops: number): void;
  query: Query;
  /** One of the three stands, or null: the view stands at the template's own camera (D213 ruling 5). */
  preset: Preset | null;
  onPreset(p: Preset | null): void;
  /** "Edit galaxy" (V9, S68): open or close the edit panel over this view. Changes nothing until its Generate. */
  onEdit(): void;
  /** The edit panel is open. */
  editing?: boolean;
  /** The filter set the galaxy is seen through: the app's since S54, because a template brings its own. */
  filterSet: FilterSetName;
  onFilterSet(name: FilterSetName): void;
  /** The templates `/api/templates` publishes (S54, D213); none where the API has none, and then no switcher. */
  templates: Template[];
  /** The template the galaxy is, or was edited from. Its camera, lens and filter set are the view's. */
  template: Template | null;
  edited: boolean;
  /** Choose a template: regenerate at its inputs and stand at its camera. */
  onTemplate(name: string): void;
  /** Counts the landings on a template: a new count is a fresh camera at the template's stand. */
  selection: number;
  /**
   * The camera drawn (S82, #188): while a landing's swap is under way, the previous landing's - its count, its preset and
   * its template's stand and lens - so the previous picture stays on its canvas until the template's answers are in;
   * then the landing's own. Absent, the live ones (`selection`, `preset`, `template`).
   */
  camera?: { selection: number; preset: Preset | null; template: Template | null };
  /**
   * The comparison view (T16, S83): which part of the stage this view takes - the whole (the default, and the only one
   * with the comparison off), the left of the two panes (the galaxy shown, with the panel) or the right (a second
   * galaxy: no panel, no regime caption; the bar above it is ComparePane's).
   */
  pane?: "whole" | "left" | "right";
  /** The comparison's switch in the panel: whether it is on, and turning it. */
  compare?: { on: boolean; onToggle(): void };
  /** The two panes' one camera (cameraLink.ts): the left pane leads, the right follows. Absent with the comparison off. */
  link?: CameraLink | null;
  /** The rendering mode, where the comparison holds it (the right pane takes the left's); absent, the view's own. */
  mode?: Mode;
  /** Told of the view's mode as it changes (the comparison reads the left pane's). */
  onMode?(mode: Mode): void;
  /** The framing radius the camera's zoom range is made from, kpc: the left pane's, so the two ranges are one. */
  frame?: number;
  /** Told of where the view stands as it moves (the comparison's picture is drawn at the left pane's scale). */
  onViewState?(view: ViewState | null): void;
  /** What the caption calls the galaxy (the right pane's: a template, the draft); absent, the template's label. */
  label?: string;
  /**
   * "Physics only" (S55, D214: invariant I5): the galaxy drawn from the physics model alone, the randomness layer
   * off. The app's, so it outlives this tab; `query` above already carries it (`layer=off`, added in one place,
   * App.tsx), so every loader here and below sends it without knowing of it. Display state, not an input.
   */
  physicsOnly: boolean;
  onPhysicsOnly(on: boolean): void;
  /**
   * The look (S105, D275): "physical", the viewer as it stood at S104, or "illustrative", the display-only layer tuned to
   * the goal pictures (illustrative/). The app's, per browser; absent, physical (the comparison's right pane).
   */
  look?: Look;
  onLook?(look: Look): void;
}

/** What the look's switch says of itself (S105, D275). */
const ILLUSTRATIVE_WHAT =
  "The illustrative look: display-only structure, colour and parameters of the viewer's own, tuned to the goal pictures - a grade, " +
  "the field's edge softened, the framing, the sample's speckle hidden, and the layer's features (the Tuning panel's Illustrative group). " +
  "Not the model: released, the physical look, every feature a published field or the model's synthetic layer.";

/** What the "physics only" switch says of itself. */
const PHYSICS_ONLY_WHAT =
  "Draw the physics model alone, the randomness layer off: no arm, bar or gas-ridge placement round a ring (the three azimuthal fields are 1), " +
  "the censuses placed uniformly round each ring, and every cloud smooth inside. Each ring's totals are the same - mass, light, dust, star formation, " +
  "expected counts - so this is the galaxy the acceptance rows are judged on. A display setting, not an input: the run hash and the template are unchanged.";

/** A thumbnail that is not there (a template with no capture yet) leaves its button with the label alone. */
const hideMissing = (e: { currentTarget: HTMLImageElement }) => {
  e.currentTarget.style.display = "none";
};

const SHORT: Record<string, string> = {
  star_metallicity: "[Fe/H]",
  star_alpha: "[α/Fe]",
  star_age: "age",
  star_population: "pop",
  star_mass: "mass",
  star_birth_radius: "R_birth",
  star_temperature: "T_eff",
  star_luminosity: "L",
  [PHOTOMETRIC]: "light",
};

/** The largest sample a region is materialised at (the API's own ceiling is 5 × 10⁶). */
const REGION_MAX_STARS = 1_000_000;
/** About how many stars a close view asks for: dense, and still quick to draw and to send. */
const REGION_TARGET_STARS = 60_000;
/** The framing radius of the view, kpc: most of the disc's light. */
const DISC_RADIUS = 20;

const REGIMES = [
  { key: "field", label: "field", name: "Field", what: "The galaxy's light, integrated along every line of sight through the published fields." },
  { key: "sampled", label: "sampled", name: "Sampled points", what: "The whole-galaxy star sample over the field." },
  { key: "stars", label: "stars", name: "Stars", what: "This region's own stars, materialised at a sample size scaled to the view." },
] as const;
// The stars regime at "region stars: catalogue" (S82, #172): the region's volumes with the star-first mode's points.
const REGION_CATALOGUE_WHAT = "This region's clouds, HII regions and shells, with the bright catalogue's stars at their own light.";
const REGION_STARS_WHAT = TUNING_CONTROLS.find((c) => c.key === "regionStars")?.about ?? "";

/** The view width, kpc, each regime button takes the camera to. */
const REGIME_VIEW_KPC = { field: 45, sampled: 12, stars: 2.5 } as const;

/**
 * The two ways the galaxy is rendered. The field mode is the design brief's three regimes above.
 * The star-first mode (S50, D208) draws what the model can name, on the field's own scale: every disc star
 * above one threshold in the level-0 cells in view (the bright catalogue by tiles since S64, V6: the threshold
 * the smallest at which the cells in view hold at most the point budget, in expectation) and every cluster
 * of the census, each a point of its own light through the filter set, over the field no point carries (the
 * render's remainder under that threshold). It replaces the "brightest" mode, whose stars were the brightest
 * of a number-drawn sample.
 */
export type Mode = "field" | "stars";
const MODES: { key: Mode; label: string; what: string }[] = [
  { key: "field", label: "field", what: "The field, the sample and a region's stars, handed over by zoom." },
  { key: "stars", label: "star-first", what: "Every disc star in the cells in view above one threshold a frame - the faintest the point budget allows - and every cluster, as points of their own light over the field no point carries." },
];
/**
 * How long the view must hold still before the star-first mode re-selects: a selection is under a second
 * warm (the server keeps the catalogue's cells), and each new threshold asks the field's remainder again.
 */
const BRIGHT_SETTLE_MS = 250;
/** A layer that is picked and not drawn by the view's own sprites carries no colours. */
const NO_COLORS = new Float32Array(0);
/** The point budget slider's range, decades: 10² to 10⁵ stars expected in the cells in view, logarithmic. */
const BRIGHTEST_DECADES = { lo: 2, hi: 5 };
/** The star-first mode's component switches (D205, D208), each a tuning value: the picture's four on by default, the diagnostics off. */
const COMPONENT_SWITCHES: { key: "compPoints" | "compStars" | "compGas" | "compDust" | "compClouds" | "compCells"; label: string; what: string }[] = [
  { key: "compPoints", label: "stars", what: "Every disc star in the cells in view above the frame's threshold and every cluster, as points of their own light on the field's scale. Off draws the whole starlight as a volume" },
  { key: "compStars", label: "starlight", what: "The starlight no point carries (all of it while the stars are off) and the bulge, as the volume the model publishes light for" },
  { key: "compGas", label: "ionized gas", what: "The HII regions' layer and the diffuse gas's layer, with their lines, as the field draws them" },
  { key: "compDust", label: "dust", what: "The dust: as it acts (extinction, scattered and thermal light) or where it is (a diagnostic)" },
  { key: "compClouds", label: "molecular clouds", what: "The cloud census as markers sized by cloud_size, painted by cloud_mass's ramp (a diagnostic)" },
  { key: "compCells", label: "cell outlines", what: "The level-0 cells, 32 rings by 32 sectors, the volumes the catalogues are drawn in (a diagnostic)" },
];
/**
 * The "clouds as extinction" switch's tooltip (S64, V6): the rule and the share, and that off keeps the share.
 */
const CLOUDS_EXTINCTION_WHAT =
  "The molecular clouds' own dust as a layer of opacity in the clouds' layer (cloud_layer_height): each cloud's " +
  "face-on A_V from /api/clouds' cloud_dust_extinction_v, rasterised conserving its A_V x area. The diffuse dust is " +
  "the ring's depth x dust_placement x dust_diffuse_share - the share of the ring's dust its realised clouds do not " +
  "hold (/api/render's clouds entry). Off draws no clouds' layer; the diffuse dust stays reduced by the share (the " +
  "share is the model's, the switch is display), so off shows the dust without what the clouds hold";
/**
 * The knots' switch (S64, V6, R5): the rule, from the clusters header where it has come (knots.rule), and what off does.
 */
const KNOTS_WHAT =
  "The HII regions as knots at galaxy scale (the field mode above the region regime): each cluster's region a point of " +
  "its own lines through the filter set (/api/clusters' line_response), drawn as its sphere of hii_radius in projection " +
  "once that reaches a quarter of a pixel, dimmed by the dust in front of its centre as the points are. The field's HII " +
  "layers give way cell by cell: ";
const KNOTS_OFF = ". Off draws the field's HII layers whole and no knot";
/** The clusters' radius switch (S64, V6, R7; T6): what it draws and where it shows. */
const CLUSTER_RADIUS_WHAT =
  "In the star-first mode, a cluster drawn as a Plummer sphere of its half-mass radius (a = r_h / 1.305) once 2 r_h fills " +
  "a pixel, its light the same as the point's, in place of the instrument's sprite. No cluster is that large at galaxy " +
  "scale: it shows below about 1 kpc across (the median cluster) to 6 kpc (the largest)";
/** The field mode's age switches (S63, D223): each part's tuning value. */
const AGE_SWITCH = { young: "ageYoung", middle: "ageMiddle", old: "ageOld" } as const;
const DUST_READINGS:{ key: "acts" | "where"; label: string; what: string }[] = [
  { key: "acts", label: "as it acts", what: "Extinction of what lies behind it, and its scattered and thermal light: the physical picture" },
  { key: "where", label: "where it is", what: "A diagnostic: its optical depth along each line of sight drawn as light through a declared ramp, normalised to its peak face-on depth, dimming nothing" },
];
const brightestOf = (slider: number) => Math.round(10 ** (BRIGHTEST_DECADES.lo + ((BRIGHTEST_DECADES.hi - BRIGHTEST_DECADES.lo) * slider) / 1000));

/**
 * The zoom slider position that makes the view `width` kpc across. The slider is linear in
 * log distance over GalaxyView's range (zoom.ts zoomRange: a factor of ZOOM_SPAN through any lens) and the
 * width is proportional to distance, so it is a shift from where the view is now.
 */
function zoomForWidth(view: ViewState, width: number): number {
  return Math.min(1, Math.max(0, view.zoom - Math.log(width / view.across) / Math.log(ZOOM_SPAN)));
}

function colorsFor(
  meta: FieldsPayload,
  sample: Sample,
  field: string,
  exposure: number,
  table: BlackbodyTable | null = null,
  pointGain = 1,
): Float32Array | null {
  try {
    return field === PHOTOMETRIC ? photometricColors(meta, sample.columns, exposure, table, pointGain) : starColors(meta, sample.columns, field);
  } catch {
    return null; // the fields for a just-switched model have not arrived yet
  }
}

function positionsOf(sample: Sample): Float32Array {
  const c = sample.columns as Record<string, ArrayLike<number>>;
  return toScene(c.star_radius, c.star_azimuth, c.star_height);
}

/**
 * The finished galaxy in its three regimes (design brief §3), handed over by zoom: the field
 * for the whole galaxy, the sample as it fills the view, and a region's own stars close up.
 */
export function GalaxyTab({
  meta,
  sample,
  fields,
  field: chosen,
  onField,
  exposure,
  onExposure,
  query,
  preset,
  onPreset,
  onEdit,
  editing = false,
  filterSet,
  onFilterSet: setFilterSet,
  templates,
  template,
  edited,
  onTemplate,
  selection,
  camera,
  pane = "whole",
  compare,
  link = null,
  mode: heldMode,
  onMode,
  frame,
  onViewState,
  label,
  physicsOnly,
  onPhysicsOnly,
  look: storedLook = "physical",
  onLook,
}: Props) {
  // S108 (the lead's ruling): "physics only" draws the physical look whatever look is stored (tuning.ts drawnLook) -
  // nothing of the illustrative layer runs, its tuning the physical look's own - and the stored look is kept.
  const viewLook = drawnLook(storedLook, physicsOnly);
  const lookHeldBack = lookSuspended(storedLook, physicsOnly);
  // The camera drawn (#188): the previous landing's while a landing's swap is under way, else the live one.
  const drawn = camera ?? { selection, preset, template };
  // The zoom slider's ask belongs to the camera it was made of: a template chosen or a preset pressed is a fresh
  // camera at its own stand, and an ask made of the one before it must not move it (it did, for the presets,
  // until S54: the slider's last position outlived the camera).
  const cameraKey = `${drawn.selection}:${drawn.preset}`;
  const [zoomAsk, setZoomAsk] = useState<{ of: string; zoom: number } | null>(null);
  const zoom = zoomAsk?.of === cameraKey ? zoomAsk.zoom : undefined;
  const setZoom = (value: number) => setZoomAsk({ of: cameraKey, zoom: value });
  const [view, setView] = useState<ViewState | null>(null);
  const [ownMode, setMode] = useState<Mode>("field");
  // The comparison's right pane draws in the left pane's mode (T16, S83); every other view in its own.
  const mode = heldMode ?? ownMode;
  useEffect(() => onMode?.(mode), [mode, onMode]);
  useEffect(() => onViewState?.(view), [view, onViewState]);
  // The comparison's panes (T16, S83): the panel and the regime caption are the left pane's (or the whole stage's).
  const solo = pane !== "right";
  // Why the region's clouds are drawn smooth inside, where it is not the switch's doing (RegionVolume, S55).
  const [interiorNote, setInteriorNote] = useState<string | null>(null);
  // The template's camera and lens (D213 ruling 5): the view stands there while no preset is chosen, and keeps
  // the lens under a preset. Without templates (an API from before S54) the presets and the 45° lens, as before.
  const fov = drawn.template?.camera.fov_deg ?? DEFAULT_FOV;
  const stands = switcherItems(templates, template?.name ?? null, edited, import.meta.env.BASE_URL);
  // The Tuning panel's display choices (D199): a UI preference kept in localStorage, today's values by default. Since
  // S67 (D227 R4) per template: each has its own defaults (tuning.ts defaultsFor) and its own stored choices, read
  // again when another template is landed on.
  const templateName = template?.name ?? null;
  // Since S105 (D275) per look as well: the physical look's key is the one of before, the illustrative look's its own.
  const [tuningState, setTuningState] = useState<{ of: string | null; look: Look; t: Tuning }>(() => ({ of: templateName, look: viewLook, t: loadTuning(undefined, templateName, viewLook) }));
  if (tuningState.of !== templateName || tuningState.look !== viewLook) setTuningState({ of: templateName, look: viewLook, t: loadTuning(undefined, templateName, viewLook) });
  const tuning = tuningState.t;
  const tuningDefaults = useMemo(() => lookDefaultsFor(templateName, viewLook), [templateName, viewLook]);
  // A pasted combination may name the other look (S105): kept under that look's key, and the look switched to it.
  const setTuning = (t: Tuning, forLook: Look = viewLook) => {
    setTuningState({ of: templateName, look: forLook, t });
    saveTuning(t, undefined, templateName, forLook);
    // S108 review: under physics only a slider moved on the drawn physical look no longer switches the stored look.
    const switched = lookSwitchedByTuning(forLook, viewLook, storedLook);
    if (switched) onLook?.(switched);
  };
  const illustrative = viewLook === "illustrative";
  // During a landing's hold (S82, #188's follow-up) the previous picture is drawn as it was: every value that only changes
  // how it is drawn is the drawn template's tuning (as stored for it), every value that keys a load the live template's
  // (tuning.ts drawnTuning, LOAD_TUNING_KEYS), so the landing's loads go out as they would without the hold. Outside a
  // hold `look` is `tuning` itself. The panel and the switches edit the live template's, as before.
  const held = heldTemplate({ selection: drawn.selection, name: drawn.template?.name ?? null }, { selection, name: templateName });
  const heldTuning = useMemo(() => (held !== null ? loadTuning(undefined, held, viewLook) : null), [held, viewLook]);
  const look = drawnTuning(tuning, heldTuning);
  // A new step count re-marches the view (two uniforms since S78, T29) and a new white point asks the model again: both wait for the slider to settle.
  // During a hold the drawn template's steps, at once: it is the step count the picture on screen was marched with.
  const liveSteps = useDebounced(tuning.steps, 300);
  const steps = heldTuning ? heldTuning.steps : liveSteps;
  const whiteKelvin = useDebounced(tuning.whiteKelvin, 400);
  const fieldTuning = { ...look, steps, whiteKelvin };
  const marchStats = useRef<MarchStats>({ width: 0, height: 0, ms: 0 }).current;
  // The field mode's starlight by age (S63, D223): the parts the render carries, told by the field volume, and
  // their switches. Null until a render carries them: the stellar layer is then `stars`, whole, and no switch shows.
  const [ageParts, setAgeParts] = useState<AgePart[] | null>(null);
  const pointGain = look.pointGain;
  // The filter set's blackbody table (S42, P6): stars and clusters are drawn through the same curves as the field.
  const blackbodyKey = JSON.stringify([filterSet, whiteKelvin]);
  const blackbodyTable = useLoad<BlackbodyTable>(blackbodyKey, (signal) => loadBlackbody(curvesOf(filterSet), whiteKelvin, signal)).value ?? null;
  // A named instrument's filter set brings its point spread function to the stars (S42).
  const spritePsf = useMemo(() => instrumentPsf(FILTER_SETS[filterSet]), [filterSet]);
  // T9, the physical reading (S67, D227 R1-R3): where the template carries its instrument with a distance and the view's
  // filter set is that instrument's own, a point is the telescope's image of a point at its physical size (the obscured
  // Airy, or with the spikes' switch the full pupil's), in place of the sprite. Elsewhere - the Milky Way, an artist's
  // impression with no instrument, or another filter set - the sprite stays the display choice it was (R2). The
  // instrument's own set is the one it names (S67, D227 T1: NGC 4414 opens on RGB, its instrument still WFC3's). Since
  // S83 (T11) a set carrying its own optics (JWST's NIRCam) is drawn physically at any template with a distance (psf.ts
  // viewOptics).
  const optics = useMemo(() => {
    const ownSet = template ? (template.instrument.filters ?? template.filters) : null;
    return viewOptics(template?.instrument, ownSet ? FILTER_SETS[ownSet] : null, FILTER_SETS[filterSet]);
  }, [template, filterSet]);
  // Built in the PSF table worker since S82 (#178 ii): the last table drawn until the new one arrives. The switch is the
  // drawn template's during a landing's hold (`look`, #188's follow-up).
  const physical = usePhysicalPsf(FILTER_SETS[filterSet], optics, look.spikes);
  const [brightestSlider, setBrightestSlider] = useState(500);
  const brightestN = brightestOf(brightestSlider);
  // A column some models lack ([α/Fe] is the advanced chemistry's) offers no chip where the
  // sample has none, and a choice the current model cannot paint falls back to light.
  const paintable = fields.filter((f) => f === PHOTOMETRIC || f in sample.columns);
  const field = paintable.includes(chosen) ? chosen : PHOTOMETRIC;
  const decl = meta.fields.find((f) => f.name === field);
  const bar = view ? scaleBar(view.pxPerKpc) : null;
  const weights = regimeWeights(view?.across ?? REGIME_KPC.field * 2, tuning.fieldFloor);
  const regime = REGIMES.find((r) => r.key === weights.active)!;

  // The stars regime: the window around where the view looks, at a sample size scaled to it.
  const area = mode === "field" && view && weights.stars > 0 ? regionAround(view.target[0], view.target[2], view.across * 0.75) : null;
  // Which star layers are asked and drawn (S82, #172; regionStars.ts): in the region regime the star-first mode's points
  // at "catalogue" (the default), V3's sample and its display-colour clusters at "sampled"; the region's volumes at both.
  const loads = starLoads(mode, tuning.regionStars, tuning.compPoints, area !== null);
  // The field mode's region regime drawing the star-first points: its footprint, tiles and threshold are read as there.
  const zoomPoints = mode === "field" && loads.points;
  const inWindow = useMemo(() => {
    if (!area) return 0;
    const c = sample.columns as Record<string, ArrayLike<number>>;
    return starsInWindow(c.star_radius, c.star_azimuth, area);
  }, [sample, area?.r_min, area?.r_max, area?.phi_min, area?.phi_max]); // eslint-disable-line react-hooks/exhaustive-deps
  const regionStars = area ? regionSampleSize(STAR_SAMPLE, inWindow, REGION_TARGET_STARS, REGION_MAX_STARS) : 0;
  const regionKey = area && loads.sampled ? JSON.stringify([area, regionStars, query]) : null;
  // Keyed on the view (a zoom mounts it mid-drag): its first key settles too (S78, useLoad's firstAtOnce). The camera's
  // load: moved during a swap, it holds none (S82, #187; useLoad's `view`).
  const areaView = area ? JSON.stringify(area) : null;
  const region = useLoad<Sample>(regionKey, (signal) => loadRegion(area!, regionStars, query, signal), SETTLE_MS, undefined, false, { view: areaView });
  const detail = region.value && regionKey ? region.value : null;
  // The region's clusters (V3's volume, V4's points, S41): loaded once at the level the view asks for.
  const level = area && view ? levelFor(view.across) : 0;
  // At "sampled" the census is asked through the shown filter set at the white point, as the star-first mode asks it
  // (S91, T2 / #114): each cluster's `response` is what its point is drawn by. At "catalogue" only RegionVolume reads it.
  const clustersLight = loads.sampled ? { curves: curvesOf(filterSet), white: whiteKelvin } : undefined;
  const clustersKey = area ? JSON.stringify([area, level, query, loads.sampled ? [filterSet, whiteKelvin] : null]) : null;
  const regionClusters =
    useLoad<Census>(clustersKey, (signal) => loadClusters({ ...area!, level }, query, signal, clustersLight), SETTLE_MS, undefined, false, { view: areaView }).value ?? null;
  // V3's display-colour cluster points (the sampled reading's); RegionVolume reads the census at both positions.
  const shownClusters = area && loads.sampled && regionClusters ? regionClusters : null;
  const clusterPositions = useMemo(() => {
    if (!shownClusters) return null;
    const c = shownClusters.columns as Record<string, ArrayLike<number>>;
    return c.cluster_radius ? toScene(c.cluster_radius, c.cluster_azimuth, c.cluster_height) : null;
  }, [shownClusters]);
  // Each cluster's own band light through the set over the white point's (S91, T2 / #114: fluxOf, the star-first
  // points' reading), on the sampled stars' display scale - not the blackbody share of its bolometric light, which
  // painted the census 1.89 / 2.12 / 2.43 times its R / G / B light. No response or no white point draws none (B9).
  const clusterColors = useMemo(() => {
    if (!shownClusters) return null;
    const c = shownClusters.columns as Record<string, ArrayLike<number>>;
    if (!c.cluster_radius) return null;
    // S93 (T3 / #115): a dissolved cluster is not a point - its stars are the sample's (dropRows).
    return dropRows(responseColors(c.response, shownClusters.header.white?.response, c.cluster_radius.length, exposure, pointGain), c.cluster_bound, 2);
  }, [shownClusters, exposure, pointGain]);

  // The star-first mode (D208): the frustum's footprint, and the disc stars in it by tiles (S64, V6, R8): the footprint
  // resolved to level-0 cells, ONE threshold per frame picked from the API's table of expected counts per tile - the
  // smallest grid threshold at which the tiles in view hold at most the point budget (the N slider, a tuning value,
  // 10^3.5 by default as the N it was) - and each tile asked at it, held by (tile, threshold). The frustum cut is the
  // GPU's own clipping now (the route's view= is the tests'): a star in a tile in view and off the screen draws nothing,
  // and nothing else reads the points' set. Nothing is asked for while the star points are switched off (the footprint
  // still cuts the cloud census).
  // S65 (V6b, RULING_S65 R1): below the stars handover (REGIME_KPC.stars) the tiles are level-k cells, k the field
  // mode's own levelFor(across) - 1 for 1-4 kpc, 2 for 0.25-1, 3 below - cut from the whole table's level-0 layout by
  // the rule its per-cells header states (systems.cell_bounds); their counts are the API's for the cells in view
  // (table=1&cells=&level=), held per (galaxy, level, cell); the threshold is picked over them by the same rule. Above
  // 4 kpc levelFor is 0 and every request is S64's.
  const rMax = meta.grid.axes.R?.hi ?? DISC_RADIUS * 1.5;
  const R = meta.grid.axes.R;
  // The whole disc (fieldLoads.ts, S80: the window App asks the clouds' census ahead with is this one).
  const wholeDisc = wholeDiscOf(meta);
  const seen = (mode === "stars" || zoomPoints) && view ? footprint(view.camera.viewProjection, rMax) : null;
  const pointsOn = loads.points;
  const brightTableKey = pointsOn ? JSON.stringify(["brightTable", query]) : null;
  // S82 (#187): the counts, the tiles and the field's remainder follow the table's answer. Inside a swap they read it as
  // soon as it is held (`next`), and wait on the swap while it has not come (`settling`, their `after`), so the swap
  // publishes once with them in. The table itself is never drawn; outside a swap `next` is its value.
  // S95 (the review's C-2): each table carries the key it was asked for, so a failed or pending load of the shown key
  // never reads as the shown galaxy's (shownTable).
  const tableLoad = useLoad<BrightTable & { key: string }>(brightTableKey, (signal) =>
    loadBrightTable(query, signal).then((table) => ({ ...table, key: brightTableKey! })),
  );
  // S95 (Audit VI F-W-1, rule D1): the pick reads the shown galaxy's own table, nothing while it has not come - `next`
  // falls back to the last table drawn, the other template's after a switch, and its threshold went out for this one.
  const brightTable = shownTable(tableLoad, brightTableKey);
  const tileLevel = (mode === "stars" || zoomPoints) && view ? levelFor(view.across) : 0;
  // Where the camera's footprint stands, as the star-first loads read it: what moves them as the user moves (#187's
  // `view` - the camera's loads hold no swap once it has moved).
  const seenView = seen ? JSON.stringify([tileLevel, seen.r_min, seen.r_max, seen.phi_min, seen.phi_max]) : null;
  const tilesSeen = useMemo(
    () => (seen && brightTable ? cellsIn(seen, brightTable.layout, tileLevel) : null),
    [brightTable, tileLevel, seen?.r_min, seen?.r_max, seen?.phi_min, seen?.phi_max], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // What the user moves in the star-first loads (S76, D240 F3; the review's G3), not the answers (the counts, the stars'
  // layer) the keys also carry. The counts' key reads the cells in view, so their input is that set with its level and the
  // galaxy - a view report that moves no cell does not restart their settle. The tiles' key also reads the view projection
  // (frustumWeights -> tileK, tileFetch), so their input adds the view report itself, the point budget, the set and the
  // white: an orbit with the footprint pinned (the whole disc, or clamped at the rim) moves their key and their input
  // together, and the tiles wait the settle as the user moves. Null while the cells wait on the table's layout (an answer):
  // the input's first naming is then not a move of the user's (useLoad.ts InputClock).
  const countsGalaxy = JSON.stringify(query);
  const viewProjection = view?.camera.viewProjection;
  const countsInput = useMemo(
    () => (tilesSeen ? JSON.stringify([tileLevel, tilesSeen, countsGalaxy]) : null),
    [tilesSeen, tileLevel, countsGalaxy],
  );
  const tilesInput = useMemo(
    () => (countsInput === null ? null : JSON.stringify([countsInput, viewProjection ?? null, brightestN, filterSet, whiteKelvin])),
    [countsInput, viewProjection, brightestN, filterSet, whiteKelvin],
  );
  const countRows = useRef(new CountRows()).current;
  const countsKey = pointsOn && tilesSeen && tileLevel > 0 ? JSON.stringify(["brightCounts", tileLevel, tilesSeen, countsGalaxy]) : null;
  const levelLoad = useLoad<CellCounts>(
    countsKey,
    (signal) => levelCounts(countRows, countsGalaxy, tileLevel, tilesSeen!, (cells, level, s) => loadBrightCounts(cells, level, query, s), signal),
    BRIGHT_SETTLE_MS,
    countsInput,
    false, // the cells in view: the camera may be moving as the mode opens (S78)
    { view: seenView, after: tileLevel > 0 && tableLoad.settling }, // below 4 kpc the cells follow the table's layout (#187)
  );
  // The counts the frame picks from: the whole table at level 0, the held rows at level k - and only once every cell
  // in view has its row (B9: no pick over a cell not held). Read as soon as a swap holds them (#187).
  const levelHeld = tileLevel > 0 && levelLoad.next ? countRows.at(countsGalaxy, tileLevel) : null;
  const tileCounts: BrightTable | CellCounts | null =
    tileLevel === 0 ? brightTable : levelHeld && tilesSeen && covers(levelHeld, tilesSeen) ? levelHeld : null;
  // The budget below the stars handover (S65, the lead's ruling on the zoomed footprint): each level-k cell's count
  // weighted by the share of the stars' layer (the render header's layers.stars, handed up by the field volume) inside
  // the frustum's height range, averaged over 3 x 3 points across the cell - the stars the camera can see, not every
  // star of every cell the footprint's +-3 kpc slab meets. A cell is asked when it expects at least one star in view
  // (below); the GPU clips the rest. Until a render has named the layer, and at level 0 (above 4 kpc, S64's frames),
  // every cell counts whole and is asked.
  const [starsLayer, setStarsLayer] = useState<number | null>(null);
  // The cell outlines' ring edges (S70, Audit V F-4-2): the model's published level-0 edges - /api/layer's
  // gas_fluctuation.edges (S73; the render header's before), handed up by the field volume, or the bright table's layout - never an even division of the
  // grid's extent. The edges are the grid's cells' (systems.cell_edges of its R axis), the same with the layer on or
  // off, so the last the render published is held for this grid while a layer-off render publishes none; until one
  // has come for this grid no outline is drawn.
  const gridKey = R ? `${R.lo},${R.hi},${R.n}` : "";
  const [heldRingEdges, setHeldRingEdges] = useState<{ grid: string; edges: number[] } | null>(null);
  const onRingEdges = useCallback((edges: number[] | null) => {
    if (edges) setHeldRingEdges({ grid: gridKey, edges });
  }, [gridKey]);
  const renderRingEdges = heldRingEdges && heldRingEdges.grid === gridKey ? heldRingEdges.edges : null;
  const tableRingEdges = tableLoad.next?.layout.ring_edges; // the grid's edges, the same for every galaxy on it
  const ringEdges = useMemo(() => publishedRingEdges(renderRingEdges, tableRingEdges), [renderRingEdges, tableRingEdges]);
  const pickCounts = useMemo(
    () =>
      tileCounts && tilesSeen && tileLevel > 0 && starsLayer && viewProjection && brightTable
        ? weighted(tileCounts, frustumWeights(tilesSeen, brightTable.layout, tileLevel, viewProjection, starsLayer))
        : tileCounts,
    [tileCounts, tilesSeen, tileLevel, starsLayer, viewProjection, brightTable],
  );
  const tileK = tilesSeen && pickCounts ? pickThreshold(pickCounts, tilesSeen, brightestN) : null;
  // The cells asked (the lead's ruling on the fetch): weighted, only those expected to show at least one star in view at
  // the threshold; the rule's loss - the expected stars in view in the cells skipped - is kept beside the threshold and
  // stated in the caption. Unweighted (level 0, or before the layer is named) every cell is asked, as S64.
  const tileFetch = useMemo(
    () =>
      tilesSeen && tileK != null && pickCounts && pickCounts !== tileCounts
        ? cellsToFetch(pickCounts as CellCounts, tilesSeen, tileK)
        : tilesSeen
          ? { fetch: tilesSeen, loss: 0, inView: Number.NaN }
          : null,
    [tilesSeen, tileK, pickCounts, tileCounts],
  );
  const tileCache = useRef(new TileCache()).current;
  const tileWhites = useRef(new Map<string, unknown>()).current;
  const tileGalaxy = JSON.stringify([filterSet, whiteKelvin, query]);
  const brightKey = pointsOn && tileFetch && tileK != null ? JSON.stringify([tileFetch.fetch, tileK, tileLevel, tileGalaxy]) : null;
  const brightLoad = useLoad<TilesFrame & { galaxy: string }>(
    brightKey,
    (signal) =>
      tilesFrame(
        tileCache, tileGalaxy, tileFetch!.fetch, tileK!, tileCounts!,
        (cells, l, s) => loadBrightTiles(cells, l, curvesOf(filterSet), whiteKelvin, query, s, tileLevel),
        tileWhites, signal, tileLevel,
      ).then((frame) => ({ ...frame, galaxy: countsGalaxy })), // S95 (F-W-1): which galaxy's threshold it holds
    BRIGHT_SETTLE_MS,
    tilesInput,
    false, // the tiles in view, likewise (S78)
    // the threshold follows the table, and below 4 kpc the counts (#187); the view projection moves the pick there
    { view: seenView === null ? null : JSON.stringify([seenView, viewProjection ?? null]), after: tableLoad.settling || levelLoad.settling },
  );
  const bright = pointsOn && brightLoad.value ? brightLoad.value : null;
  // The threshold the field's remainder is asked at (#187): the tiles' newest answer, held by a swap or published, and
  // whether the tiles still hold the swap - the march's render follows them. Outside a swap the drawn tiles' own.
  // S95 (F-W-1): only the shown galaxy's - the last galaxy's tiles, held over a switch, name another galaxy's threshold.
  const brightAsked = pointsOn ? ofGalaxy(brightLoad.next, countsGalaxy) : null;
  const lMinAsked = brightAsked ? brightAsked.header.threshold.l_min : null;
  const lMinAfter = pointsOn && brightLoad.settling;
  // The young population is the cluster census's (the bright catalogue holds no star under 20 Myr): every cluster
  // of the disc with its own light through the set, loaded once per set and query (about 13 000).
  // S64 (V6, R5): the same request serves the field mode's knots (each cluster's line_response beside its response).
  const knotsWanted = mode === "field" && tuning.knots;
  const starClustersKey = pointsOn || knotsWanted ? JSON.stringify(["clusters", filterSet, whiteKelvin, query]) : null;
  const starClusters = useLoad<Census>(starClustersKey, (signal) =>
    loadClusters(wholeDisc, query, signal, { curves: curvesOf(filterSet), white: whiteKelvin }),
  ).value;
  const clusterCensus = pointsOn && starClusters ? starClusters : null;
  // The field under the points is the light no point carries, above the luminosity the selection is complete to:
  // the bright header's own threshold, never the viewer's arithmetic (D5, D208). Without points, the whole of it.
  const lMin = bright ? bright.header.threshold.l_min : null;
  const brightPoints = useMemo(() => {
    if (!bright) return null;
    const c = bright.columns as Record<string, ArrayLike<number>>;
    if (!c.bright_star_radius) return null;
    const flux = fluxOf(c.response, (bright.header.white as WhitePoint | undefined)?.response, c.bright_star_radius.length);
    return flux ? { positions: toScene(c.bright_star_radius, c.bright_star_azimuth, c.bright_star_height), flux } : null;
  }, [bright]);
  const clusterPoints = useMemo(() => {
    if (!clusterCensus) return null;
    const c = clusterCensus.columns as Record<string, ArrayLike<number>>;
    if (!c.cluster_radius) return null;
    const flux = fluxOf(c.response, clusterCensus.header.white?.response, c.cluster_radius.length);
    // S64 (V6, R7): each cluster's half-mass radius, pc, for its Plummer profile once it fills a pixel.
    const extent = c.cluster_half_mass_radius ? Float32Array.from(c.cluster_half_mass_radius) : null;
    return flux ? { positions: toScene(c.cluster_radius, c.cluster_azimuth, c.cluster_height), flux, extent } : null;
  }, [clusterCensus]);
  // The HII regions as knots (S64, V6, R5-R6): in the field mode at galaxy scale - above the region regime, whose
  // resolved spheres are the regions there - every cluster's region a point of its own lines through the set, drawn as
  // its sphere of hii_radius in projection (S102, #232; sphere.ts), on the field's scale and at its weight; and in each level-0 cell the field's HII layers scaled
  // by the share of the cell's census not drawn (the clusters header's knots.rule), a cell naming none by the disc's:
  // all drawn, so 0 in every cell.
  const knotsCensus = knotsWanted && starClusters ? starClusters : null;
  const knotsHeader = knotsOf(knotsCensus);
  const knotsDrawn = knotsWanted && !area;
  const knotPoints = useMemo(() => {
    if (!knotsCensus || !knotsHeader) return null;
    const c = knotsCensus.columns as Record<string, ArrayLike<number>>;
    if (!c.cluster_radius || !c[knotsHeader.size]) return null;
    const flux = fluxOf(c[knotsHeader.column], knotsCensus.header.white?.response, c.cluster_radius.length);
    if (!flux) return null;
    return {
      positions: toScene(c.cluster_radius, c.cluster_azimuth, c.cluster_height),
      flux,
      // S102 (#232): the region's radius now, hii_radius (the Stromgren radius where an older answer names none).
      extent: Float32Array.from(c[knotExtentColumn(knotsHeader, c)]),
      share: { share: undrawnShare(c[knotsHeader.cell], c[knotsHeader.light], true, knotsHeader.layout), layout: knotsHeader.layout },
    };
  }, [knotsCensus, knotsHeader]);
  const knotsShown = knotsDrawn && knotPoints ? knotPoints : null;
  // One gain for the field and the points (D208): the field's per L☉/pc², its gain and the exposure's stops; the
  // point gain stays a display multiplier on the points (D199).
  // In the field mode's region regime (S82, #172) the points fade in over the handover at the region's weight, as V3's
  // sample did (1 below 2 kpc, so at the zoom stands the star-first mode's own gain).
  const pointsGain = LIGHT_PER_LSUN_PC2 * look.fieldGain * 2 ** exposure * pointGain * (zoomPoints ? weights.stars : 1);
  // The march's dust, handed up by the field volume for the segment to each point (T20): only as it acts.
  const [fieldDust, setFieldDust] = useState<PointDust | null>(null);
  // The extinction strength (S67, D228): the march's textures with every depth to a point at the slider; at 1 the same object.
  const strength = look.extinctionStrength;
  const scaledDust = useMemo(() => (fieldDust && strength !== 1 ? { ...fieldDust, depthScale: strength } : fieldDust), [fieldDust, strength]);
  // In the field mode's region regime (S82, #172) the field's march's dust, as it acts there, as the knots read it.
  const pointDust = mode === "stars" ? (look.compDust && look.dustReading === "acts" ? scaledDust : null) : zoomPoints ? scaledDust : null;
  // The knots' (S64): the field mode's march's dust, as it acts there; their gain the field's at its weight, times the
  // knots' intensity (S97, a display balance; 1 by default, the closure; FluxPoints' one gain reaches every pass).
  const knotDust = mode === "field" ? scaledDust : null;
  const knotsGain = knotsGainOf(LIGHT_PER_LSUN_PC2, look.fieldGain, exposure, weights.field, look.knotsIntensity);
  // The illustrative look (S105, D275; illustrative/index.ts): its parameters, the arrays its features name (one request,
  // asked only under the look and only if a feature names any), and its runtime - the GLSL and the uniform objects the
  // march and every point share, written when a parameter or the context moves. Under the physical look none exists.
  const illParams = look.ill;
  const illNames = useMemo(() => (illustrative ? illArrays() : []), [illustrative]);
  const illArraysKey = illustrative && illNames.length > 0 ? JSON.stringify(["illustrative", illNames, query]) : null;
  // S108: the frame stamped with the galaxy's reroll against its template's own seeds (index.ts withIllReroll).
  const illOwnSeeds = template?.inputs.seeds ?? null;
  const illFrame = useLoad<Frame>(illArraysKey, (signal) => loadArrays(illNames, query, signal).then((f) => withIllReroll(f, illOwnSeeds))).value ?? null;
  // S107 (rule D1): during a landing's hold the drawn galaxy's template, as its parameters (look.ill) and its arrays are,
  // so the map is built and drawn for the galaxy on screen; the new one's when the swap publishes it.
  const illTemplate = held ?? templateName;
  const illContext = useMemo<IllContext>(() => ({ template: illTemplate, frame: illFrame }), [illTemplate, illFrame]);
  // S105 fix R1, the debounce: a slider that only sets uniforms is drawn at once; one that reshapes a feature's map plane
  // (a rebuild of 0.1-2 s on the main thread) is drawn from the settled copy, so a drag costs one rebuild after it stops.
  // `illBuilt` moves after a runtime update, so the "rebuilding" mark (illPending) is read again once the build is done.
  const illSettled = useDebounced(illParams, ILL_SETTLE_MS, `${templateName}:${viewLook}:${held ?? ""}`);
  const illDrawn = useMemo(
    () => {
      if (!illustrative) return { ill: illParams, held: [] as string[] };
      const started = illNow();
      const e = illEffective(illParams, illSettled, illContext);
      illMeasure("effective", started);
      return e;
    },
    [illustrative, illParams, illSettled, illContext],
  );
  // S108: the layer's own seeds follow the generated galaxy (index.ts illSeeded; the same object for the template's own).
  const illDrawnParams = useMemo(() => illSeeded(illDrawn.ill, illContext), [illDrawn.ill, illContext]);
  // S106 (B4): the layers' context carries every feature's drawn parameters (IllContext.paramsOf), as the map builders' does.
  const illLayerContext = useMemo(() => illContextFor(illContext, illDrawnParams), [illContext, illDrawnParams]);
  const [illBuilt, setIllBuilt] = useState(0);
  // S107: made without the arrays (nothing is built here on this thread); the effect below asks the map worker for the
  // planes, and nothing of the map is drawn until they have arrived.
  const illRuntime = useMemo(() => (illustrative ? createRuntime(illDrawnParams, { ...illContext, frame: null }) : null), [illustrative]); // eslint-disable-line react-hooks/exhaustive-deps -- one per look; updated below
  // S107 (the sliders' stall): the map worker's arrivals (illMapClient.ts) and how many of its jobs are pending.
  const illArrived = useSyncExternalStore(subscribeIll, illArrivals, illArrivals);
  const illJobs = useSyncExternalStore(subscribeIll, illJobsPending, illJobsPending);
  // S107 fix F1: while the last map job failed (retried in a new worker, or rebuilt on this thread), the panel says so.
  const illFailure = useSyncExternalStore(subscribeIll, illMapFailure, illMapFailure);
  // S105 fix R5: the runtime torn down (the look left illustrative, or the view closed) frees the shared map and the
  // features' cached planes, so the physical look holds nothing of the layer; the next runtime builds them again.
  useLayoutEffect(() => {
    if (!illRuntime) return;
    return () => releaseRuntime(illRuntime);
  }, [illRuntime]);
  useLayoutEffect(() => {
    // S107 (rule D1): in the commit itself (a layout effect, as the release above), so no frame is drawn with another
    // galaxy's map over the field that commit draws.
    if (!illRuntime) return;
    // S107, the map contract (illMapClient.ts): where the runtime would build a plane for the parameters drawn now, the
    // map worker builds it and puts it in the features' caches; until it arrives (illArrived moves) the runtime keeps the
    // previous map and uniforms. A failed job keeps them too. Without a worker the runtime builds here, as before.
    const before = illRuntime.version;
    const started = illNow();
    // S116 (B2): the exposure's stops to the features' uniforms (lanes.ts inkExposure); no map's key reads it.
    stepRuntime(illRuntime, illDrawnParams, exposure === 0 ? illContext : { ...illContext, exposure });
    illMeasure("runtime", started);
    if (illRuntime.version !== before) setIllBuilt((n) => n + 1);
  }, [illRuntime, illDrawnParams, illContext, illArrived, exposure]);
  const illPending = useMemo(
    () => illustrative && (illDrawn.held.length > 0 || illJobs > 0 || illStale(illDrawnParams, illContext)),
    [illustrative, illDrawn, illDrawnParams, illContext, illBuilt, illJobs, illArrived], // eslint-disable-line react-hooks/exhaustive-deps -- illBuilt, illArrived: read again after a build
  );
  // The look capture's wait (e2e/look.spec.ts settle): the picture is not the parameters' until nothing is pending.
  useEffect(() => setIllViewPending(illPending), [illPending]);
  // The slider probe's check of rule D1 (e2e/ill/sliders.probe.ts): which galaxy the map drawn was built for, against
  // the galaxy whose field is drawn (in the commit itself, so no frame reads a stale pair). Nothing drawn reads it.
  const drawnTemplateName = drawn.template?.name ?? null;
  useLayoutEffect(() => {
    if (!illRuntime) return;
    setIllDrawnFor(() => {
      const tex = illRuntime.uniforms.illMapTex?.value as { userData?: { illPlanes?: (Uint8Array | null)[] } } | undefined;
      return { map: illRuntime.drawnFor?.template ?? null, mapDrawn: !!tex?.userData?.illPlanes?.some((p) => p), field: drawnTemplateName };
    });
    return () => setIllDrawnFor(null);
  }, [illRuntime, drawnTemplateName]);
  const gradeValues = useMemo(() => (illustrative ? gradeUniforms(paramsOf(gradeFeature, illParams), exposure) : null), [illustrative, illParams, exposure]);
  // The framing (framing.ts): the template stand's radius times the scale. A slider's move is settled first (a new stand
  // remakes the canvas); a landing or a look switched takes its own at once, so the canvas is made once at its stand.
  // The roll and the azimuth's turn ride with the scale, settled the same way ("scale,roll,turn").
  const framingParams = illustrative ? paramsOf(framingFeature, illParams) : null;
  // S108 (J3): the region regime's clouds under the illustrative look, their extinction taken to base.nearClouds (the
  // grade lifts their dark spheres into fog balls at the nucleus); the physical look's strength as it is.
  const regionClouds = regionExtinction(look.extinctionStrength, illustrative ? paramsOf(baseFeature, illParams) : null);
  const framingLive = framingParams
    ? `${standScale(framingParams)},${standRoll(framingParams)},${standTurn(framingParams)},${standTilt(framingParams)}`
    : "1,0,0,0";
  // S107 GL: keyed on the drawn galaxy's template (illTemplate, the held one during a landing's hold), as look.ill is.
  // Keyed on the live template it changed at the click, so the framing settled during the hold was the held galaxy's,
  // and at the swap the new galaxy's stand was drawn first with the old framing and 300 ms later with its own: two
  // canvases per landing from the Milky Way to NGC 4414, the first lost within a second, its programs compiled for nothing.
  const framingOf = `${illTemplate}:${viewLook}`;
  const [framingAt, setFramingAt] = useState({ of: framingOf, v: framingLive });
  useEffect(() => {
    if (framingAt.of === framingOf && framingAt.v === framingLive) return;
    const timer = setTimeout(() => setFramingAt({ of: framingOf, v: framingLive }), 300);
    return () => clearTimeout(timer);
  }, [framingAt, framingOf, framingLive]);
  const [framingScale, framingRoll, framingTurn, framingTilt] = (framingAt.of === framingOf ? framingAt.v : framingLive).split(",").map(Number);
  const templateStand = drawn.template?.camera ?? null;
  const viewStand =
    illustrative && templateStand
      ? {
          ...templateStand,
          radius_kpc: templateStand.radius_kpc * framingScale,
          azimuth_deg: (((templateStand.azimuth_deg + framingTurn) % 360) + 360) % 360,
          inclination_deg: tiltedInclination(templateStand.inclination_deg, framingTilt),
        }
      : templateStand;
  const viewRoll = illustrative ? framingRoll : 0;
  // The knots as the layers receive them: one object while the knots are the same (S107: the regions' layer rebuilt its
  // buffers - 6-10 ms - at every render of this tab while a new object was made for it each time).
  const illKnots = useMemo(() => (knotsShown ? { positions: knotsShown.positions, flux: knotsShown.flux, extent: knotsShown.extent } : null), [knotsShown]);
  // A feature that draws the HII regions its own way in place of the default knots (knots.ts, row 106).
  const knotsDefault = illustrative && knotsReplaced(illParams) ? null : knotsShown;
  // The points as drawn (the lead's second pass on R5; rule B1, a read-only copy): their scene positions and light per
  // channel, the bright catalogue's and the clusters', and the threshold and the tile rule's skipped expectation - for
  // the surface-brightness gate's per-ring reading of the points' draw. Since the fix pass (F3) also what FluxPoints
  // draws them with: their gain, the clusters' profile switch, and the instrument's table's grid where R1 applies - for
  // the GPU light check. It changes nothing drawn.
  const clusterProfile = look.clusterRadius ? 1 : 0;
  const starFieldGain = LIGHT_PER_LSUN_PC2 * look.fieldGain * 2 ** exposure;
  useEffect(() => {
    if (!solo) return; // the comparison's right pane: the probe reads the galaxy shown's points (T16, S83)
    const holder = window as unknown as Record<string, unknown>;
    const value = {
      bright: brightPoints,
      clusters: clusterPoints,
      lMin,
      tileLevel,
      fetch: tileFetch ? { loss: tileFetch.loss, inView: tileFetch.inView, asked: tileFetch.fetch.length, seen: tilesSeen?.length ?? 0 } : null,
      gain: pointsGain,
      // The star-first march's gain (FieldVolume's, at weight 1): the field's light on screen per L_sun/pc^2 (F7).
      fieldGain: starFieldGain,
      clusterProfile,
      physical: physical ? { cells: physical.cells, cellPc: physical.cellPc } : null,
    };
    holder.__galaxygenPointsShown = value;
    return () => {
      if (holder.__galaxygenPointsShown === value) delete holder.__galaxygenPointsShown;
    };
  }, [solo, brightPoints, clusterPoints, lMin, tileLevel, tileFetch, tilesSeen, pointsGain, starFieldGain, clusterProfile, physical]);
  // Each view's last march (T16, S83; rule B1, read-only), by pane - the whole stage's, or each of the comparison's two:
  // the frame-time measure's. It holds the object the Tuning panel reads; nothing is drawn or asked for it.
  useEffect(() => {
    const holder = window as unknown as Record<string, Record<string, MarchStats> | undefined>;
    const panes = (holder.__galaxygenMarches ??= {});
    panes[pane] = marchStats;
    return () => {
      if (panes[pane] === marchStats) delete panes[pane];
    };
  }, [pane, marchStats]);
  // What a click on a point opened (T23): the object's own published columns.
  const [picked, setPicked] = useState<{ title: string; rows: SummaryRow[] } | null>(null);
  const named = (columns: Record<string, ArrayLike<number | bigint>>, row: number, key: string) =>
    columns[key] ? Number(columns[key][row]).toLocaleString("en") : "—";
  const pickStar = (row: number) => {
    if (!bright) return;
    const c = bright.columns as Record<string, ArrayLike<number | bigint>>;
    // Its name at every tile level (S65): the finest cell's - the rows are named by level-3 cell and rank, the tile's
    // level a request's, never the star's (D190's three columns are the region's rows').
    setPicked({ title: `bright star · level 3, cell ${named(c, row, "cell")}, rank ${named(c, row, "rank")}`, rows: summaryRows(meta, bright.columns, row, STAR_SUMMARY) });
  };
  const pickCluster = (row: number) => {
    if (!clusterCensus) return;
    const c = clusterCensus.columns as Record<string, ArrayLike<number | bigint>>;
    setPicked({ title: `cluster · cell ${named(c, row, "cell")}, index ${named(c, row, "index")}`, rows: summaryRows(meta, clusterCensus.columns, row, CLUSTER_SUMMARY) });
  };

  // The star-first mode's component layers (D205, D208): the picture's four on by default, the diagnostics off.
  const marchOn = mode === "stars" && marchWanted(tuning);
  const ramp = useMemo(() => dustRamp(meta), [meta]);
  const [dustPaint, setDustPaint] = useState<DustPaintShown | null>(null);
  const marchLayers = brightestLayers(look, ramp);
  const diagnostic = mode === "stars" && diagnosticOn(look);
  // The whole disc's cloud census, loaded once per query (about 17 000 clouds), float32 (S64): cut to the footprint
  // here for the markers, and rasterised by the field's march into the clouds' layer of opacity (V6, "clouds as
  // extinction"). One request serves both.
  const cloudsWanted = (mode === "stars" && tuning.compClouds) || tuning.cloudsExtinction;
  const cloudsKey = cloudsWanted ? JSON.stringify(["clouds", "f4", query]) : null;
  const wholeClouds = useLoad<Census>(cloudsKey, (signal) => loadClouds(wholeDisc, query, signal, "f4")).value ?? null;
  const cloudCensus = mode === "stars" && tuning.compClouds ? wholeClouds : null;
  const extinctionClouds = tuning.cloudsExtinction ? wholeClouds : null;
  const cloudPaint = useMemo(() => {
    if (!cloudCensus || !CLOUD_COLUMNS.every((k) => k in cloudCensus.columns)) return null;
    try {
      return cloudColors(meta, cloudCensus.columns, look.cloudIntensity);
    } catch {
      return null; // a census from a just-switched model, before its declarations
    }
  }, [meta, cloudCensus, look.cloudIntensity]);
  const cloudLayer = useMemo(() => {
    if (!cloudCensus || !cloudPaint || !seen) return null;
    const c = cloudCensus.columns as Record<string, ArrayLike<number>>;
    const rows = rowsInWindow(c.cloud_radius, c.cloud_azimuth, seen);
    const of = (col: ArrayLike<number>) => Float64Array.from(rows, (i) => Number(col[i]));
    const colors = new Float32Array(rows.length * 4);
    rows.forEach((i, k) => colors.set(cloudPaint.subarray(4 * i, 4 * i + 4), 4 * k));
    return {
      positions: toScene(of(c.cloud_radius), of(c.cloud_azimuth), of(c.cloud_height)),
      sizes: Float32Array.from(rows, (i) => Number(c.cloud_size[i])),
      colors,
    };
  }, [cloudCensus, cloudPaint, seen?.r_min, seen?.r_max, seen?.phi_min, seen?.phi_max]); // eslint-disable-line react-hooks/exhaustive-deps
  const setComponent = (patch: Partial<Tuning>) => setTuning({ ...tuning, ...patch });

  const samplePositions = useMemo(() => positionsOf(sample), [sample]);
  const sampleColors = useMemo(() => colorsFor(meta, sample, field, exposure, blackbodyTable, pointGain), [meta, sample, field, exposure, blackbodyTable, pointGain]);
  const detailPositions = useMemo(() => (detail ? positionsOf(detail) : null), [detail]);
  // S93 (T3 / #115): at "sampled" the region sample's stars the cluster points carry draw nothing (the model's membership).
  const detailColors = useMemo(
    () => {
      if (!detail) return null;
      const colors = colorsFor(meta, detail, field, exposure, blackbodyTable, pointGain);
      // Only where the cluster points are drawn (the light, field === PHOTOMETRIC); a painted field shows every star.
      return field === PHOTOMETRIC ? dropRows(colors, (detail.columns as Record<string, ArrayLike<number>>).star_cluster_member, 1) : colors;
    },
    [meta, detail, field, exposure, blackbodyTable, pointGain],
  );
  // The framing radius comes from the sample in both modes, so the zoom slider means the same thing in each. The
  // comparison's right pane takes the left pane's (`frame`): one camera, one zoom range.
  const ownReach = useMemo(() => extent(samplePositions) || DISC_RADIUS, [samplePositions]);
  const reach = frame ?? ownReach;


  const layers: StarLayer[] = [];
  if (mode === "field") {
    // Drawn, not picked: clicking a star to open its planetary system was removed (D209); the system's
    // information will be shown another way.
    // The illustrative look's speckle (speckle.ts) multiplies the sample's opacity; the physical look's is the regime's weight.
    const sampledOpacity = illustrative ? weights.sampled * sampleOpacity(paramsOf(speckleFeature, illParams)) : weights.sampled;
    if (sampleColors) layers.push({ positions: samplePositions, colors: sampleColors, opacity: sampledOpacity });
    if (detail && detailPositions && detailColors && weights.stars > 0) {
      layers.push({ positions: detailPositions, colors: detailColors, opacity: weights.stars });
    }
    // Clusters as objects (V4, S41): each a point of the light its stars sum to, in the region regime.
    if (clusterPositions && clusterColors && weights.stars > 0 && field === PHOTOMETRIC) {
      layers.push({ positions: clusterPositions, colors: clusterColors, opacity: weights.stars });
    }
  }
  // The star-first mode's points are drawn by FluxPoints on the field's scale; the view only picks them.
  const pickable: StarLayer[] = [];
  if (brightPoints) pickable.push({ positions: brightPoints.positions, colors: NO_COLORS, onPick: pickStar });
  if (clusterPoints) pickable.push({ positions: clusterPoints.positions, colors: NO_COLORS, onPick: pickCluster });

  const shown = weights.active === "stars" && detail ? detail : sample;
  const current = MODES.find((m) => m.key === mode)!;
  // How far the camera stands from what it looks at, kpc: what a long lens changes and the width of view does not.
  const eyeDistance = view ? Math.hypot(...view.camera.position.map((v, k) => v - view.target[k])) : null;
  // What each pane is, while the comparison is on (T16): read from the view as it stands now.
  const caption =
    pane !== "whole" && view
      ? compareCaption(
          { pxPerKpc: view.pxPerKpc, fov: view.fov, position: view.camera.position, target: view.target },
          { label: label ?? (template ? templateLabel(template, edited) : null), filters: FILTER_SETS[filterSet].label, distanceMpc: template?.instrument.distance_mpc ?? null },
        )
      : null;
  const paneClass = { whole: styles.render, left: styles.renderHalf, right: styles.renderRight }[pane];
  const overClass = { whole: styles.over, left: styles.overHalf, right: styles.overRight }[pane];

  return (
    <>
      {/* The render: the whole stage, or one of the comparison's two equal panes (same height). */}
      <div className={paneClass}>
      <GalaxyView
        layers={layers}
        pickable={pickable}
        reach={reach}
        preset={drawn.preset}
        stand={viewStand}
        fov={fov}
        epoch={drawn.selection}
        zoom={zoom}
        onView={setView}
        hdr
        additive={field === PHOTOMETRIC}
        psf={spritePsf}
        tuning={look}
        grade={gradeValues}
        roll={viewRoll}
      >
        {/* The comparison's one camera (T16, S83): this pane's moves are the other's. */}
        {link && <CameraLinkProbe link={link} leads={solo} />}
        {mode === "field" && (
          <FieldVolume
            meta={meta}
            query={query}
            stops={exposure}
            weight={weights.field}
            filterSet={filterSet}
            regionWindow={area}
            hiiFade={area ? weights.stars : 0}
            tuning={fieldTuning}
            stats={marchStats}
            layers={fieldLayers(look)}
            ages={agesOf(look)}
            onAges={setAgeParts}
            clouds={extinctionClouds}
            cloudsOn={tuning.cloudsExtinction}
            hiiShare={knotsShown ? knotsShown.share : null}
            onDust={setFieldDust}
            onStarsLayer={setStarsLayer}
            onRingEdges={onRingEdges}
            ill={illRuntime}
          />
        )}
        {/* The HII regions as knots (S64, V6): on the field's scale at its weight, where the field gives their light way. */}
        {knotsDefault && (
          <FluxPoints positions={knotsDefault.positions} flux={knotsDefault.flux} gain={knotsGain} psf={spritePsf} spriteSize={look.spriteSize} dust={knotDust} extent={knotsDefault.extent} profile={3} physical={physical} ill={illRuntime} />
        )}
        {/* The illustrative features' own drawings (S105's contract; none of S105's features draws one). */}
        {illRuntime &&
          illFeatures().map((f) =>
            f.layer ? (
              <f.layer
                key={f.id}
                params={paramsOf(f, illDrawnParams)}
                runtime={illRuntime}
                context={illLayerContext}
                knots={illKnots}
                knotsGain={knotsGain}
                dust={knotDust}
              />
            ) : null,
          )}
        {/* The star-first mode's field (D205, D208): the march with the switched layers at the whole field weight,
            its starlight the remainder under the points' threshold (the whole of it while the points are off). */}
        {marchOn && (
          <FieldVolume
            meta={meta}
            query={query}
            stops={exposure}
            weight={1}
            filterSet={filterSet}
            tuning={fieldTuning}
            stats={marchStats}
            layers={marchLayers}
            onDepth={setDustPaint}
            lMin={lMinAsked}
            lMinAfter={lMinAfter}
            onDust={setFieldDust}
            onStarsLayer={setStarsLayer}
            onRingEdges={onRingEdges}
            clouds={extinctionClouds}
            cloudsOn={tuning.cloudsExtinction}
            ill={illRuntime}
          />
        )}
        {/* The points, on the field's scale (D208): the clusters first, the bright stars over them. */}
        {clusterPoints && (
          <FluxPoints
            positions={clusterPoints.positions}
            flux={clusterPoints.flux}
            gain={pointsGain}
            psf={spritePsf}
            spriteSize={look.spriteSize}
            dust={pointDust}
            extent={clusterPoints.extent}
            profile={look.clusterRadius ? 1 : 0}
            physical={physical}
            ill={illRuntime}
            illEdged
          />
        )}
        {brightPoints && (
          <FluxPoints positions={brightPoints.positions} flux={brightPoints.flux} gain={pointsGain} psf={spritePsf} spriteSize={look.spriteSize} dust={pointDust} physical={physical} ill={illRuntime} illEdged />
        )}
        {mode === "stars" && look.compCells && ringEdges && <CellOutlines ringEdges={ringEdges} />}
        {mode === "stars" && tuning.compClouds && cloudLayer && cloudLayer.sizes.length > 0 && (
          <CloudMarkers positions={cloudLayer.positions} sizes={cloudLayer.sizes} colors={cloudLayer.colors} />
        )}
        {/* The region regime (V3, S40): the window's clouds, HII regions and shells, at the level the view needs. */}
        {mode === "field" && area && view && weights.stars > 0 && (
          <RegionVolume query={query} window={area} level={level} clusters={regionClusters} stops={exposure} weight={weights.stars} filterSet={filterSet} whiteKelvin={whiteKelvin} onInterior={setInteriorNote} extinction={regionClouds} />
        )}
      </GalaxyView>
      </div>

      {solo && (
      <div className={styles.panel}>
        <div className={styles.section}>
          {/* The switcher (S54, D213 ruling 7; rule D1): each template with its thumbnail, a capture of the picture
              test's own. Choosing one regenerates at its inputs and stands at its camera, lens and filter set. */}
          {stands.length > 0 && (
            <>
              <div className={styles.label}>Galaxy</div>
              <div className={styles.templates} role="group" aria-label="Template">
                {stands.map((t) => (
                  <button key={t.name} type="button" aria-pressed={t.pressed} title={t.title} onClick={() => onTemplate(t.name)}>
                    <img src={t.thumbnail} alt="" onError={hideMissing} />
                    <span>{t.caption}</span>
                  </button>
                ))}
              </div>
              {/* The template's pins (S58, D217 item 2), in the field declarations' words: what it states of the
                  galaxy's structure as observed, in place of the model's derivation. They ride with every request
                  (`template=`), through an edit too; the source is the line's tooltip. */}
              {template?.pins.map((p) => (
                <p key={p.name} className={styles.muted} title={p.source}>
                  {`${template.label} · ${pinWords(p, meta.fields)}`}
                </p>
              ))}
            </>
          )}
          <div className={styles.pair}>
            <button
              type="button"
              aria-pressed={editing}
              title={
                template
                  ? `Every input of ${templateLabel(template, edited)} in its group, editable at any time: Generate regenerates the galaxy from them`
                  : "Every input in its group, editable at any time: Generate regenerates the galaxy from them"
              }
              onClick={onEdit}
            >
              Edit galaxy
            </button>
          </div>
          {/* The comparison (T16, S83): a session's choice, off by default and never saved. */}
          {compare && (
            <div className={styles.pair}>
              <button
                type="button"
                aria-pressed={compare.on}
                title="Split the stage in two: this galaxy on the left, and beside it another template, the draft, this galaxy through another filter set, or a picture file - under one camera"
                onClick={compare.onToggle}
              >
                compare
              </button>
            </div>
          )}
        </div>
        <div className={styles.section}>
          <div className={styles.label}>Rendering</div>
          <div className={styles.pair}>
            {MODES.map((m) => (
              <button
                key={m.key}
                aria-pressed={m.key === mode}
                title={m.what}
                onClick={() => {
                  setMode(m.key);
                  setPicked(null);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
          {/* The layer's switch (S55, I5), in either mode: off by default, the galaxy with its layer. */}
          <div className={styles.pair}>
            <button type="button" aria-pressed={physicsOnly} title={PHYSICS_ONLY_WHAT} onClick={() => onPhysicsOnly(!physicsOnly)}>
              {PHYSICS_ONLY}
            </button>
            {/* The look (S105, D275): physical by default; illustrative draws the layer the Tuning panel's group names. */}
            {onLook && (
              <button
                type="button"
                aria-pressed={storedLook === "illustrative"}
                aria-label="illustrative"
                title={lookHeldBack ? `${LOOK_SUSPENDED_WHAT}. ${ILLUSTRATIVE_WHAT}` : ILLUSTRATIVE_WHAT}
                onClick={() => onLook(storedLook === "illustrative" ? "physical" : "illustrative")}
              >
                {lookHeldBack ? "illustrative (suspended)" : "illustrative"}
              </button>
            )}
          </div>
          {/* The filter set is chosen in either mode (T22): the star-first mode's points and its component
              volumes are seen through it as the field is, and a line set (SHO, HOO) is what shows the ionized gas. */}
          <div className={styles.label}>Filters</div>
          <div className={styles.pair}>
            {FILTER_SET_NAMES.map((name) => (
              <button key={name} aria-pressed={name === filterSet} title={FILTER_SETS[name].about} onClick={() => setFilterSet(name)}>
                {FILTER_SETS[name].label}
              </button>
            ))}
          </div>
          {mode === "stars" && (
            <>
              <div className={styles.zoomHead}>
                <span className={styles.label}>Point budget</span>
                <span className={styles.value}>{brightestN.toLocaleString("en")} stars</span>
              </div>
              <input
                type="range"
                className={styles.slider}
                min={0}
                max={1000}
                value={brightestSlider}
                aria-label="Point budget: the most stars expected in the cells in view"
                onChange={(e) => setBrightestSlider(Number(e.target.value))}
              />
            </>
          )}
        </div>

        {/* The field's starlight by age (S63, D223): the render's three parts, each a layer of the stellar light placed
            round each ring by the field the header names, all on by default (their sum, the whole). */}
        {mode === "field" && ageParts && (
          <div className={styles.section}>
            <div className={styles.label}>Starlight by age</div>
            <div className={styles.chips}>
              {ageParts.map((p) => {
                const key = AGE_SWITCH[p.key];
                return (
                  <button
                    key={p.name}
                    type="button"
                    aria-pressed={tuning[key]}
                    title={`${p.name}: the field's ${p.label}' light, placed round each ring by ${p.placedBy ?? "nothing (an even ring)"}`}
                    onClick={() => setComponent({ [key]: !tuning[key] })}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <p className={styles.muted}>
              {`placed by ${ageParts.map((p) => `${p.key}: ${p.placedBy ?? "an even ring"}`).join(" · ")}`}
            </p>
          </div>
        )}

        {/* The clouds as extinction (S64, BUILD_III V6): the census's own dust as a layer of opacity in the clouds'
            layer, on by default. The diffuse dust is the render's reduced one whether it is on or off. */}
        <div className={styles.section}>
          <div className={styles.chips}>
            <button
              type="button"
              aria-pressed={tuning.cloudsExtinction}
              title={CLOUDS_EXTINCTION_WHAT}
              onClick={() => setComponent({ cloudsExtinction: !tuning.cloudsExtinction })}
            >
              clouds as extinction
            </button>
            {/* The HII regions as knots (S64, V6, R5): the field mode's; the cluster census's own lines in place of the field's. */}
            {mode === "field" && (
              <button
                type="button"
                aria-pressed={tuning.knots}
                title={KNOTS_WHAT + (knotsHeader?.rule ?? "in each level-0 cell by the share of its census not drawn, a cell with none by the disc's") + KNOTS_OFF}
                onClick={() => setComponent({ knots: !tuning.knots })}
              >
                HII regions as knots
              </button>
            )}
            {/* The clusters with their radius (S64, V6, R7): the star-first mode's. */}
            {mode === "stars" && (
              <button type="button" aria-pressed={tuning.clusterRadius} title={CLUSTER_RADIUS_WHAT} onClick={() => setComponent({ clusterRadius: !tuning.clusterRadius })}>
                clusters with their radius
              </button>
            )}
          </div>
        </div>

        {/* The field mode's stars below 4 kpc (S82, #172; the owner's ruling): the catalogue's points or V3's sample. */}
        {mode === "field" && (
          <div className={styles.section}>
            <div className={styles.label}>Region stars</div>
            <div className={styles.chips} role="group" aria-label="Region stars">
              {(["catalogue", "sampled"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={tuning.regionStars === value} title={REGION_STARS_WHAT} onClick={() => setComponent({ regionStars: value })}>
                  {value} stars
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "stars" && (
          <div className={styles.section}>
            <div className={styles.label}>Components</div>
            <div className={styles.chips}>
              {COMPONENT_SWITCHES.map((s) => (
                <button key={s.key} type="button" aria-pressed={tuning[s.key]} title={s.what} onClick={() => setComponent({ [s.key]: !tuning[s.key] })}>
                  {s.label}
                </button>
              ))}
            </div>
            {tuning.compDust && (
              <div className={styles.pair}>
                {DUST_READINGS.map((r) => (
                  <button key={r.key} type="button" aria-pressed={tuning.dustReading === r.key} title={r.what} onClick={() => setComponent({ dustReading: r.key })}>
                    {r.label}
                  </button>
                ))}
              </div>
            )}
            <p className={styles.muted}>cold atomic gas: published per ring, with its layer height since D206 (the dust shares it) — not drawn yet</p>
          </div>
        )}

        {mode === "stars" && picked && (
          <div className={styles.section}>
            <div className={styles.zoomHead}>
              <span className={styles.label}>{picked.title}</span>
              <IconButton label="Close" size="sm" onClick={() => setPicked(null)}>
                <X aria-hidden />
              </IconButton>
            </div>
            <DataTable dense columns={PICKED_COLUMNS} rows={picked.rows} rowKey="label" aria-label={picked.title} className={styles.picked} />
            <p className={styles.muted}>The model's published numbers for this object.</p>
          </div>
        )}

        {/* The star-first mode's points are light on the field's scale; painting stars by a column is the field mode's. */}
        {mode === "field" && (
          <div className={styles.section}>
            <div className={styles.label}>Field painting the stars</div>
            <div className={styles.chips}>
              {paintable.map((f) => (
                <button
                  key={f}
                  aria-pressed={f === field}
                  onClick={() => onField(f)}
                  title={f === PHOTOMETRIC ? "Published luminosity and blackbody colour, summed as light" : meta.fields.find((d) => d.name === f)?.label}
                >
                  {SHORT[f] ?? f}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "field" && decl && <FieldLegend decl={decl} values={shown.columns[field]} cmaps={meta.cmaps} />}
        <div className={styles.section}>
          <Exposure stops={exposure} onChange={onExposure} />
          <p className={styles.muted}>
            {mode === "field"
              ? `The field under the stars is always light, seen through the ${FILTER_SETS[filterSet].label} filters: the model integrates its stars, bulge, Hα and the dust's scattered and thermal light through each filter, and the dust dims each filter by its own depth along each line of sight. Exposure scales it, and the stars too when they are painted as light - through the same filters, each star's light as a blackbody of its temperature, so a hot star is dimmer here than its bolometric light.`
              : `One exposure for the field and the points, seen through the ${FILTER_SETS[filterSet].label} filters. A point is its own published light on the field's scale: its sprite sums to that light over the sky one pixel covers at the point. So at the whole galaxy a single star is lost in the glow and the clusters stand out, and the stars emerge as the view closes in; raise the exposure, or switch the starlight off, to see them alone.`}
          </p>
        </div>

        <div className={styles.section}>
          <div className={styles.label}>Projection</div>
          <div className={styles.chips}>
            {/* The template's own camera (D213 ruling 5), beside the three stands every galaxy has. */}
            {template && (
              <button
                aria-pressed={preset === null}
                title={`${template.label}'s camera: inclination ${formatNumber(template.camera.inclination_deg, 3)}°, over azimuth ${formatNumber(template.camera.azimuth_deg, 3)}°, ${formatNumber(template.camera.radius_kpc, 3)} kpc framed`}
                onClick={() => onPreset(null)}
              >
                template
              </button>
            )}
            {(["face-on", "edge-on", "oblique"] as Preset[]).map((p) => (
              <button key={p} aria-pressed={p === preset} onClick={() => onPreset(p)}>
                {p}
              </button>
            ))}
          </div>
          <p className={styles.muted}>
            {`A ${formatNumber(view?.fov ?? fov, 3)}° lens${template ? `, ${template.label}'s` : ""}: the camera stands ${eyeDistance === null ? "—" : formatNumber(eyeDistance, 3)} kpc from what it looks at.`}
          </p>
        </div>

        <div className={styles.section}>
          <div className={styles.zoomHead}>
            <span className={styles.label}>Zoom</span>
            <span className={styles.value}>{view ? `${formatNumber(view.across, 3)} kpc across` : "—"}</span>
          </div>
          <input
            type="range"
            className={styles.slider}
            min={0}
            max={1000}
            value={Math.round((view?.zoom ?? 0) * 1000)}
            aria-label="Zoom"
            onChange={(e) => setZoom(Number(e.target.value) / 1000)}
          />
          {mode === "field" && (
            <div className={styles.pair}>
              {REGIMES.map((r) => (
                <button
                  key={r.key}
                  aria-pressed={r.key === weights.active}
                  title={`${r.name}: ${r.what}`}
                  onClick={() => view && setZoom(zoomForWidth(view, REGIME_VIEW_KPC[r.key]))}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <TuningPanel
          tuning={tuning}
          onChange={setTuning}
          stats={marchStats}
          template={template?.name ?? null}
          filterSet={filterSet}
          exposure={exposure}
          defaults={tuningDefaults}
          onExposure={onExposure}
          look={viewLook}
          illPending={illPending}
          illFailure={illFailure}
          defaultsOfLook={onLook ? (l) => lookDefaultsFor(templateName, l) : undefined}
        />
      </div>
      )}

      {/* The view's own captions sit over its render, wherever the stage is split. */}
      <div className={overClass}>
      {solo && (
      <div className={regimeClass[regimePlace(editing, pane === "left")]}>
        <div className={styles.regimeHead}>
          <span className={styles.muted}>{mode === "field" ? `regime ${REGIMES.indexOf(regime) + 1} of 3` : "mode 2 of 2"}</span>
          <span className={styles.regimeName}>{mode === "field" ? regime.name : "Star-first"}</span>
          <StatusDot tone={mode === "field" ? REGIME_TONES[REGIMES.indexOf(regime)] : "nominal"} />
        </div>
        <p className={styles.regimeWhat}>
          {mode === "stars"
            ? seen === null
              ? "Nothing of the galaxy is in view."
              : !tuning.compPoints
                ? `${current.what} The stars are switched off: the starlight volume is the whole of the stars' light.`
                : !bright
                  ? `${current.what} Asking the cells in view at the threshold a budget of ${brightestN.toLocaleString("en")} allows.`
                  : `${current.what} ${bright.header.count.returned.toLocaleString("en")} stars: every disc star in the ${bright.header.tiles.inView.toLocaleString("en")} cells in view above ${formatNumber(bright.header.threshold.l_min, 3)} L☉${
                      clusterCensus ? `, and ${(clusterCensus.columns.cluster_radius?.length ?? 0).toLocaleString("en")} clusters` : ""
                    }${
                      tileFetch && tileFetch.loss > 0
                        ? `; the cells expecting under one star in view are not asked: ${formatNumber(tileFetch.loss, 3)} expected stars of ${formatNumber(tileFetch.inView, 4)} in view`
                        : ""
                    }. The field under them is the light no point carries. Click a point for its numbers.`
            : `${weights.active === "stars" && !loads.sampled ? REGION_CATALOGUE_WHAT : regime.what} ${
                weights.active === "stars" && zoomPoints
                  ? !bright
                    ? `Asking the cells in view at the threshold a budget of ${brightestN.toLocaleString("en")} allows.`
                    : `${bright.header.count.returned.toLocaleString("en")} catalogue stars: every disc star in the ${bright.header.tiles.inView.toLocaleString("en")} cells in view above ${formatNumber(bright.header.threshold.l_min, 3)} L☉${
                        clusterCensus ? `, and ${(clusterCensus.columns.cluster_radius?.length ?? 0).toLocaleString("en")} clusters` : ""
                      }, each its own light (region stars: catalogue).`
                  : weights.active === "stars" && !loads.sampled
                  ? "The star points are switched off."
                  : weights.active === "stars"
                  ? region.busy || !detail
                    ? "Loading this region's stars."
                    : `${detail.header.stars.materialised.toLocaleString("en")} stars here, of a ${regionStars.toLocaleString("en")}-star galaxy.`
                  : weights.active === "sampled"
                    ? `${sample.header.stars.materialised.toLocaleString("en")} stars.`
                    : "Zoom in for stars."
              }`}
        </p>
        {physicsOnly && (
          <p className={styles.muted}>physics only: the randomness layer is off - no arm or bar is placed, the censuses lie uniformly round each ring, and each ring's totals are unchanged</p>
        )}
        {lookHeldBack && <p className={styles.muted}>{LOOK_SUSPENDED_WHAT}</p>}
        {mode === "field" && interiorNote && <p className={styles.muted}>{interiorNote}</p>}
        {diagnostic && <p className={styles.muted}>diagnostic: shows where it is, not how it looks</p>}
        {mode === "stars" && marchOn && look.compDust && look.dustReading === "where" && (
          <p className={styles.muted}>
            {ramp
              ? `dust: ${ramp.field}'s declared ramp${ramp.coloured ? "" : " (grey)"}, ${ramp.scale}${
                  ramp.inferred ? " [inferred: log display scale]" : ""
                }, τ ${dustPaint === null ? "…" : `${formatNumber(dustPaint.lo, 2)} … ${formatNumber(dustPaint.hi, 2)}`} (the top drawn at ${WHERE_LEVEL} face-on: a display normalisation)`
              : "dust: no dust field is declared with a ramp, so its depth is not drawn"}
          </p>
        )}
      </div>
      )}

      {bar && (
        <div className={styles.scale}>
          <div className={styles.scaleBar} style={{ width: bar.px }} />
          <div className={styles.muted}>{formatNumber(bar.kpc, 2)} kpc</div>
        </div>
      )}
      {caption && <RenderCaption lines={caption.lines} />}
      </div>
    </>
  );
}
