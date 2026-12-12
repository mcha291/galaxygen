// The dust lanes (BUILD_VIII row 107, S107, D275): narrow, translucent, reddening lanes along the arms' ridges and the
// bar's leading edges, with feathers. ILLUSTRATIVE: the model's gas ridge is 1-2 kpc wide and its clouds are isolated
// ellipses, so no published field draws a lane 100 pc wide; this feature draws them itself, placed by published
// geometry - the arm pieces' loci, the bar's half-length and axis ratio, the bar's angle read off
// pattern_density_contrast, the gas contrast along each ridge - and shaped by a seeded drawing of the viewer's own.
//
// What it hands the march: a polar map of the lanes' shape (lanesMap.ts: 2000 x 3600 bytes over 0-30 kpc, 15 pc by
// 0.1 degree, built once per arrays frame and per shaping value, about a tenth of a second), read two ways:
//   dustAv  the share of the depth that is NOT ink, as extra face-on A_V in the dust's own layer: the march reddens
//           through it per channel as it does through the clouds, and the points behind it are dimmed the same.
//   veil    the ink: the rest of the depth as a screen over the ray's whole light. A depth in the dust's layer dims
//           only what lies behind it - half the old stars and most of a bar stand in front, so a lane there is a
//           faint grey-blue mark however deep - and the goal pictures' lanes are dark red-brown lines drawn over the
//           arms; the veil's law is the grains' own reddening, steepened by the redness slider.
// The depth, the ink, the redness, the edge and the mottle are uniforms: no rebuild.
//
// S106 (the lead's ruling 12, display-only drawing of the viewer's own): with `trace` on, the arms' lanes are drawn
// along the crests of the arms as this look draws them (armsField.ts armPeaks, traced ring to ring by lanesMap.ts
// traceRidges at the arms' template defaults) in place of the model's arm pieces. Off on both templates by default.

import { ILL_MAP, ILL_MAP_CHANNELS, type IllControl, type IllContext, type IllFeature, type IllFrame, type IllParams, memoOn } from "./feature";
import { LANE_ARRAYS, LANE_MAP, type LaneShape, type Ridge, SHAPE_KEYS, buildLaneMap, geometryOf, ridgeOfPoints, ridgeStep, traceRidges } from "./lanesMap";
import { skeletonOn, skeletonParamsOf } from "./armsSkeleton";
import { type SkeletonParams, buildSkeleton, patchAt, ridgeAt, ridgeLine } from "./skeleton";
import { arms, barAddUniforms, shapeOf as armShapeOf } from "./arms";
import { armContrast, armPeaks, gridOf } from "./armsField";

