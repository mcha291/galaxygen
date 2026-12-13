# BRIEF — after S120: the Milky Way's stars given a bright end; the viewer opens in under a minute; the dust's blue-grey explained (D291, BUILD_VIII 171-174)

**First, plainly: only the Milky Way's stars changed in the picture.** About three dozen now stand out as crisp white
points on the arms (S119 had none) - still far too few (the goal has many times as many, between the arms too), only
on the arm crests, strung like beads on two thin arms, and close up a touch too large and flat. The arms are still
"frosted" (a step bluer, a step less sparkle) where the goal's are thin cyan ribbons. Full view slightly nearer than
S119; close view slightly nearer to one reader, the same at a glance to another; edge-on the same. **The dust** was tried again and did not reach its goal: it is off, the picture
S119's. But the cause of S119's blue-grey dust is found: the Milky Way's colour grade tints faint light blue. **NGC
4414** is untouched (S119's bytes). **The viewer now opens the Milky Way in under a minute instead of four to
five minutes** from a fresh browser (stars at about 20 s, the whole frame at 43 to 53 s by the review), and no longer freezes when a layer is turned on. You will SEE a change: while the
shaders link, PART of a frame can show (an object not yet linked is left out) and fills in as the rest links -
expected, not a fault. NGC 4414's first view still about three minutes (halved). Frames: `docs/pictures/s120/`.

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

## What S120 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
The Milky Way's large stars: `arms.sparklehuge` (how many), `sparklehugesize` 8 (11 read as "snowballs", 6.5 barely
stood out), `sparklehugegain` 3 (5 is the step up), `sparklehugeafter` 1 (drawn after the bloom: at 0 they turn to
milky puffs), `sparklehugespace` (spacing). The arms' sparkle: `sparkleblue` 0.5, `sparklelav` 0, `sparklegain` 65000.
**Built and off - try them:** `lanes.smudgeLaw` 1 with the candidate "Phi" in D291 (brown, but torn crisp patches
with gold edges). Earlier turned-down sliders as they were (`lanes.tatter`, `arms.outertint`, `lanes.smudge`, ...).

## The state (2026-12-12)
On your "continue until i say to stop" S120 opened from S119's close and closes into `main`; S121 follows unless you
say stop. Three Opus builders (two cut off by an app restart and resumed), three early readers. Head 22ecd658. **No
model byte moved**; register 117 open = 50 + 67, 104 discharged. GitHub: S120's run dispatched. Next: #240, D292.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-186 stand (some values re-ruled by later rulings). S120's: 187. the Milky Way's stars have a bright end (crisp points
after the bloom, spaced): too few, only on the crests. 188. the sparkle blue-white, a step dimmer: the frost eased, not
cured. 189. the dust's kind NOT achieved; the cause of the blue-grey found (the grade); the filter built and off.
190. shaders linked ahead and side by side: the Milky Way complete in under a minute; part of a frame can show while linking.
191. first-frame times read at every close. 192. a reader naming a KIND gets a second pass on the cause, not a value. 193. the held frame stays while a shader links (the review's half-drawn frame). 194. a floc slider on the Milky Way relinks everything once, minutes (not mended). 195. first-load worker jobs to be timed quiet.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it needs
`main` merged into it, D274 before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's remaining rows; your
owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list, in `git show
batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a moved committed frame is a defect. NO spare sampler in the march; a new
  map plane is a NAMED pure memo; edge-on takes the handover. Capture the MERGED head, re-pick it.
- Judge at BOTH ranges beside the last close's frames at full size; find a cause by switching terms off; a number is
  not a picture: read a thing's own colour. Prototype at the stage where the thing is drawn (the grade comes after).
- A brief gives an END and the least strength; "not reached" is a result. Read a merged head before any pick and every
  set of picks again; a reader naming a KIND gets a second pass, not a value; let a reader choose among captured sizes.
- Two features reading one map are one feature. Never chain a commit after an edit; a pinned default moves with its
  test. Commit at every step: an app restart then loses only the servers. Timings only from a fresh browser.
