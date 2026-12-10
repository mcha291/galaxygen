# BRIEF — after S115: the Milky Way's arms as narrow ribbons, NGC 4414's golden ground (D286, BUILD_VIII 148-151)

**First, plainly: the Milky Way moved nearer its goal; NGC 4414 stayed about where S114 left it.** **The Milky Way**:
its arms are now narrow clumped ribbons, as narrow as the goal's, on its lavender ground, winding round the disc, each
with a broken brown lane and small pink nodes along it; by the tool both colours, the arm contrast and the dark
fraction are nearer. **Still unlike:** the ribbons are strings of white beads where the goal's are soft blue-white
clouds; the bar is a sharp-tipped spindle in a slate-grey hole where the goal's is a soft ellipse; one outer lane is a
chain of dark lozenges; the light falls too fast outward; at the close stand the ground is colder and greyer than the
goal's and a few pink dots float off their ribbon. **NGC 4414**: a golden-cream ground and fewer bright points; the
dust bands still carry the picture. **Still unlike:** the photograph's fine dust net is missing (a fourth attempt
failed and is off), the light between the bands at the close stand is flat grey stone, redder inside and bluer outside
than the photograph. The frames: `docs/pictures/s115/` (beside `docs/pictures/s114/`).

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.

## What S115 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
The Milky Way: `arms.skelwing*`, `skelpatch`, `skelragged`, `skelgrainspread`, `sparkle*` (the ribbons; `sparklehuge*`
a third tier, off on NGC 4414); `lanes.offset` 0, `lanes.floor` / `paint` (the brown thread); `knots.onLane`,
`laneKnots`, `slope`, `sharp` / `sharpGain` (the pink nodes, the bar tips' blue points). NGC 4414: `floc.warmth`,
`tanHue`, `discGlow*`, `shineOuter` / `shineHold` / `shineThin` (the rim), `spark*`; `floc.fine*` (the net, off).

## The state (2026-12-11)
On your "continue until i say to stop" (2026-12-10) S115 opened from S114's close and closed into `main`; S116 follows
unless you say stop. Three Fable builders, an early second reader before the final picks. Final code head c32497e8.
**No byte under `model/galaxy` moved** (hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104 discharged.
GitHub: `main` at S114's close (48218690988) and the nightly of 2026-12-10 green; S115's dispatched at the close.
Next: #240, D287.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-122 stand (some values re-ruled by later rulings). S115's: 123. "continue until i say to stop" = sessions back to
back, each closed into `main`, paced to the weekly quota. 124. builders Opus from S116, at most one Fable builder.
125. the Milky Way's arms narrow clumped ribbons, S114's outer arms kept. 126. its lanes a thread on each ribbon's
ridge, a brown wash, broken (ruling 110's offset replaced). 127. its pink small nodes of varied size on the lane.
128. the bar keeps S114's body; sharp blue points at its tips. 129. NGC 4414's rim between a bright fringe and a soft
haze (two readers disagreed); a warm ground. 130. NGC 4414's fine dust net built and off. 131. an early second reader
before the final picks. 132. lane D (warnings, rerolls, exposure +3, costs) moves to S116.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it
also needs `main` merged into it, and D274 enters before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's
remaining rows; your owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list,
in `git show batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a moved committed frame is a defect. NO spare sampler in the march; a new
  map plane is a NAMED pure memo; anything on screen edge-on takes the handover. Capture the MERGED head, re-pick it.
- Judge every pass and every mend at BOTH ranges beside the last session's at full size. What will not light as a
  multiplier on a faint ground must be ADDED. Switch additive terms off before adding a texture; a second pass to a
  fresh builder; nothing needed later in a temp directory; no full suite here.
- Write a builder's list from FORM before tone, and name what must NOT be lost (S115's lane A undid S114's outer arms).
- A builder's tidy-up can undo an earlier gain: an early second reader on the merged head, before the picks.
- Never chain a commit after an edit in one command (a pinned default went in unmoved, twice now).
- Three builders at most; a warm-up capture first; vitest file by file under load; a pinned default moves with its test.
- A cut-off must not end the work: a watchdog before any long agent run; measure the quota after twenty minutes.