const CONTROLS: readonly IllControl[] = [
  {
    key: "depth", label: "lane depth", min: 0, max: 10, step: 0.05, unit: "mag", default: 0.85, perTemplate: { milky_way: 0.8, ngc_4414: 0.5 },
    about: "The depth at the centre of one full strand of a lane, magnitudes of A_V; 0 no lanes. Illustrative.",
  },
  {
    key: "ink", label: "lane ink", min: 0, max: 1, step: 0.01, unit: "", default: 0.8, perTemplate: { milky_way: 0.9, ngc_4414: 0.75 },
    about: "The share of the depth drawn as a veil over all the light on its line of sight (a lane inked over the picture); the rest is dust in the dust's own thin layer, which dims and reddens only the stars behind it. Illustrative.",
  },
  {
    key: "redness", label: "lane redness", min: 0, max: 4, step: 0.05, unit: "×", default: 1.6, perTemplate: { milky_way: 4, ngc_4414: 1.0 },
    about: "The veil's colour: 0 a grey veil, 1 the dust grains' own reddening, higher a redder brown. Colour for appearance.",
  },
  {
    key: "hardness", label: "lane edge", min: 0, max: 1, step: 0.01, unit: "", default: 0.4, perTemplate: { milky_way: 0, ngc_4414: 0.45 },
    about: "How crisp a lane's edge is: 0 a soft Gaussian stroke that fades out, 1 an inked stroke with a flat dark core and a sharp edge (its faint margins gone). Illustrative.",
  },
  {
    key: "mottle", label: "mottle", min: 0, max: 1, step: 0.01, unit: "", default: 0.6, perTemplate: { milky_way: 0.9, ngc_4414: 0.6 },
    about: "How much a lane's depth swells and thins from place to place across it: knots, holes and a ragged edge; 0 a smooth stroke. Illustrative.",
  },
  { key: "grain", label: "mottle grain", min: 20, max: 600, step: 5, unit: "pc", default: 150, about: "The size of the mottle's patches, parsecs (a finer set a third of it rides on them). Illustrative." },
  {
    key: "offset", label: "lane offset", min: -400, max: 800, step: 5, unit: "pc", default: 80, perTemplate: { milky_way: 0, ngc_4414: 60 },
    about: "How far to the inner (concave) side of an arm's ridge the lane's centre line lies, parsecs; below 0 the outer side. Illustrative.",
  },
  {
    key: "width", label: "strand width", min: 30, max: 500, step: 5, unit: "pc", default: 110, perTemplate: { milky_way: 40, ngc_4414: 100 },
    about: "One strand's full width at half depth, parsecs (it swells and thins along its length by the clumping). Illustrative.",
  },
  { key: "strands", label: "strands", min: 1, max: 6, step: 1, unit: "", default: 2, perTemplate: { milky_way: 1, ngc_4414: 4 }, about: "How many braided strands make a lane. Illustrative." },
  {
    key: "spread", label: "braid spread", min: 0, max: 1200, step: 10, unit: "pc", default: 260, perTemplate: { milky_way: 150, ngc_4414: 700 },
    about: "The width of the band the strands wander and cross in, parsecs. Illustrative.",
  },
  { key: "braidLength", label: "braid length", min: 0.3, max: 8, step: 0.1, unit: "kpc", default: 2.2, about: "The length along the arm over which the strands cross one another, kpc. Illustrative." },
  {
    key: "wiggle", label: "wiggle", min: 0, max: 600, step: 5, unit: "pc", default: 130, perTemplate: { milky_way: 70, ngc_4414: 160 },
    about: "How far the whole lane meanders about its line, parsecs (each strand a third as far again on its own). Illustrative.",
  },
  { key: "wiggleLength", label: "wiggle length", min: 0.2, max: 6, step: 0.05, unit: "kpc", default: 0.6, perTemplate: { milky_way: 0.7 }, about: "The meander's length along the arm, kpc. Illustrative." },
  {
    key: "gaps", label: "gaps", min: 0, max: 0.9, step: 0.01, unit: "", default: 0.35, perTemplate: { milky_way: 0.35, ngc_4414: 0.25 },
    about: "The share of a lane's length that is broken away, so it reads as pieces: 0 unbroken. Illustrative.",
  },
  { key: "gapLength", label: "gap length", min: 0.3, max: 8, step: 0.1, unit: "kpc", default: 0.9, perTemplate: { milky_way: 0.5 }, about: "The length of a lane's pieces and of the breaks between them, kpc. Illustrative." },
  { key: "clump", label: "clumping", min: 0, max: 1, step: 0.01, unit: "", default: 0.7, perTemplate: { milky_way: 0.7 }, about: "How much a strand swells into dark knots and thins to threads along its length. Illustrative." },
  {
    key: "envelope", label: "envelope", min: 0, max: 1, step: 0.01, unit: "×", default: 0.05, perTemplate: { milky_way: 0.05, ngc_4414: 0.12 },
    about: "A faint band as wide as the braid under the strands, this share of a strand's depth: the lane's translucent margin. Illustrative.",
  },
  {
    key: "followGas", label: "follows the gas", min: 0, max: 1, step: 0.01, unit: "", default: 0.5, perTemplate: { milky_way: 0 },
    about: "How far a lane's depth follows the published gas contrast along its ridge: 0 the same depth everywhere, 1 none where the gas is not gathered. Illustrative.",
  },
  { key: "taper", label: "end taper", min: 0, max: 6, step: 0.1, unit: "kpc", default: 1.5, about: "A lane fades over this length at an arm's free ends, kpc (an end that joins another arm does not fade). Illustrative." },
  {
    key: "innerRadius", label: "inner radius", min: 0, max: 8, step: 0.05, unit: "kpc", default: 0.6, perTemplate: { milky_way: 1.2, ngc_4414: 0.5 },
    about: "The arms' lanes fade to nothing inside this radius, kpc. Illustrative.",
  },
  {
    key: "outerRadius", label: "outer radius", min: 2, max: 30, step: 0.5, unit: "kpc", default: 14, perTemplate: { milky_way: 19, ngc_4414: 9 },
    about: "The lanes fade from 0.55 of this radius to nothing at it, kpc: no dark line where the disc's own light has faded. Illustrative.",
  },
  {
    key: "featherSpacing", label: "feather spacing", min: 0, max: 8, step: 0.05, unit: "kpc", default: 0.7, perTemplate: { milky_way: 0.35, ngc_4414: 0.45 },
    about: "The distance along a lane between its feathers - short branches leaving it, most toward the arm's outer side - kpc; 0 none. Illustrative.",
  },
  { key: "featherLength", label: "feather length", min: 0, max: 4, step: 0.05, unit: "kpc", default: 0.8, perTemplate: { milky_way: 0.4, ngc_4414: 1.6 }, about: "A feather's length, kpc (each between half and one and a half of it). Illustrative." },
  { key: "featherPitch", label: "feather pitch", min: 0, max: 85, step: 1, unit: "°", default: 40, about: "How much more open than the arm a feather leaves its lane, degrees (each between half and one and a half of it); it closes back along its length. Illustrative." },
  { key: "featherDepth", label: "feather depth", min: 0, max: 2, step: 0.01, unit: "×", default: 0.8, perTemplate: { milky_way: 0.6 }, about: "A feather's depth at its root, as a share of a strand's. Illustrative." },
  { key: "fray", label: "fray", min: 0, max: 2, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 1.2 }, about: "Short thin wisps leaving the strands at a low angle, their depth as a share of a strand's: a ragged edge; 0 none. Illustrative." },
  {
    key: "barDepth", label: "bar lane depth", min: 0, max: 4, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 0.2 },
    about: "The depth of the two lanes along the bar's leading edges, as a share of the lane depth; 0 none. Drawn only where the galaxy has a bar. Illustrative.",
  },
  { key: "barOffset", label: "bar lane offset", min: 0.02, max: 0.95, step: 0.01, unit: "", default: 0.4, perTemplate: { milky_way: 0.5 }, about: "How far from the bar's long axis its lanes run, as a share of the bar's half-width. Illustrative." },
  { key: "barWidth", label: "bar lane width", min: 20, max: 400, step: 5, unit: "pc", default: 60, perTemplate: { milky_way: 70 }, about: "A bar lane's full width at half depth, parsecs. Illustrative." },
  { key: "barCurve", label: "bar lane curve", min: 1, max: 8, step: 0.1, unit: "", default: 2.5, perTemplate: { milky_way: 3 }, about: "How late a bar lane turns in to the bar's end: 1 a straight line from the end to the centre's side, higher a lane along the axis that turns at the end. Illustrative." },
  { key: "barReach", label: "bar lane reach", min: 0.3, max: 1.3, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0.85 }, about: "Where a bar lane begins, as a share of the bar's half-length (1 the bar's end). Illustrative." },
  {
    key: "trace", label: "lanes on the drawn arms", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 0, ngc_4414: 0 },
    about: "1: the arms' lanes drawn along the crests of the arms as this look draws them (their ridge lines, traced ring to ring at the arms' template defaults), so a lane lies on its arm's inner edge; 0: along the model's arm pieces. Illustrative (S106).",
  },
  {
    key: "skeleton", label: "lanes on the skeleton", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1, ngc_4414: 0 },
    about: "1: the arms' lanes drawn along the arm skeleton's ridges (arms.ts, at the arms' template defaults), on each ridge's inner edge by the offset, fading with the ridge's strength; 0: as the switch above says. Illustrative (S106).",
  },
  {
    key: "barCurl", label: "bar lane curl", min: 0, max: 1, step: 0.01, unit: "", default: 1, perTemplate: { milky_way: 0, ngc_4414: 1 },
    about: "The bar lanes' curl round the nucleus, a share of its 220 degrees: 1 S107's curl, 0 two straight lanes along the bar's leading edges. Illustrative (S106).",
  },
  // S107 (MW2): the lanes braided in places, the majors feathered more.
  { key: "splitSpacing", label: "lane splits", min: 0, max: 10, step: 0.1, unit: "kpc", default: 0, perTemplate: { milky_way: 1.6 }, about: "A lane's first strand parts in two for a stretch and rejoins, about every this many kpc along the arm; 0 never. Illustrative (S107)." },
  { key: "splitLength", label: "split length", min: 0.1, max: 4, step: 0.05, unit: "kpc", default: 0.8, about: "A split's length along the arm, kpc (each 0.6-1.4 of it). Illustrative (S107)." },
  { key: "splitSeparation", label: "split width", min: 10, max: 600, step: 5, unit: "pc", default: 120, about: "How far the two threads of a split part at its middle, pc (each 0.7-1.3 of it, to either side). Illustrative (S107)." },
  { key: "majorFeather", label: "majors' feathers", min: 0.2, max: 4, step: 0.05, unit: "×", default: 1, perTemplate: { milky_way: 1.6 }, about: "On the skeleton's two major arms, the feathers this many times as close together. Illustrative (S107)." },
  { key: "spurDepth", label: "spurs' lanes", min: 0, max: 1, step: 0.01, unit: "×", default: 1, perTemplate: { milky_way: 0 }, about: "On the skeleton, a spur's lane at this share of an arm's depth: a spur leaves its arm into the gap between the arms, and its lane with it; 1 as on any arm, 0 none. Illustrative (S110)." },
  { key: "rust", label: "lane rust", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.8 }, about: "The ink's colour drawn toward a fixed red-brown (red passed, green and blue dimmed alike: no orange or olive cast): 0 the grains' law at the redness above, 1 the rust. Colour for appearance (S112)." },
  // S112 (B): the Milky Way's lanes broken into knots and threads, fading with their arm's light.
  { key: "lightPow", label: "skeleton lanes: arm light power", min: 0, max: 6, step: 0.05, unit: "power", default: 1, perTemplate: { milky_way: 4 }, about: "On the skeleton, a lane's depth follows its ridge's strength to this power (1 as before): higher, the lane fades out where its arm fades. Illustrative (S112)." },
  { key: "lanePatch", label: "skeleton lanes: on the bright stretches", min: 0, max: 4, step: 0.05, unit: "power", default: 0, perTemplate: { milky_way: 0 }, about: "On the skeleton, a lane's depth follows the arm's clumps (its patchy light) to this power: the lane plainest where the arm is bright; 0 none. Illustrative (S112)." },
  { key: "knot", label: "knots and threads", min: 0, max: 3, step: 0.05, unit: "", default: 0, perTemplate: { milky_way: 0.8 }, about: "A strand's depth and width made to swell into thick dark knots joined by thin threads (on top of the clumping), this strongly; 0 as the clumping alone. Illustrative (S112)." },
  { key: "knotLength", label: "knot spacing", min: 0.05, max: 2, step: 0.01, unit: "kpc", default: 0.25, perTemplate: { milky_way: 0.45 }, about: "The length along a strand from one knot to the next, kpc. Illustrative (S112)." },
  // S113 (B): the Milky Way's lanes held at full ink along their arm's band and cut where they leave it.
  { key: "holdFloor", label: "skeleton lanes: full ink above strength", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.15 }, about: "On the skeleton, a lane at its full depth wherever its ridge's strength passes this floor (fading in from half of it), in place of the arm-light power above; 0 the power. Illustrative (S113)." },
  { key: "bandReach", label: "skeleton lanes: kept to the band", min: 0, max: 4, step: 0.05, unit: "widths", default: 0, perTemplate: { milky_way: 2.5 }, about: "On the skeleton, an arm's lane cut away where it leaves its arm's band: gone this many of the arm's widths from its crest, whole within 0.6 of that; 0 no cut. Illustrative (S113)." },
  { key: "barDrawn", label: "bar lanes on the drawn bar", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 }, about: "1: the bar's lanes laid along the bar as the arms draw it in added light (its length and slimness, arms.baraddlen and baraddq); 0 along the model's bar. Illustrative (S113)." },
  { key: "gapSoft", label: "breaks' taper", min: 0.01, max: 0.6, step: 0.01, unit: "", default: 0.1, perTemplate: { milky_way: 0.3 }, about: "How gradually a lane's piece fades into its break (the half-width of the break's edge in the breaking noise): 0.1 as before, higher a longer taper, lower a blunt end. Illustrative (S113)." },
  { key: "skelTaper", label: "skeleton lanes: tapered ends", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 }, about: "1: on the skeleton, a lane fades over the end taper at both ends of its ridge; 0 none (as before). Illustrative (S113)." },
  // S114 (B): the ink following the arm's drawn light in the shader (the arms' band share, the shared map's B), so no
  // lane stands bare of its arm; the drawn bar's lanes exempt.
  { key: "follow", label: "lanes follow the arm's light", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 1 }, about: "A lane's depth scaled by the light the arms draw at its place (their band's share, grain included) by this share: full where its arm is bright, fading with it, gone where no arm is drawn; the drawn bar's own lanes exempt; 0 none. Illustrative (S114)." },
  { key: "followLight", label: "follow: the arms' drawn light", min: 0, max: 1, step: 1, unit: "", default: 0, perTemplate: { milky_way: 1 }, about: "1: the following reads the arms' drawn light multiplier at the lane's place (the band against its ring, the fades, the core's dimming); 0: the band's share alone. Illustrative (S114)." },
  { key: "followScale", label: "follow: the disc's light scale", min: 0, max: 10, step: 0.05, unit: "kpc", default: 0, perTemplate: { milky_way: 3.5 }, about: "The light read by the following times the disc's own fall with radius, an exponential of this scale length, kpc (1 at the radius below); 0 none. Illustrative (S114)." },
  { key: "followAt", label: "follow: the disc's light at 1", min: 0, max: 20, step: 0.1, unit: "kpc", default: 8, about: "The radius at which that exponential is 1, kpc. Illustrative (S114)." },
  { key: "followFrom", label: "follow: no ink below", min: 0, max: 3, step: 0.01, unit: "share", default: 0.05, perTemplate: { milky_way: 0.4 }, about: "Under this share of the arms' band at its place a following lane has no ink. Illustrative (S114)." },
  { key: "followTo", label: "follow: full ink from", min: 0.01, max: 3, step: 0.01, unit: "share", default: 0.4, perTemplate: { milky_way: 0.95 }, about: "From this share of the arms' band at its place a following lane has its full ink. Illustrative (S114)." },
  { key: "followBar", label: "follow: bar exempt to", min: 0, max: 2, step: 0.01, unit: "× bar", default: 1.1, about: "The drawn bar's lanes are exempt from the following inside this many times the drawn bar's outline (fading over a third more); 0 no exemption. Illustrative (S114)." },
  { key: "barBreaks", label: "bar lanes' breaks", min: 0, max: 0.9, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.25 }, about: "About this share of each bar lane's length broken away, its pieces tapering into the breaks; 0 unbroken. Illustrative (S114)." },
  // S117 (B): the weave - short filaments of uneven width beside the main strand: branches with a dark knot at the root, second strands for a stretch.
  { key: "weave", label: "weave", min: 0, max: 2, step: 0.01, unit: "×", default: 0, perTemplate: { milky_way: 0.25 }, about: "Short dust filaments of uneven width beside a lane's main strand - branches leaving it (a dark knot at the root) and second strands running beside it for a stretch - their depth as a share of a strand's: a ragged weave, not one thread; 0 none. Illustrative (S117)." },
  { key: "weaveSpacing", label: "weave: spacing", min: 0.05, max: 4, step: 0.01, unit: "kpc", default: 0.5, perTemplate: { milky_way: 0.1 }, about: "About one filament every this many kpc along a lane (where the stretches allow). Illustrative (S117)." },
  { key: "weaveLength", label: "weave: length", min: 0.05, max: 4, step: 0.01, unit: "kpc", default: 0.7, perTemplate: { milky_way: 0.25 }, about: "A filament's length, kpc (each 0.4-1.6 of it); the bare stretches between runs scale with it. Illustrative (S117)." },
  { key: "weaveSpread", label: "weave: spread", min: 0, max: 800, step: 5, unit: "pc", default: 120, perTemplate: { milky_way: 300 }, about: "How far from the main strand a filament lies, pc (each 0.35-1 of it). Illustrative (S117)." },
  { key: "weaveInner", label: "weave: inner share", min: 0, max: 1, step: 0.01, unit: "", default: 0.7, about: "The share of the filaments on the inner side of the strand (the rest outside). Illustrative (S117)." },
  { key: "weaveCover", label: "weave: cover", min: 0, max: 1, step: 0.01, unit: "", default: 0.5, perTemplate: { milky_way: 0.5 }, about: "How much of a lane's length has filaments beside it; the rest bare stretches. Illustrative (S117)." },
  { key: "weaveKnot", label: "weave: root knots", min: 0, max: 3, step: 0.01, unit: "×", default: 0.6, perTemplate: { milky_way: 1 }, about: "A dark knot where a branch leaves the strand, its depth as a share of the filament's; 0 none. Illustrative (S117)." },
  { key: "weaveBranch", label: "weave: branches", min: 0, max: 1, step: 0.01, unit: "", default: 0.5, perTemplate: { milky_way: 0 }, about: "The share of the filaments that branch from the main strand (a knot at the root); the rest lie free across the belt at a slant. Illustrative (S117)." },
  // S115 (B): the ink a brown wash, never black - the veil's floor and the ink's own body colour.
  { key: "floor", label: "ink floor", min: 0, max: 0.95, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.3 }, about: "The least share of the light under a lane that its ink lets through, however deep the lane: a wash over the arm, never a black ribbon; 0 none (the ink goes to black). Colour for appearance (S115)." },
  { key: "floorWarm", label: "ink floor: warmth", min: 0, max: 1, step: 0.01, unit: "", default: 1, about: "The floor's tint from grey (0) to a fixed brown (1: red passed whole, green under two thirds, blue two fifths). Colour for appearance (S115)." },
  { key: "paint", label: "ink paint", min: 0, max: 2, step: 0.001, unit: "", default: 0, perTemplate: { milky_way: 0.1 }, about: "The ink's own body colour: a red-brown light added under the veil where a lane is, this bright at 8 kpc (in the glow's unit, the model's starlight at the innermost ring), so a lane over a blue ground reads brown, not dark grey; 0 none. Colour for appearance (S115)." },
  { key: "paintScale", label: "ink paint: scale length", min: 0, max: 20, step: 0.1, unit: "kpc", default: 4, about: "The paint's fall with radius, an exponential of this scale length, kpc (as the disc's own light falls); 0 the same everywhere. Colour for appearance (S115)." },
  // S118 (A): the dust mottled at a fine grain in the shader - ragged, broken, uneven - not a smooth opaque stroke.
  { key: "tatter", label: "tatter", min: 0, max: 1, step: 0.01, unit: "", default: 0, perTemplate: { milky_way: 0.2 }, about: "How far a fine noise breaks the lanes' strokes: their margins eaten raggedly, holes in them, pools and thin places along and across each piece (the tatter's grain, below); 0 a smooth stroke. Illustrative (S118)." },
  { key: "tatterGrain", label: "tatter: grain", min: 5, max: 300, step: 1, unit: "pc", default: 20, perTemplate: { milky_way: 40 }, about: "The tatter's largest patches, parsecs (finer ones at a half and a fifth of it ride on them). Illustrative (S118)." },
  { key: "tatterBite", label: "tatter: bite", min: 0, max: 1, step: 0.01, unit: "", default: 0.55, about: "How much of a stroke the tatter eats where its noise is low: more at the stroke's thin margins than its core; 0 none eaten (only swelled and thinned). Illustrative (S118)." },
  { key: "tatterSwell", label: "tatter: swell", min: 0, max: 1, step: 0.01, unit: "", default: 0.9, about: "How unevenly dark what is left is: 0 even, 1 from nothing to twice the depth with the noise. Illustrative (S118)." },
  { key: "tatterStretch", label: "tatter: drawn out", min: 1, max: 8, step: 0.1, unit: "x", default: 1, about: "The tatter's patches this many times longer along the arc than across it (the arms run nearly round): wisps along the lane, not round spots; 1 round. Illustrative (S118)." },
  { key: "tatterSoft", label: "tatter: soft edge", min: 0.02, max: 0.5, step: 0.01, unit: "", default: 0.25, perTemplate: { milky_way: 0.5 }, about: "How gradually the tatter's bites fade in (the half-width of the cut in its noise): low a crisp ragged edge, high a soft one. Illustrative (S118)." },
  { key: "tatterContrast", label: "tatter: contrast", min: 0.5, max: 4, step: 0.05, unit: "x", default: 3, about: "How steeply the tatter's noise is stretched before it is cut and swells the stroke: 3 (S118) flat pools with crisp ragged edges, about 1 soft blotches that fade into one another. Illustrative (S119)." },
  // S119 (A): the dust a translucent warm-brown smudge over the arm - its light dimmed and its blue taken most, the red
  // nearly passed, so a smudge over the blue cloud reads brown with the cloud showing through - not a dark stroke.
  { key: "smudge", label: "smudge", min: 0, max: 1, step: 0.01, unit: "", default: 0, about: "The ink drawn as a translucent smudge: its opacity where a lane is full (fading softly with the lane's own shape to its margins); the smudge passes the red and takes the green and blue by the warmth below, so it reads brown over the blue cloud, the cloud and its stars showing through; 0 the veil above. Colour for appearance (S119)." },
  { key: "smudgeWarm", label: "smudge: warmth", min: 0, max: 1, step: 0.01, unit: "", default: 1, about: "The smudge's tint from grey (0: all channels taken alike) to a warm brown (1: at full opacity the red passed whole, the green to 0.4, the blue to 0.15). Colour for appearance (S119)." },
  { key: "smudgeSpread", label: "smudge: spread", min: 0.2, max: 8, step: 0.1, unit: "", default: 1.6, about: "How fast the smudge's opacity rises with the lane's shape (1 - exp(-spread shape), 1 where a strand is full): 1.6 a soft stroke with a darker heart; higher the smudge spread wider and flatter over the stroke's faint margins (the lanes' line does not move). Colour for appearance (S119)." },
  // S120 (B): the smudge's tint as a filter's law (each channel passed to the power of the opacity) in place of S119's
  // mix toward the passes: a mix keeps a half-opaque smudge nearly grey (its red over its blue about 1.5 at k3), which
  // the Milky Way's grade (split 0.7 and balance -0.65 toward sky blue on faint light, saturation 1.45) turns blue-grey;
  // the filter keeps the passes' ratio steep at any opacity, so the smudge reads brown after the grade.
  { key: "smudgeLaw", label: "smudge: filter law", min: 0, max: 1, step: 0.01, unit: "", default: 0, about: "The smudge's tint law: 0 a mix toward its passes (S119: grey-blue at part opacity under the Milky Way's cool grade), 1 a filter (each channel's pass to the power of the opacity: as brown at a light smudge as at a dark one). Colour for appearance (S120)." },
  { key: "smudgeGreen", label: "smudge: filter green", min: 0.02, max: 1, step: 0.01, unit: "", default: 0.4, about: "Under the filter law, the green's pass at full opacity (the red's is 1): higher a lighter smudge for the same brown. Colour for appearance (S120)." },
  { key: "smudgeBlue", label: "smudge: filter blue", min: 0.01, max: 1, step: 0.01, unit: "", default: 0.15, about: "Under the filter law, the blue's pass at full opacity (the red's is 1): lower a browner smudge against the Milky Way's cool grade. Colour for appearance (S120)." },
  { key: "smudgeWidth", label: "smudge: width taps", min: 0, max: 150, step: 1, unit: "pc", default: 0, about: "The smudge widened across its stroke in the shader: the lanes' map read at five points along the radius this far apart and blurred, once per ray (the map, its line and what else reads it unmoved); 0 the stroke's own width. Illustrative (S120)." },
  { key: "smudgeScatter", label: "smudge: scatter", min: 0, max: 200, step: 1, unit: "pc", default: 0, about: "The smudge read from the lanes' map this far off its line, either way along the radius, by a noise over the plane (its grain below): the stroke broken into pieces that wander across the arm, once per ray (the map and what else reads it unmoved); 0 on its line. Illustrative (S120)." },
  { key: "smudgeScatterGrain", label: "smudge: scatter grain", min: 10, max: 600, step: 1, unit: "pc", default: 80, about: "The size of the scatter's patches, parsecs: small, the stroke torn into blotches scattered across the arm; large, a slow wander. Illustrative (S120)." },
  { key: "smudgeEdgeGrey", label: "smudge: grey edge", min: 0, max: 1, step: 0.01, unit: "", default: 0, about: "Under the filter law, the smudge's thin margins dimmed grey rather than tinted (the tint rising to its full brown only toward the heart): its edge smoky, not gold where the grade warms lighter light; 0 the same tint throughout. Colour for appearance (S120)." },
  { key: "stepScale", label: "spot spacing", min: 1, max: 3, step: 0.05, unit: "x", default: 1, perTemplate: { milky_way: 1.5 }, about: "The lanes' drawing: their spots this many times as far apart as the thinnest spot's width (1.5 the same lane within 0.1 %, two thirds of the work); 1 as before. Illustrative: a cost, not a look (S118)." },
  { key: "seed", label: "lane seed", min: 0, max: 999, step: 1, unit: "", default: 7, about: "The seed of the lanes' wander, breaks and feathers: another number, another drawing of the same lanes. Illustrative." },
];

