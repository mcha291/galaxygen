# BRIEF — after S119: the Milky Way's stars as soft white points, its pink as ragged scraps; NGC 4414's bands broken into puffs (D290, BUILD_VIII 167-170)

**First, plainly: no view further than S118, two nearer.** **The Milky Way** close up is nearer: a dense dust of soft
white stars and torn hot-pink scraps, the goal's kinds (no square stars, no blue discs, no pink ball). Its full view is
about S118's. **Still unlike:** no star stands out (the goal has a few dozen big soft-glowing ones); the inner arms
frosted white where the goal's are cyan; the dust smooth brown strokes, not soft smoky smudges; one arm's pink a
column of beads. **NGC 4414**'s full view is nearer: its solid dark ribbons are broken into clotted brown dust. Still a
streaky ground, not small puffs; dabs, not a web of fine threads; "mud" close up; an orange inner disc; knots as single
white points (43 against 97). Two of three builders said their goal was NOT reached, and one left its work off: the
method working (each said what it learnt). Frames: `docs/pictures/s119/`.

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.
- Smaller: the Milky Way's bloom is a slider, `grade.bloomwide` (0.15: at 1 a pale lens, at 0 a dark hole; 152).
  A browser without float colour buffers draws nothing at all (146): enter it in the register or not.

## What S119 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
The Milky Way: `arms.sparklesize` / `sparklebigsize` / `sparklegain` / `sparklefield` (the stars; 50000 read too faint,
120000 salt), `brights.count` 0 (the blue discs gone), `knots.corePink` / `coreGain` / `total` / `sizeMax` (the pink).
NGC 4414: `floc.sweepClot`, `sweepPuffLight` (the puffs). **Built and off - try them:** `lanes.smudge` with
`smudgeWarm`, `smudgeSpread`, `tatterContrast` (a see-through brown dust: blue-grey at the full view so far),
`brights.white` / `halo` (a huge white ball). S118's turned-down sliders are as they were (`lanes.tatter` 0.2,
`arms.outertint` 0.5, `brights.cross` 0, `floc.haloGlow` 0.03).

## The state (2026-12-12)
On your "continue until i say to stop" S119 opened from S118's close and closes into `main`; S120 follows unless you
say stop. Three Opus builders, two early readers. Final code head 263e857c. **No byte under `model/galaxy` moved**
(hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104 discharged. GitHub: S118's run 48946000662 GREEN
(1860 passed); S119's dispatched. Next: #240, D291.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-179 stand (some values re-ruled by later rulings). S119's: 180. the stars one population of soft white points, the
bright-stars layer off: no star stands out yet. 181. the pink ragged scraps without a white ball: the bead column open.
182. the Milky Way dust's kind NOT achieved; the see-through brown built and off. 183. NGC 4414's bands broken into
clotted puffs: the web of threads NOT achieved. 184. the method: an END per brief, the least strength, a prototype
first, a reading before any pick. 185. a pick between two read states may go to the writer's reading alone. 186. the shaders link slowly cold (minutes to a first frame in a fresh browser; turning the bright stars on freezes the page once): named, not mended.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it needs
`main` merged into it, D274 before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's remaining rows; your
owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list, in `git show
batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a moved committed frame is a defect. NO spare sampler in the march; a new
  map plane is a NAMED pure memo; edge-on takes the handover. Capture the MERGED head, re-pick it.
- Judge at BOTH ranges beside the last close's frames at full size; find a cause by switching terms off; when readers
  name a defect in new words each time, find what they share. A number is not a picture: read a thing's own colour.
- A brief gives an END and the least strength; "not reached" is a result. Read a merged head before any pick and every
  set of picks again; a pick after "too little" is HALF of what a sheet of tiles flatters; no close on a view further.
- Two features reading one map are one feature. Never chain a commit after an edit; a pinned default moves with its
  test. A watchdog that checks each agent's last file; three builders at most; no full suite here; the machine's clock.
