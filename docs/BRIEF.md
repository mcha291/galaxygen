# BRIEF — after S113: NGC 4414 lit to its rim, the Milky Way deeper (D284, BUILD_VIII 138-142)

**First, plainly: both pictures moved nearer their goals in one way and further in another.** **NGC 4414**: lit to its
rim at last by added light, its star clouds soft clumps, the stippled bulge and the ring arcs round the nucleus gone,
the disc inside the frame fading into a blue-grey haze; by the tool nearer the photograph on its colours, darkness,
slope and bright points. **Still unlike:** brighter and more even than the photograph; the dust soft and low in
contrast (arm contrast 1.96 against 2.72); the rim a clean oval; at the close stand its dust soft smears (a last
pick gave the nucleus its bright point back and took some of the milkiness off the close stand). **The Milky Way**: a darker ground with pale
bands, the first winding an oval from the bar's ends, arms that swell and fork, lanes along every arm, the pink at the
goal's measured hue, forty sharp bright stars. **Still unlike:** the inner zone a crowded ring of large red-pink
regions round a long cream bar (by the tool far warmer than the goal; its two lanes faint since a last pick); the
ground blue-slate, not lavender; at the close stand the lowest arc gone. The frames: `docs/pictures/s113/`.

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.

## What S113 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
NGC 4414: `floc.discGlow*`, `floc.shineClump*`, `base.core` 2, `framing.scale` 0.55, the sparks scattered; the old
spark mode (`floc.sparkSharp`) gone. The Milky Way: the grade, `skeloval` 0.78, `skelswell`, `skelspur*`, `sparkleteal`,
`baraddside`, `knots.magenta` / `haze`, `lanes.holdFloor` / `barDrawn`, a new feature `brights`.

## The state (2026-12-01)
S113 straight on from S112's close: a Fable lead, four lanes on a machine you were using (captures took 3 to 5
minutes; one lane handed back unfinished; three builders at most from here); the lead's picks with a fast capture
tool, the last ones on the second reader's five findings (three mended); the final head 1da41bf3. **No byte under `model/galaxy` moved** (hash 5a862a70...); register unchanged, 117
open = 50 + 67, 104 discharged. GitHub: S112's head (46638155399) and `main` at its close (46651053542) green; S113's
dispatched at the close. Next: #240, D285.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-86 stand (some values re-ruled by later rulings). S113's: 87. run straight on from S112. 88. three builders at most.
89. capture limits from the environment, a warm-up capture first. 90. the lead's fast capture tool for variants. 91. an
agent's denied action not done for it. 92. the old spark mode retired. 93. forty bright stars (`brights`). 94. NGC
4414's sparks faint and scattered. 95. the edge-on bulge control built, at 0. 96. NGC 4414 lit by added light, clouds
in clumps. 97. `base.core` 2 on NGC 4414. 98. the pink at the goal's hue, its haze on. 99. the lanes held along their
arm; the bar's lanes from the drawn bar. 100. the first winding from the bar's ends (ruling 59 re-ruled), spurs and
swells. 101. the Milky Way's tone, the lead's pick. 102. four plain pictures. 103. fast gates here, the full suite on
GitHub. 104. NGC 4414's framing 0.55 and the second pass's values.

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
- The GPU is shared with you: three builders at most, a warm-up capture first, a differing physical frame re-captured
  once; vitest file by file under load; a test that pins a default moves in the same commit as the default.