const DEFAULTS: Readonly<Record<string, number>> = Object.fromEntries(CONTROLS.map((c) => [c.key, c.default]));

/** The shaping parameters among a feature's own (everything but the depth, the ink, the redness, the edge and the mottle, which are uniforms). */
export function shapeOf(p: IllParams): LaneShape {
  return Object.fromEntries(SHAPE_KEYS.map((k) => [k, p[k] ?? DEFAULTS[k]])) as unknown as LaneShape;
}

/** The last build's time, ms, and how many maps were built (a diagnostic: nothing is drawn from it). */
export const lanesBuild = { ms: 0, count: 0 };

const now = () => (typeof performance !== "undefined" ? performance.now() : 0);

/**
 * The map's bytes for a frame and a shape - the shared map's R plane (index.ts; feature.ts ILL_MAP, the same grid as
 * LANE_MAP) - built once per (frame, shaping values); null (no lane: the channel reads zero) until the arrays have
 * arrived and for a galaxy with nothing to draw.
 */
const mapPlane = memoOn((frame: unknown, template: unknown, skelJson: unknown, barJson: unknown, ...values: unknown[]): Uint8Array | null => {
  if (!frame) return null;
  const shape = Object.fromEntries(SHAPE_KEYS.map((k, i) => [k, values[i] as number])) as unknown as LaneShape;
  const started = now();
  const g = geometryOf(frame as IllFrame);
  if (shape.trace >= 0.5) g.traced = tracedFor(frame as IllFrame, (template as string | null) ?? null, ridgeStep(shape));
  if ((shape.skeleton ?? 0) >= 0.5 && typeof skelJson === "string") {
    const params = JSON.parse(skelJson) as SkeletonParams;
    g.skeleton = skeletonRidges(frame as IllFrame, params, ridgeStep(shape), shape.spurDepth ?? 1, shape.lightPow ?? 1, shape.lanePatch ?? 0, shape.holdFloor ?? 0, (shape.skelTaper ?? 0) >= 0.5);
    if ((shape.bandReach ?? 0) > 0) g.bandMask = bandMaskOf(frame as IllFrame, params, shape.bandReach ?? 0);
  }
  // S113 (B): the bar lanes on the drawn bar (the arms' added bar: lanes.ts drawnBarKey).
  if (g.bar && typeof barJson === "string") {
    const d = JSON.parse(barJson) as { length: number; slim: number };
    if (d.length > 0) g.bar = { ...g.bar, halfLength: g.bar.halfLength * d.length, axisRatio: Math.min(1, g.bar.axisRatio * d.slim) };
  }
  const map = buildLaneMap(g, shape, ILL_MAP.width, ILL_MAP.height);
  lanesBuild.ms = now() - started;
  lanesBuild.count += 1;
  return map.drawn ? map.data : null;
}, "lanes.plane");

