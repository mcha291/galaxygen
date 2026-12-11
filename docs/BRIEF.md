# BRIEF — after S116: the Milky Way's arms as cloud round a wrapped bar, NGC 4414's heaps (D287, BUILD_VIII 152-156)

**First, plainly: the Milky Way moved nearer its goal again; NGC 4414 is about where S115 left it.** **The Milky
Way**: its arms now have the goal's cloudy teal-blue body with the stars on it, thin continuous lanes, outer arcs that
fray into wisps, and a first arm wound close round a rounded cream bar. **Still unlike:** the bar sits in a pale lens
(the bloom of its own light - yours to rule, below); the inner arms close as nested rings; two widely spaced major
arms where the goal has four or more tightly packed ones (code); by the tool too much dark between the arms. The
"light falls too fast outward" of S115 was a misread number and is withdrawn. **NGC 4414**: rounded heaps of light
between its bands - the photograph's fine grain for the first time. **Still unlike:** its dust darker and harder than
the photograph's soft brown net (still missing), redder inside, too few bright points. Frames: `docs/pictures/s116/`.

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.
- New, smaller: the Milky Way's bloom draws the pale lens round its bar; only the bloom's strength removes it (137).
  And a browser without float colour buffers draws nothing at all (146): enter it in the register or not.

## What S116 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
The Milky Way: `arms.baraddround*` (the bar's rounded body), `arms.skelwrap*` (the first arm round the bar),
`arms.cloud*` (the cloudy body; `cloudfray`, `cloudsoft`, `cloudfall`, `cloudout` its frayed outer edge),
`arms.sparklegraze` (the edge-on fade), `knots.barEndLoose`. NGC 4414: `floc.heap*` (the heaps; `heap` 0 turns them
off). Both: `grade.expbloom`, `grade.exproll` - try the exposure at +3.

## The state (2026-12-11)
On your "continue until i say to stop" S116 opened from S115's close and closes into `main`; S117 follows unless you
say stop. Three Opus builders and one Fable, two early readers, a second pass on the Milky Way. Final code head
41baa703. **No byte under `model/galaxy` moved** (hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104
discharged. GitHub: `main` at S115's close (48724882756) green; S116's dispatched. Next: #240, D288.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-136 stand (some values re-ruled by later rulings). S116's: 137. the Milky Way's bar a rounded ellipse, its light let
down; the lens round it is the bloom, left for you. 138. its first arm wraps close round the bar. 139. its ribbons a
cloudy body frayed outward, fewer dots. 140. its lanes finer; the bar-end pink loose. 141. NGC 4414's heaps from 3
to 7 kpc, S115's rim kept. 142. the bloom and the brightness follow the exposure (both). 143. the sparkle's edge-on
fade at 0.4. 144. the tool's "slope" is a texture measure: S115's fall-off defect withdrawn. 145. two independent
readings a session. 146-148. found and left open: no picture without float buffers; the remount warnings; the
look-switch probe's blank frame. 149-150 (the review): on a REROLL the wrap can close into a ring; the EXPOSURE slider is much weaker now.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it
also needs `main` merged into it, and D274 enters before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's
remaining rows; your owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list,
in `git show batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a moved committed frame is a defect. NO spare sampler in the march; a new
  map plane is a NAMED pure memo; anything on screen edge-on takes the handover. Capture the MERGED head, re-pick it.
- Judge every pass at BOTH ranges beside the last session's at full size. Lists from FORM, with what must NOT be lost.
- Find the cause by switching terms off before the cure (S116: the lens was the bloom, the cut-out puffs the crest
  mask). A pick answering one finding is read against the reader's WHOLE list. Read what a tool computes before
  writing a defect from its number. An independent reader after EVERY merge of substance.
- Never chain a commit after an edit in one command; a pinned default moves with its test. A watchdog before any long
  agent run; three builders at most; no full suite here.
