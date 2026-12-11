# BRIEF — after S117: the Milky Way's four even arms, its dust as flecks; NGC 4414's warm brown bands (D288, BUILD_VIII 157-161)

**First, plainly: the Milky Way took its largest step in composition since S111; NGC 4414 is a little nearer.** **The
Milky Way**: four even arms, each winding about once, fill the disc with lit lavender between them - the goal's
layout; the bar lies on a soft blue basin, its pale lens gone; the pink small ragged blots. **Still unlike:** the dust
is a few short brown flecks on the inner arms and none further out, where every arm of the goal carries a long
red-brown lane; the disc is smaller in the frame; the outer arms stay bright to their ends; close up the pink is hot
and one arc has no dust. **NGC 4414**: its dust warm brown, its bands long and unbroken. **Still unlike:** no fine web
of dust lanes, a quarter of the photograph's bright points, a crisp rim where the photograph's fades, redder inside.
Frames: `docs/pictures/s117/`.

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.
- Smaller: the Milky Way's bloom is now a slider, `grade.bloomwide` (0.15: at 1 a pale lens, at 0 a dark hole; 152).
  A browser without float colour buffers draws nothing at all (146): enter it in the register or not.

## What S117 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
The Milky Way: `arms.skelpitch`, `arms.skelwrapfloor` (the arm pattern; reroll it - no ring), `grade.bloomwide`,
`lanes.weave*` and `lanes.mottle` (the dust flecks), `knots.complexes`, `arms.sparklegraze*`; try exposure +2
(`grade.exproll`). NGC 4414: `floc.inkOpaque`, `floc.cap`, `floc.sweepBreak` (gaps in the bands, off),
`floc.sweepWhorl` (an inner whorl, off), `floc.sparkOffBands`. Both: switch looks - the last frame is held, no blank.

## The state (2026-12-12)
On your "continue until i say to stop" S117 opened from S116's close and closes into `main`; S118 follows unless you
say stop. Four Opus builders, two early readers. Final code head 8bf022a0. **No byte under `model/galaxy` moved**
(hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104 discharged. GitHub: S116's run 48788990849 read in the
session; S117's dispatched. Next: #240, D289.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-150 stand (some values re-ruled by later rulings). S117's: 151. the Milky Way's arms four equal spirals, the wrap
bounded (no ring on a reroll), the disc at 0.8. 152. its bloom's wide blur nearly off (0.15). 153. exposure roll-off
0.5 on the Milky Way, 1 on NGC 4414. 154. a held frame over a look switch (8 s at most). 155. its dust short mottled
flecks. 156. its pink ragged blots, no large complexes. 157. its disc lit between the arms (arm contrast about 1.75
against 1.83). 158. the sparkle's edge-on fade per point. 159. NGC 4414's dust warm brown, its bands unbroken.
160. its points kept off the dust, still too few; the whorl off. 161. star sizes not achieved. 162. a reader after
the merge and after the picks. 163. more dust kept on the outer arcs. 164. the lanes job 2.7x dearer, NOT mended. 165. the held frame released on a steady view.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it
also needs `main` merged into it, and D274 enters before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's
remaining rows; your owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list,
in `git show batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a moved committed frame is a defect. NO spare sampler in the march; a new
  map plane is a NAMED pure memo; anything on screen edge-on takes the handover. Capture the MERGED head, re-pick it.
- Judge every pass at BOTH ranges beside the last session's at full size. Lists from FORM, with what must NOT be lost.
- Find the cause by switching terms off before the cure. Removing a flaw can leave its opposite (the lens gone, a dark
  hole). When readers name a defect in new words each time, find the property they share (the dust: a smooth stroke).
- A test moves a slider by a step from its default, never to a fixed number. Start a dependent lane after its parent.
- Never chain a commit after an edit in one command; a pinned default moves with its test. A watchdog before any long
  agent run; three builders at most; no full suite here; an independent reader after every merge and every pick.