/**
 * The arms' crests traced into ridges (S106; lanesMap.ts traceRidges) from the arms' published contrast shaped at the
 * arms' own defaults on this template (their live sliders are not read: a lane's line moves only with the template).
 */
function tracedFor(frame: IllFrame, template: string | null, step: number) {
  const pattern = (frame.arrays.pattern_density_contrast as ArrayLike<number> | undefined) ?? null;
  const gas = (frame.arrays.gas_density_contrast as ArrayLike<number> | undefined) ?? null;
  const any = pattern ?? gas;
  if (!any) return null;
  const p = Object.fromEntries(arms.controls.map((c) => [c.key, (template ? c.perTemplate?.[template] : undefined) ?? c.default]));
  const grid = gridOf(frame.header, any.length);
  const shape = armShapeOf(p, frame);
  const { peaks, k } = armPeaks(armContrast(pattern, gas, grid, shape), grid, shape);
  return traceRidges(peaks, grid, k, step);
}

/** The arms' skeleton as the lanes read it (S106, B3; B4: at the arms' live parameters). */
const lanesSkeleton = memoOn((frame: unknown, json: unknown) => {
  const g = geometryOf(frame as IllFrame);
  if (g.pieces.length === 0 && !g.bar) return null;
  return buildSkeleton({ pieces: g.pieces, bar: g.bar }, JSON.parse(json as string) as SkeletonParams);
});

