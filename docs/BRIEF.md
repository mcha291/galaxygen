# BRIEF — after S114: NGC 4414's dust as its skeleton, the Milky Way's lavender ground (D285, BUILD_VIII 143-147)

**First, plainly: both pictures moved nearer their goals in their main shapes, each with a loss.** **NGC 4414**: for
the first time it has the photograph's dust pattern - broad dark-brown bands winding from the nucleus to the rim,
forking, heavier on the near side; by the tool its arm contrast is nearly the photograph's (2.50 against 2.72; S113
1.93). **Still unlike:** the light between the bands greyer and flatter than S113's cream clouds, the disc darker than
the photograph, its rim ragged with bright blue-white scraps where the photograph fades softly. **The Milky Way**: the
goal's lavender ground, the outer arms winding round the disc, the bar shorter and bright to its ends, the inner pink
sparser, the lowest arc back at the close stand, a bulge edge-on. **Still unlike:** the lanes short knotted chains
where the goal has long fine ones; the arm starts grainy smudges. (The second reader found two lanes on bare haze at
the close stand and NGC 4414's light grey between its bands: last picks took both down, not away.) The frames: `docs/pictures/s114/`.

## TWO THINGS ONLY YOU CAN RULE (#238, #239: entered in the register on your word; nothing waits on them)
- **#238 - a defect in the PHYSICAL look.** At NGC 4414's centre the dust is so thick (optical depth about 97 / 122 /
  159 in R, V, B) that its transmission rounds to exactly 0 at float32, and the viewer reads 0 as "no dust": a blue or
  cyan core and a white ring at close or low-exposure stands. Fixing it moves the four committed NGC 4414 frames, so it
  was NOT fixed (mended under the illustrative look only). **Recommended:** treat an exact 0 as opaque in `regimes.ts`
  (the depth from a surviving channel in the published ratio), then re-capture those four frames. Say yes or no.
- **#239 - a model question.** NGC 4414's published central extinction is about 130 mag in V face-on (the Milky Way's
  about 50): a correct march hides the nucleus. The illustrative look thins it 2 dex inside 1 kpc. Re-read it or not?
- Both are carried in `GALAXY_INPUTS.md` section 11 since your "Yes, enter both" (2026-11-24); entering decided neither.

## What S114 changed, and how to see it
Pull `main`, hard-reload, open the Tuning panel's group Illustrative; or `npm --prefix frontend run look` (8 frames).
NGC 4414: `floc.sweep*` (the dust bands), the mesh and `murk` off, `shineThin`. The Milky Way: `lanes.follow*`,
`lanes.offset` 80 pc, `knots.inner*`, `arms.lavblue`, `skelpitch` 0.85, `baradd*` / `bardim`. Edge-on:
`edge.grazeBulge*`. Exposure: `grade.expshare` / `explift` / `expblack` - try +2 and +3.

## The state (2026-12-09)
S114 opened on 2026-12-01 beside S113's close; three of its four lanes died at once on the usage limit and the session
sat dead for a week. On your "Try again" (2026-12-08) the lead relaunched them with a watchdog that resumes a cut-off
agent, finished S114 through its close and stops for your word. Final head 53006644. **No byte under `model/galaxy`
moved** (hash 5a862a70...); register unchanged, 117 open = 50 + 67, 104 discharged. GitHub: S113's head (46702798602)
and every nightly on `main` 2026-12-02 to 12-08 green; S114's dispatched at the close. Next: #240, D286.

## Rulings taken on recommendation — yours to re-rule (`BUILD_VIII.md` section 4 is the table)
1-107 stand (some values re-ruled by later rulings). S114's: 108. "Try again" = finish S114, then stop. 109. a watchdog
before any long agent run; relaunch a few minutes after a reset. 110. the lanes follow the arms' drawn light;
`offset` 80 pc. 111. the inner pink in bunches. 112. the ground periwinkle; `skelpitch` 0.85 (ruling 59 replaced).
113. the bar shorter, bright to its ends; its lanes faint. 114. a `bulge` hook; the edge-on bulge a spheroid (ruling 95
replaced). 115. the exposure out before the stretch. 116. the lanes lighter and browner (the lead's pick). 117. four
plain pictures. 118. fast gates, four probes, the full suite on GitHub. 119. NGC 4414's dust as bands, the mesh off.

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
- A cut-off must not end the work: a watchdog before any long agent run, launches a few minutes after a stated reset.
