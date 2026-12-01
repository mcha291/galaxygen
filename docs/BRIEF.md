# BRIEF — after S112: the Milky Way's long bar, NGC 4414 carved by its dust (D283, BUILD_VIII 133-137)

**First, plainly: both pictures took their largest step of this build; each is still short of its goal in tone.**
**The Milky Way**: the round yellow ball is now a long cream bar from tip to tip, with white fans where the arms leave
it; the disc fills the frame as the goal's; the pink in groups with bare stretches; the lanes broken brown knots.
**Still unlike:** paler and flatter than the goal (the ground between the arms light blue-grey, not dark lavender);
the pink hot magenta, not the goal's salmon-red; the bar soft and dim at its ends inside a pale glow; the arms even; at
the close stand the lanes darker than S111's (one bare, off its arm) and the outer arcs fainter. **NGC 4414**: the
salt-and-pepper grain is gone - a smooth disc carved by brown dust, with about two hundred sharp bright points drawn
after the bloom (66 by the tool against 97; S111 10). **Still unlike:** darker and greyer than the photograph, most of
all in its outer half; at the close stand the blue-white clouds S111 had are grey murk; the star clouds flat strokes,
not clumps; the dust soft smears up close; the inner sparks peach. The frames: `docs/pictures/s112/`.

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.

## What S112 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
The Milky Way: the bar in added light (a new hook kind `glow`; `arms.baradd*`), fans (`skelfan*`), the glow band
(`skelglow`), the frame (`framing.scale` 0.68); the pink in groups (`knots.groups`, `sat`); the lanes (`lanes.rust`,
`knot`, `lightPow`). NGC 4414: every sprinkle off (`litGrain`, `lumps`...), new `flocShine.ts` (`billow`, `shine`,
`murk`); sharp points after the bloom (`afterBloom.ts`, `floc.spark*`).

## The state (2026-12-01)
S112 on your renewed mandate: a Fable lead; four lanes (Opus and Fable builders, four at once for part of the session);
the lead re-picked the tone on the merged head 616f28b; the documents' writer read the final frames as second reader.
**No byte under `model/galaxy` moved** (hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104 discharged.
GitHub: S111's head (run 45417473480) green, 1860 passed; S112's dispatched at the close. Next: #240, D284.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-66 stand (some values re-ruled by later rulings). S112's: 67. your mandate read as 11-23's renewed. 68. four builders
at once. 69. the lead's tools in a folder outside the repo. 70. the Milky Way's frame 0.68. 71. a `glow` hook. 72. the
bar in added light, the ball retired. 73. dearer grain and glow band. 74. the pink in groups; two test bounds moved. 75.
the lanes rust-brown knots, none past 12 kpc. 76. the pink haze built, off; the bar's lanes reverted. 77. NGC 4414's
sprinkles and blotches off. 78. NGC 4414 darker and bluer outside than the photograph, accepted for now. 79. a pass
after the bloom in `GalaxyView.tsx`. 80. NGC 4414's 220 sharp points. 81. the Milky Way's tone re-picked on the merged
head. 82. four plain pictures. 83. fast gates here, the full suite on GitHub.

## Parked, waiting on your word (nothing here touched them)
`batch-r` 699629c (S104, D274: green, stacked on `batch-q`, one stage-B re-read of `test_s100_bar_length` owed; it
also needs `main` merged into it, and D274 enters before D275); the held heads `batch-q-lanes` and `q-231`; BUILD_VII's
remaining rows; your owed rulings (#226, #234, #149, #88, #97/#98, #129, #184, the clustering questions, S101's list,
in `git show batch-r:docs/BRIEF.md`); the worktrees on disk, yours to remove or allow.

## The rules said again, and the traps
- Under `physical` nothing of the layer runs; a change that moves a committed frame is a defect, never a re-capture. The
  march has NO spare sampler: a feature's map is a channel of the one shared map (`index.ts`'s header).
- A new map plane is a NAMED pure memo (`memoOn`); the main thread builds no map while a worker answers. The edge-on
  handover is per ray; anything left on screen edge-on must take it. Capture the MERGED head and re-pick its tone.
- Merge a pass on both ranges: the close stand beside the last session's at full size; someone must LOOK at the final
  frames. Switch every additive term off before adding a texture. A second pass goes to a fresh builder. Timing tests
  fail under load: rerun alone. Nothing a later session needs lives in a temp directory. Never the full suite here.