/** The arms' parameters at their defaults on a template (where a context carries no paramsOf: a hand-built one). */
export const armsDefaultsOn = (template: string | null): IllParams =>
  Object.fromEntries(arms.controls.map((c) => [c.key, (template ? c.perTemplate?.[template] : undefined) ?? c.default]));

/**
 * The arms' skeleton parameters the lanes follow (S106, B4): the arms' CURRENT sliders (context.paramsOf), so a skel*
 * slider moves the lanes with the glow and the grain; as one JSON string, a key of the lanes' plane.
 */
export const lanesSkeletonKey = (context: IllContext): string => {
  const p = context.paramsOf?.("arms") ?? armsDefaultsOn(context.template);
  return JSON.stringify(skeletonParamsOf(p));
};

/**
 * The arm skeleton's ridges as lanes' ridges (S106, B3): each arm's crest sampled every `step` kpc (skeleton.ts
 * ridgeLine), its strength the depth's weight; `params` the skeleton's (armsSkeleton.ts skeletonParamsOf).
 */
export function skeletonRidges(frame: IllFrame, params: SkeletonParams, step: number, spurDepth = 1, lightPow = 1, patchPow = 0, holdFloor = 0, taper = false): Ridge[] | null {
  const sk = lanesSkeleton(frame, JSON.stringify(params));
  if (!sk) return null;
  return sk.arms.map((a, k) => {
    const l = ridgeLine(a, step, sk);
    const r = ridgeOfPoints(2000 + k, l.x, l.y, 0.3, taper, taper);
    // S110 (A2): a spur's lane at spurDepth of an arm's (1: as any arm, the bytes as before).
    r.weight = Float32Array.from(l.strength);
    // S112 (B): the lane fading with its arm's light - the ridge's strength to `lightPow` (1 as before) and the arm's
    // clumps (skeleton.ts patchAt, mean about 1) to `patchPow` (0 none), so no bare cord runs where the arm is faint.
    // S113 (B): with `holdFloor` > 0, full depth wherever the strength passes the floor (from half of it) instead.
    if (lightPow !== 1 || patchPow > 0 || holdFloor > 0) {
      for (let i = 0; i < r.weight.length; i++) {
        const s = Math.max(0, l.strength[i]);
        const pw = patchPow > 0 ? Math.pow(Math.max(0, patchAt(a, l.r[i])), patchPow) : 1;
        const light = holdFloor > 0 ? smooth01((s - 0.5 * holdFloor) / (0.5 * holdFloor)) : Math.pow(s, Math.max(0, lightPow));
        r.weight[i] = Math.min(1.5, light * pw);
      }
    }
    if (a.kind === "spur" && spurDepth !== 1) for (let i = 0; i < r.weight.length; i++) r.weight[i] *= Math.max(0, spurDepth);
    return r;
  });
}

const smooth01 = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/**
 * S113 (B): the arms' band as a cut on their lanes - at a point (R kpc, phi rad) the nearest ridge (skeleton.ts
 * ridgeAt, the regions' own read) and the distance to its crest in units of its width on that side: 1 within 0.6
 * `reach` widths, 0 from `reach` on (and where no arm crosses the ring). The lane keeps its ink where its arm is and
 * none stands bare beside it.
 */
