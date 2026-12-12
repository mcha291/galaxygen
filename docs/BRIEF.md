# BRIEF — after S118: the Milky Way's longer arms and dust on every arc; most of the new drawing taken back (D289, BUILD_VIII 162-166)

**First, plainly: a little nearer than S117 as a whole, after a session that first went further.** Four builders'
work, merged, was read FURTHER from the goals on four of six views; two rounds of picks took most of it back out. **The
Milky Way**: arms that reach further and fade at their ends like the goal's, no stray glows at the rim, dust on every
arc, a brighter bar core. **Still unlike:** the goal's arms are broad bright ribbons with ragged red-brown threads and
pink blots woven through; ours narrower on a slightly greyer disc, the dust smooth strokes, the pink small dots, the
bright stars soft blue discs; a pale seam close up. **NGC 4414**: a fine warm whorl round the nucleus, else S117's;
still dark bands on a blotchy gold field, single white points for knots (30 against 97). Frames: `docs/pictures/s118/`.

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

## What S118 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
Left on, the Milky Way: `arms.skelouter` / `skelfade` (the longer arms), `arms.baraddcore`, `lanes.outerRadius` and
`lanes.follow` (dust on every arc), `brights.count` (500), `edge.grazeRadius`. NGC 4414: `floc.sweepWhorl`,
`floc.sparkBandMargin`. **Built and turned down - try them up:** `lanes.tatter` (0.2; 1 read as coffee grounds),
`arms.outertint` (0.5; 1.5 grey), `brights.cross` (0; glints, "a Christmas card"), `floc.haloGlow` (0.03; 0.12 a
grainy blue fog), `floc.sparkGroup` / `sparkRank` / `sparkSingles` (knots of many: confetti).

## The state (2026-12-12)
On your "continue until i say to stop" S118 opened from S117's close and closes into `main`; S119 follows unless you
say stop. Four Opus builders, three early readers. Final code head 47fc96e8. **No byte under `model/galaxy` moved**
(hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104 discharged. GitHub: S117's run 48878776626 GREEN
(1860 passed); S118's dispatched. Next: #240, D290.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-165 stand (some values re-ruled by later rulings). S118's: 166. the arms to 15.5 kpc, fading; the disc's edge
S117's. 167. the Milky Way's edge-on handover. 168. the outer grey tint at a third; the outer colour NOT achieved, not
to be chased with grey. 169. the bar's bright core. 170. the dust S117's strokes on every arc, tatter 0.2: its kind
NOT achieved. 171. 500 bright stars, no glints: star sizes NOT achieved. 172. the pink S117's colour, a little larger;
dots, not blots: open. 173. the pale seam NOT cured. 174. NGC 4414's knots S117's values on the new placement: NOT
achieved. 175. its whorl on. 176. its outer glow faint. 177. the lanes map at half S117's cost. 179. the held frame also ends on a clock (the review's mend). 178. a reading after every
merge and every pick; no close on a reading that calls any view further than the last close.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it needs
`main` merged into it, D274 before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's remaining rows; your
owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list, in `git show
batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a moved committed frame is a defect. NO spare sampler in the march; a new
  map plane is a NAMED pure memo; anything on screen edge-on takes the handover. Capture the MERGED head, re-pick it.
- Judge at BOTH ranges beside the last close's frames at full size; find a cause by switching terms off. When readers
  name a defect in new words each time, find what they share (the dust: an opaque stroke). A number is not a picture.
- A lane hands back at the LEAST strength that shows its change; a brief says where to stop. Read a merged head before
  any pick; read every set of picks again; take strength back item by item until no view is further than the last close.
- Never chain a commit after an edit in one command; a pinned default moves with its test. A watchdog before any long
  agent run; three builders at most; no full suite here; the time from the machine's clock, never from memory.