export function bandMaskOf(frame: IllFrame, params: SkeletonParams, reach: number): ((r: number, phi: number) => number) | null {
  const sk = lanesSkeleton(frame, JSON.stringify(params));
  if (!sk || !(reach > 0)) return null;
  return (r, phi) => {
    const hit = ridgeAt(sk, r, phi);
    if (!(hit.distance < Infinity) || !(hit.width > 0)) return 0;
    const u = hit.distance / hit.width / reach;
    return 1 - smooth01((u - 0.6) / 0.4);
  };
}

/**
 * S113 (B): the drawn bar's length and slimness against the published bar's, as the arms draw it in added light
 * (arms.ts barAddUniforms: skelstart on the skeleton times baraddlen; baraddq) at the arms' current sliders, as one
 * JSON string, a key of the lanes' plane; null where the arms draw no added bar. Reads no frame and no memo (the
 * main thread's probe of the plane builds nothing).
 */
export const drawnBarKey = (context: IllContext): string | null => {
  const p = context.paramsOf?.("arms") ?? armsDefaultsOn(context.template);
  if (!((p.baradd ?? 0) > 0)) return null;
  const length = (skeletonOn(p) ? (p.skelstart ?? 1) : 1) * (p.baraddlen ?? 1);
  return length > 0 ? JSON.stringify({ length, slim: p.baraddq ?? 1 }) : null;
};

const MAX = LANE_MAP.shapeMax.toFixed(1);

/**
 * S119 (A): the smudge's uniform - x its opacity (0 off), y its warmth (the passes at full opacity y times (1, 0.4, 0.15):
 * 0 grey, every channel taken alike), z its spread (the opacity's rise with the strand's shape), w the tatter's contrast
 * (3 as S118 drew it).
 */
export function smudgeUniform(p: IllParams): [number, number, number, number] {
  const warm = Math.min(1, Math.max(0, p.smudgeWarm ?? DEFAULTS.smudgeWarm));
  return [Math.min(1, Math.max(0, p.smudge ?? DEFAULTS.smudge)), warm, Math.max(0.2, p.smudgeSpread ?? DEFAULTS.smudgeSpread), Math.max(0.5, p.tatterContrast ?? DEFAULTS.tatterContrast)];
}

/** S120 (B): the smudge's second uniform - x its filter law (0 S119's mix, 1 the filter), y its width taps' spacing, kpc (0 none); z, w the filter's green and blue passes at full opacity. */
export function smudge2Uniform(p: IllParams): [number, number, number, number] {
  return [Math.min(1, Math.max(0, p.smudgeLaw ?? DEFAULTS.smudgeLaw)), Math.max(0, p.smudgeWidth ?? DEFAULTS.smudgeWidth) * 1e-3,
    Math.min(1, Math.max(0.02, p.smudgeGreen ?? DEFAULTS.smudgeGreen)), Math.min(1, Math.max(0.01, p.smudgeBlue ?? DEFAULTS.smudgeBlue))];
}

export const lanes: IllFeature = {
  id: "lanes",
  label: "dust lanes",
  about: "Dust lanes along the arms' ridges and the bar's leading edges, with feathers: placed by the published arm pieces and bar, their wander, breaks and branches the viewer's own drawing.",
  controls: CONTROLS,
  glsl: /* glsl */ `
  uniform float illLanesDepth;
  uniform float illLanesInk;
  uniform float illLanesRed;
  uniform float illLanesHard;
  uniform float illLanesMottle;
  uniform float illLanesGrain;
  uniform float illLanesRust;
  uniform vec4 illLanesPaint;
  uniform vec3 illLanesFollow;
  uniform vec4 illLanesFollowBar;
  uniform vec2 illLanesFollowDisc;
  uniform vec4 illLanesTatter;
  uniform vec2 illLanesTatter2;
  // S119 (A): x the smudge's opacity (0 off), y its warmth (the passes at full opacity y (1, 0.4, 0.15)), z its spread, w the
  // tatter's contrast.
  uniform vec4 illLanesSmudge;
  // S120 (B): x the smudge's filter law (0 the mix), y its width taps' spacing, kpc (0 none), z, w the filter's green and blue passes.
  uniform vec4 illLanesSmudge2;
  // S120 (B): x the smudge's scatter off its line, kpc (0 none), y the scatter's grain, kpc, z its grey edge.
  uniform vec3 illLanesSmudge3;
  // (A prototype: the arms' drawn light multiplier, defined in arms.ts's GLSL after this feature's; S114.)
  vec3 illArmsShaped(vec2 rp);
  // A lattice hash (lowbias32 over the two cell numbers) and smooth value noise in [0, 1] over the plane, kpc: the
  // mottle's. Integers only, so it is the same on every GPU; no clock, no frame.
  float illLanesHash(ivec2 p) {
    uint h = (uint(p.x) * 0x9E3779B1u) ^ (uint(p.y) * 0x85EBCA77u + 0x27D4EB2Fu);
    h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16;
    return float(h >> 8) * (1.0 / 16777216.0);
  }
  float illLanesNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 u = f * f * (3.0 - 2.0 * f);
    ivec2 q = ivec2(i);
    return mix(mix(illLanesHash(q), illLanesHash(q + ivec2(1, 0)), u.x), mix(illLanesHash(q + ivec2(0, 1)), illLanesHash(q + ivec2(1, 1)), u.x), u.y);
  }
  // The map holds sqrt(shape / ${MAX}) (lanesMap.ts): shape 1 at the centre of one full strand, more where strands
  // cross (at most 1.6 here: a crossing is a darker knot, never a hole). The edge: between the soft stroke as drawn and
  // an inked one - nothing under a quarter of a strand's depth, the whole of it from 0.6.
  // S120 (B): the shape from a given read of the map's R (s) at rp - the stroke as drawn (illLanesShapeRaw) or the
  // smudge's widened read (illLanesVeil) - through the same following, mottle, tatter and edge.
  float illLanesShapeOf(vec2 rp, float s);
  float illLanesShapeRaw(vec2 rp) {
    if (illLanesDepth <= 0.0 || rp.x >= rHi) return 0.0;
    return illLanesShapeOf(rp, illMap(rp).r);
  }
  float illLanesShapeOf(vec2 rp, float s) {
    float shape = ${MAX} * s * s;
    if (shape <= 0.0) return 0.0;
    // S114 (B): the ink following the arm's drawn light (the arms' band share, the map's B as sqrt), the drawn bar's
    // ellipse (illLanesFollowBar: x its half-length times the exemption, y the axis ratio, z the angle) exempt.
    if (illLanesFollow.x > 0.0) {
      float sb = illMap(rp).b;
      // illLanesFollowBar.w 1: the arms' drawn multiplier itself (illArmsShaped, its mean over the channels: the band
      // against its ring's mean, the inner fade, the core's dimming), declared above and defined in arms.ts's GLSL.
      float lv = sb * sb;
      if (illLanesFollowBar.w > 0.5) { vec3 al = illArmsShaped(rp); lv = (al.r + al.g + al.b) / 3.0; }
      // The disc's own light under the multiplier: an exponential of illLanesFollowDisc.y kpc, 1 at .x kpc (y 0: none).
      if (illLanesFollowDisc.y > 0.0) lv *= exp((illLanesFollowDisc.x - rp.x) / illLanesFollowDisc.y);
      float g = smoothstep(illLanesFollow.y, illLanesFollow.z, lv);
      if (illLanesFollowBar.x > 0.0 && rp.x < 1.4 * illLanesFollowBar.x) {
        float x = rp.x * cos(rp.y);
        float y = rp.x * sin(rp.y);
        float X = (x * cos(illLanesFollowBar.z) + y * sin(illLanesFollowBar.z)) / illLanesFollowBar.x;
        float Y = (y * cos(illLanesFollowBar.z) - x * sin(illLanesFollowBar.z)) / (illLanesFollowBar.x * illLanesFollowBar.y);
        g = mix(1.0, g, smoothstep(1.0, 1.33, sqrt(X * X + Y * Y)));
      }
      shape *= mix(1.0, g, illLanesFollow.x);
      if (shape <= 0.0) return 0.0;
    }
    // The mottle: the stroke's depth swelled and thinned over the plane at the grain's length and a third of it, so an
    // inked edge is ragged and a lane has holes and knots at any zoom (the map's texels do not limit it).
    if (illLanesMottle > 0.0) {
      vec2 xy = rp.x * vec2(cos(rp.y), sin(rp.y)) / max(illLanesGrain, 1e-3);
      float m = 0.6 * illLanesNoise(xy) + 0.4 * illLanesNoise(xy * 3.1 + vec2(17.3, 5.9));
      shape *= max(1.0 + illLanesMottle * (2.0 * m - 1.0) * 1.6, 0.0);
    }
    // S118 (A): the tatter - a fine noise (three octaves from the tatter's grain down) eats the stroke where it is low,
    // more at the stroke's margins than at its core, and swells and thins what is left: ragged, broken edges, the
    // ground showing through, pools and thin places along and across every piece; 0 the stroke as before.
    if (illLanesTatter.x > 0.0) {
      float n;
      if (illLanesTatter2.x > 1.0) {
        // Drawn out along the arc (the arms run nearly round): the noise over (R, R phi / stretch), read twice with
        // its seam at phi 0 and at phi pi and blended so neither seam shows.
        float g = max(illLanesTatter.y, 1e-4);
        float a = rp.y;
        float b = rp.y < 3.14159265 ? rp.y + 3.14159265 : rp.y - 3.14159265;
        vec2 qa = vec2(rp.x, rp.x * a / illLanesTatter2.x) / g;
        vec2 qb = vec2(rp.x, rp.x * b / illLanesTatter2.x) / g + vec2(19.3, 7.1);
        float na = 0.5 * illLanesNoise(qa + vec2(41.7, 13.1)) + 0.3 * illLanesNoise(qa * 2.3 + vec2(7.9, 29.3)) + 0.2 * illLanesNoise(qa * 5.3 + vec2(3.1, 61.7));
        float nb = 0.5 * illLanesNoise(qb + vec2(41.7, 13.1)) + 0.3 * illLanesNoise(qb * 2.3 + vec2(7.9, 29.3)) + 0.2 * illLanesNoise(qb * 5.3 + vec2(3.1, 61.7));
        float w = 0.5 - 0.5 * cos(a);
        // The blend's middle is flatter than either: its spread restored.
        n = 0.5 + (mix(nb, na, w) - 0.5) / sqrt(w * w + (1.0 - w) * (1.0 - w));
      } else {
        vec2 q = rp.x * vec2(cos(rp.y), sin(rp.y)) / max(illLanesTatter.y, 1e-4);
        n = 0.5 * illLanesNoise(q + vec2(41.7, 13.1)) + 0.3 * illLanesNoise(q * 2.3 + vec2(7.9, 29.3)) + 0.2 * illLanesNoise(q * 5.3 + vec2(3.1, 61.7));
      }
      float u = clamp(0.5 + illLanesSmudge.w * (n - 0.5), 0.0, 1.0);
      float thr = illLanesTatter.z * (1.2 - min(shape, 1.0));
      float tat = shape * smoothstep(thr - illLanesTatter2.y, thr + illLanesTatter2.y, u) * (1.0 - illLanesTatter.w + 2.0 * illLanesTatter.w * u);
      shape = mix(shape, tat, illLanesTatter.x);
      if (shape <= 0.0) return 0.0;
    }
    float inked = smoothstep(0.25, 0.6, shape) * (1.0 + 0.5 * max(shape - 1.0, 0.0));
    return min(mix(shape, inked, illLanesHard), 1.6);
  }
  // S115 (B): the shape kept from one read to the next at the same point (the dust's share and the paint read it at
  // each sub-step's point, the veil at the screen's): the same value, read once.
  vec2 illLanesMemoAt = vec2(-1.0);
  float illLanesMemo = 0.0;
  float illLanesShape(vec2 rp) {
    if (rp == illLanesMemoAt) return illLanesMemo;
    illLanesMemo = illLanesShapeRaw(rp);
    illLanesMemoAt = rp;
    return illLanesMemo;
  }
  float illLanesAv(vec2 rp) {
    // S108 (the grazing handover, index.ts illGraze): the ink's share handed to the dust's own layer as the ray grazes
    // (the veil, on the thin screen, is faded by the registry), so an edge-on disc keeps the lanes as dust in its layer.
    float ink = illGraze >= 1.0 ? illLanesInk : illLanesInk * illGraze;
    return illLanesDepth * (1.0 - ink) * illLanesShape(rp);
  }
  // The ink: the grains' own depth per magnitude in each channel, its spread about the middle channel's times the
  // redness (0 grey, 1 the grains' own).
  vec3 illLanesVeil(vec2 rp) {
    // S119 (A): the smudge - a translucent tint over the light: opacity x where a strand is full (1 - exp(-z shape), over
    // its value at 1, so a crossing or a swell of the tatter is a darker heart; a higher z spreads it toward the margins), the red passed and the
    // green and blue taken to their passes: brown over the blue cloud, never black (at most 0.95 opaque).
    if (illLanesSmudge.x > 0.0) {
      float sh;
      // S120 (B): the scatter - the smudge's read point moved along the radius by a noise over the plane (two octaves),
      // so its stroke breaks into pieces strewn across the arm; the following, mottle and tatter read the moved point.
      if (illLanesSmudge3.x > 0.0) {
        vec2 xy = rp.x * vec2(cos(rp.y), sin(rp.y)) / max(illLanesSmudge3.y, 1e-3);
        float w = 0.65 * illLanesNoise(xy + vec2(71.3, 23.9)) + 0.35 * illLanesNoise(xy * 2.7 + vec2(5.3, 87.1));
        rp.x += illLanesSmudge3.x * (2.0 * w - 1.0) * 2.0;
      }
      if (illLanesSmudge2.y > 0.0) {
        // S120 (B): the smudge widened across the stroke in the shader (the map's keys - its line, the pink's and the
        // sparkle's - unmoved): the map's R read at five points along the radius (the arms run nearly round, so
        // across them), y kpc apart, and blurred (0.36, 0.22 either side, 0.1 at two steps), once per ray.
        if (illLanesDepth <= 0.0 || rp.x >= rHi) return vec3(1.0);
        float d = illLanesSmudge2.y;
        float s = 0.36 * illMap(rp).r + 0.22 * (illMap(rp + vec2(d, 0.0)).r + illMap(rp - vec2(d, 0.0)).r)
          + 0.1 * (illMap(rp + vec2(2.0 * d, 0.0)).r + illMap(rp - vec2(2.0 * d, 0.0)).r);
        sh = illLanesShapeOf(rp, s);
      } else {
        sh = illLanesSmudge3.x > 0.0 ? illLanesShapeRaw(rp) : illLanesShape(rp);
      }
      if (sh <= 0.0) return vec3(1.0);
      float a = min(0.95, illLanesSmudge.x * (1.0 - exp(-illLanesSmudge.z * sh)) / (1.0 - exp(-illLanesSmudge.z)));
      vec3 mixed = vec3(1.0) - a * (vec3(1.0) - illLanesSmudge.y * vec3(1.0, 0.4, 0.15));
      // S120 (B): the filter law (illLanesSmudge2.x; 0 the mix above): each channel's pass at full opacity, from a
      // neutral 0.45 (warmth 0) to (1, z, w), to the power of the opacity - its red over its blue as steep at a
      // light smudge as at a dark one.
      if (illLanesSmudge2.x <= 0.0) return mixed;
      vec3 filt = pow(max(mix(vec3(0.45), vec3(1.0, illLanesSmudge2.z, illLanesSmudge2.w), illLanesSmudge.y), vec3(0.01)), vec3(a));
      // The grey edge (illLanesSmudge3.z): the filter's colour drawn to its own grey where the smudge is thin.
      if (illLanesSmudge3.z > 0.0) filt = mix(filt, vec3(dot(filt, vec3(0.2126, 0.7152, 0.0722))), illLanesSmudge3.z * (1.0 - a / 0.95));
      return mix(mixed, filt, illLanesSmudge2.x);
    }
    float av = illLanesDepth * illLanesInk * illLanesShape(rp);
    if (av <= 0.0) return vec3(1.0);
    vec3 law = max(vec3(cloudExt.g) + illLanesRed * (cloudExt - vec3(cloudExt.g)), vec3(0.02 * cloudExt.g));
    // S112 (B): the ink's law drawn toward a fixed red-brown one (red passed, green and blue held alike), so a lane over the arms'
    // blue-white reads red-brown (the goal's) rather than olive or orange (blue held most); 0 the grains' law as above.
    if (illLanesRust > 0.0) law = mix(law, cloudExt.g * vec3(0.35, 1.0, 1.1), min(illLanesRust, 1.0));
    // S115 (B): the ink never darker than a brown wash of the light under it - the veil falls to the floor's tint
    // (x its level, y its warmth: white to a fixed brown) and no further, however deep the lane; 0 none (as before).
    if (illLanesPaint.x > 0.0) {
      vec3 least = illLanesPaint.x * mix(vec3(1.0), vec3(1.0, 0.58, 0.4), illLanesPaint.y);
      return least + (vec3(1.0) - least) * exp(-av * law);
    }
    return exp(-av * law);
  }
  // S115 (B): the ink's own body colour - a red-brown light ADDED under the veil where the lane is (z its light at
  // 8 kpc in the glow's unit, w the scale length of its fall with radius, kpc; 0 flat), rising with the lane's depth
  // to its full light at about one magnitude. A multiplier cannot make brown of a blue ground (it makes dark grey):
  // with this a lane over the faint blue between the arms' stars reads brown as the goal's painted lanes do.
  vec3 illLanesGlow(vec2 rp) {
    if (illLanesPaint.z <= 0.0) return vec3(0.0);
    float av = illLanesDepth * illLanesInk * illLanesShape(rp);
    if (av <= 0.0) return vec3(0.0);
    float fall = illLanesPaint.w > 0.0 ? exp((8.0 - rp.x) / illLanesPaint.w) : 1.0;
    return illLanesPaint.z * fall * (1.0 - exp(-2.0 * av)) * vec3(1.0, 0.3, 0.1);
  }
`,
  hooks: { dustAv: "illLanesAv", veil: "illLanesVeil", glow: "illLanesGlow" },
  arrays: LANE_ARRAYS,
  map: {
    channels: ILL_MAP_CHANNELS.lanes,
    build: (p, context) => {
      const shape = shapeOf(p);
      const skel = (shape.skeleton ?? 0) >= 0.5 ? lanesSkeletonKey(context) : null;
      const bar = (shape.barDrawn ?? 0) >= 0.5 && (shape.barDepth ?? 0) > 0 ? drawnBarKey(context) : null;
      return [mapPlane(context.frame, shape.trace >= 0.5 || skel !== null ? context.template : null, skel, bar, ...SHAPE_KEYS.map((k) => shape[k]))];
    },
  },
  uniforms: (p, context) => {
    const follow = Math.min(1, Math.max(0, p.follow ?? DEFAULTS.follow));
    const from = p.followFrom ?? DEFAULTS.followFrom;
    // The drawn bar (arms.ts barAddUniforms at the arms' current sliders): x its half-length, 0 where none is drawn.
    let bar: [number, number, number, number] = [0, 0.4, 0, 0];
    const exempt = p.followBar ?? DEFAULTS.followBar;
    if (follow > 0 && exempt > 0 && context?.frame) {
      const a = barAddUniforms(context.paramsOf?.("arms") ?? armsDefaultsOn(context.template), context.frame).illArmsBarAdd;
      if (a[0] > 0) bar = [a[0] * exempt, Math.max(0.05, a[1]), a[2], 0];
    }
    bar[3] = (p.followLight ?? DEFAULTS.followLight) >= 0.5 ? 1 : 0;
    return {
      illLanesFollow: [follow, from, Math.max(from + 0.01, p.followTo ?? DEFAULTS.followTo)] as [number, number, number],
      illLanesFollowBar: bar,
      illLanesFollowDisc: [p.followAt ?? DEFAULTS.followAt, p.followScale ?? DEFAULTS.followScale] as [number, number],
      illLanesTatter: [
        Math.min(1, Math.max(0, p.tatter ?? DEFAULTS.tatter)),
        Math.max(1, p.tatterGrain ?? DEFAULTS.tatterGrain) * 1e-3,
        Math.min(1, Math.max(0, p.tatterBite ?? DEFAULTS.tatterBite)),
        Math.min(1, Math.max(0, p.tatterSwell ?? DEFAULTS.tatterSwell)),
      ] as [number, number, number, number],
      illLanesTatter2: [Math.max(1, p.tatterStretch ?? DEFAULTS.tatterStretch), Math.max(0.02, p.tatterSoft ?? DEFAULTS.tatterSoft)] as [number, number],
      illLanesSmudge: smudgeUniform(p),
      illLanesSmudge2: smudge2Uniform(p),
      illLanesSmudge3: [Math.max(0, p.smudgeScatter ?? DEFAULTS.smudgeScatter) * 1e-3, Math.max(10, p.smudgeScatterGrain ?? DEFAULTS.smudgeScatterGrain) * 1e-3, Math.min(1, Math.max(0, p.smudgeEdgeGrey ?? DEFAULTS.smudgeEdgeGrey))] as [number, number, number],
      illLanesDepth: p.depth ?? DEFAULTS.depth,
      illLanesInk: p.ink ?? DEFAULTS.ink,
      illLanesRed: p.redness ?? DEFAULTS.redness,
      illLanesHard: p.hardness ?? DEFAULTS.hardness,
      illLanesMottle: p.mottle ?? DEFAULTS.mottle,
      illLanesGrain: (p.grain ?? DEFAULTS.grain) * 1e-3,
      illLanesRust: p.rust ?? DEFAULTS.rust,
      illLanesPaint: [
        Math.min(0.95, Math.max(0, p.floor ?? DEFAULTS.floor)),
        Math.min(1, Math.max(0, p.floorWarm ?? DEFAULTS.floorWarm)),
        Math.max(0, p.paint ?? DEFAULTS.paint),
        Math.max(0, p.paintScale ?? DEFAULTS.paintScale),
      ] as [number, number, number, number],
    };
  },
};
