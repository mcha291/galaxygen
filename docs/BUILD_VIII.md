# BUILD_VIII — the pictures first: the illustrative look

**Status: ADOPTED on the owner's word of 2026-11-23 (D275); rows 105 to 110 run at S105 the same day (D276); rows 111
to 114 run at S106 the same day (D277): both pictures now read as their goal at a glance; rows 115 to 118 run at S107
the same day (D278): the sliders no longer freeze the view and both close-ups read as their goal's close-ups; rows
119 to 122 run at S108 on 2026-11-23/24 (D279): the look holds away from the tuned stands (edge-on, orbited, under
physics only and star-first, rerolled), and neither tuned frame moved nearer its goal; rows 123 to 126 run at S109 on
2026-11-23/24 (D280): both tuned full frames are now their goal's kind of picture at a glance, neither yet its goal at a
second look; #238 and #239 entered in the register on the owner's word; rows 127 to 129 run at S110 on 2026-11-24
(D281): the Milky Way much nearer its goal in substance and tone, NGC 4414 nearer in zones and colour, its light grain
again with soft cloud banks (the cauliflower cloud not achieved), NGC 4414 edge-on mended; rows 130 to 132 run at
S111 on 2026-11-24 (D282), a lean session of one pass a lane: the Milky Way's arms leave the bar's tips and wind as
four; NGC 4414's innermost grooves broken by dust blotches and its disc inside the frame, its close-up S110's again
after the second reader found the merged head's a loss; rows 133 to 137 run at S112 on 2026-12-01 (D283), four
lanes on the owner's renewed mandate: the Milky Way's bar a long cream bar in added light (a new hook kind, `glow`)
with fans at its tips and the disc at the goal's size, its pink in groups and its lanes broken; NGC 4414's light
smooth and carved by its dust (every sprinkle off) and about two hundred sharp bright points drawn after the bloom;
rows 138 to 142 run at S113 on 2026-12-01 (D284), straight on from S112's close: NGC 4414 lit by added disc light to
its rim, its star clouds soft clumps, its disc inside the frame in a blue-grey haze; the Milky Way deeper in tone, its
first winding an oval from the bar's ends, its arms swelling and forking, its pink at the goal's hue, its lanes held
along their arms and forty sharp bright stars on them; the old spark mode retired.**
The
owner, after the status review of that day: "i want to prioritise being able to produce images akin to the goal. the
physics is secondary and can be incrementally improved later", and then, on the lead's list of what the display lacks
and its recommendation: "i accept your recommendations, please begin working on it ... do your best to do as much as
you can in the next 48 hours ... if i'm not around to make rulings, use your best judgement and recommend one, and
document it for me to review later". BUILD_VII stays a DRAFT and is parked where it stands (`batch-r` unmerged, the
register's rows waiting); nothing here touches it. **What is left of this build is section 6.**

## 0. What this build is for

The two goal pictures (`docs/goals/`) are now what the viewer is built toward. Three model batches (P, Q, R) moved
nothing a viewer sees, and the two sourced laws built for the pictures (#234 (ii) on the held head, #232) drew neither
lanes nor strings of pink regions (`READING_PICTURES.md` sections 21 to 25). What stands between the frames and the
goals is drawn here by the viewer, as a declared layer of its own, and the model is left as it is.

## 1. The rules of the order

1. **The illustrative layer.** The viewer has two looks. **Physical** is the viewer as it stood at S104: every visible
   feature a published field or the model's synthetic layer, and the nine committed frames reproduced byte for byte.
   **Illustrative** adds display-only structure, colour and parameters of the viewer's own, tuned to the goal pictures.
   Rule D5 and `RENDER_PHYSICS.md` section 8 are amended for this layer alone (D275); BUILD_VI's "a goal picture is
   never a target" holds for the model and the physical look and is lifted for the illustrative look.
2. **One switch, and it is honest.** `look: "physical"` draws nothing of the layer: the picture test's nine frames are
   captured under it and must stay the committed bytes. Everything the layer draws is named in the panel as illustrative.
3. **No byte under `model/galaxy` moves.** The model hash is asserted unchanged at every close. A step that seems to
   need a model change is put to the owner in `BRIEF.md` and built display-side meanwhile.
4. **Every value a slider** with a copy box (the owner's direction of 2026-10-01); a tuned preset per template ships
   as the illustrative defaults, the owner's to re-tune.
5. **A viewer-only session merges into `main` at its close on the fast gates** (rule C7; as S97 and S98 did). The full
   suite is dispatched to GitHub (`gh workflow run ci.yml --ref <branch>`), never run here (D246).
6. **Every close reads the frames beside the goals** and says in plain words what a viewer sees nearer and what not.
7. **A feature is one file** under `frontend/src/galaxy/illustrative/` (the contract is `index.ts`'s header): its
   sliders, its GLSL for the march's hooks, its channel of the ONE shared map (the march has no spare sampler), a layer
   of its own. A merged head is captured before it is trusted (S105's lesson).

## 2. The rows

| Row | Session | What | Built by | Done |
|---|---|---|---|---|
| 105 | S105 | **the look's switch and the grade**: the look, per-look tuning and copy box, the feature registry and the march's hooks (patches by anchor on the pinned fragment), an asinh curve with a shoulder that keeps hue, saturation, split tone, the point speckle hidden, the field's edge softened, framing and roll; the capture tool (`npm --prefix frontend run look`, `tools/goal_sheet.py`) | Opus (A, then G's fix pass) | S105 |
| 106 | S105 | **the pink regions**: the model's own HII regions drawn at a visible size in pink with a white-blue core, weighted to the arms by the gas's contrast in its own ring (`knots.ts`) | Opus (B) | S105 |
| 107 | S105 | **the lanes**: braided, broken, wiggling brown lanes with feathers along the arm pieces' ridges and two in the bar, a polar map from published geometry; the `veil` hook (`lanes.ts`) | Fable (C) | S105 |
| 108 | S105 | **the arms**: ridge lines of a set width from the stars' contrast, the inter-arm disc dimmed, the bar's cream ellipse, a sparkle of points in groups; the `light` hook (`arms.ts`) | Opus (D; the bar by tuner M) | S105 |
| 109 | S105 | **NGC 4414**: a lace of dust threads with blotches and drawn filaments, patches and young clumps, an inner warmth (`floc.ts`) | Fable (E) | S105 |
| 110 | S105 | **the tuning pass and the close**: one shared map for the layer (the march's seventeenth sampler, the lead's capture of the merged head); each template's sliders tuned together against its goal; an independent review against `main`'s own build and its fixes; the default look | Opus (F, tuners M and N, the reviewer, R); the Fable gate | S105 |
| 111 | S106 | **the base, the tilt, the switch**: the streaks traced to the gas fluctuation map's shear and smoothed (`base.ts`, hook kinds `gas` and later `depth`); `framing.tilt`; the look switch inside a pending generation mended in the shared loader `useLoad.ts` (ruling 13) | Opus (A) | S106 |
| 112 | S106 | **the Milky Way**: one drawn arm skeleton that glow, grain, lanes and regions all read (`skeleton.ts`, `armsSkeleton.ts`; ruling 12); a feature reads another's live parameters (`IllContext.paramsOf`); the pink regions placed on it (`knotsPlace.ts`, `knotsLayer.ts`); the lavender haze, the dark zone round the bar, the slim bar, lumpy grain, a soft fade; five passes | Opus (B, B3, B4, K, B5) | S106 |
| 113 | S106 | **NGC 4414**: the dust in the disc's plane as threads and a branching mesh (`flocNet.ts`, the veil's GLSL), star clouds (`flocClouds.ts`, `CloudsLayer.tsx`), the sky (`sky.ts`, `SkyLayer.tsx`); the blue nucleus traced to #238 and mended in the layer (`base.mend`), the core thinned (`base.core`; #239) | Opus (C, C3, C4, D, N, E) | S106 |
| 114 | S106 | **the gate and the close**: every builder's frames read beside the goals, each lane sent back with its defect list; the merged head captured four times; an independent review against `main`'s own build | Opus (the reviewer); the Fable lead | S106 |
| 115 | S107 | **the sliders freed**: the layer's map planes and the sparkle built in one module worker through the registry's named memos (`illMap.worker.ts`, `illMapJob.ts`, `illMapClient.ts`, `sparkleJob.ts`), the answers seeded into the main thread's cache; nothing of another galaxy drawn for a frame (`illFieldDrawn`; ruling 21); probe `frontend/e2e/ill/sliders.probe.ts` | Opus (W, MW2's one-frame fix) | S107 |
| 116 | S107 | **the `glGetProgramiv` warnings**: traced to a second canvas per landing (the framing keyed on the live template) and removed by keying it on the drawn one in `GalaxyTab.tsx` (ruling 22); probe `frontend/e2e/switch/glprogram.probe.ts` | Opus (GL) | S107 |
| 117 | S107 | **the Milky Way at close range**: the pitch opening outward, the lesser arms spaced evenly, patchy arm light, bunched ragged regions with a dozen complexes and a veil (ruling 26), split lanes, the sparkle placed directly, the colour matched patch by patch | Opus (MW, MW2, MW3); the lead's picks | S107 |
| 118 | S107 | **NGC 4414 at close range**: the brushing traced to the layer's own threads and grain (the map's threads off, ruling 23; `arms.flat` kept at 0, ruling 24), the dust a field of many narrow broken lanes with a pale mesh, dark cores, a veil and wisps (`floc.laneForm`), the rim and a white patch cleared | Opus (NGC, NGC2, NGC3); the lead's picks | S107 |
| 119 | S108 | **the tour**: 222 settled captures and motion frames of both templates under both looks away from the tuned stands (inclination 0-180, azimuth, zoom, rerolls, physics only, star-first, exposure, canvas sizes, an orbit), ranked worst first; nothing committed | Opus (T) | S108 |
| 120 | S108 | **the edge-on handover**: per ray, from 72 to 88 degrees off the axis (`illGraze`, `base.grazeFrom` / `grazeTo`), the layer's thin-screen marks fade and its ink goes into the model's own dust layer (`base.grazeDust` 4); the point layers lifted off the midplane (`pointsPlace.ts`, `base.pointHeight`); bit-exact below the start; two edge-on look captures | Opus (G) | S108 |
| 121 | S108 | **the controls**: physics only draws the physical look, the look shown as suspended (`tuning.ts drawnLook`); the roll held through any orbit (`framing.ts rollAfterLookAt`, `GalaxyView.tsx`), the stand now settling at full quality; star-first points fade at the edge (`points.ts`); the layer's seeds follow a reroll (`illSeeded`), the skeleton's pitch floor; probe `frontend/e2e/s108/controls.probe.ts` | Opus (H; the reviewer's fix) | S108 |
| 122 | S108 | **the leftovers**: the near region clouds off under the look (`base.nearClouds` 0), the Milky Way's arm grain capped before the bloom (`arms.sparklecap` 30: the soft blue discs reduced, not mended), the pitch floor a slider, the prefetch following the drawn look; a rerolled Milky Way's crescents and bar-end gap diagnosed, not mended | Opus (J) | S108 |
| 123 | S109 | **NGC 4414 at full frame**: the disc overfilling the frame and dissolving at its edge (`framing.scale` 0.45, `edge.radius` 16 / `width` 14), a radial fall-off of the drawn light with a blue outer disc (`floc.fall`, `illFlocPts`), brown ink and four log-spiral dust bands (`floc.dustArm*`), a soft cream glow with a white-hot core (`glowShape`, `coreHot`), a multi-scale star-cloud field in the veil (`floc.sc*`), the cloud points capped before the bloom (`cloudCap`); a declared-before-use test for floc's uniforms | Opus (B, B2, B3, B4); the lead's pick | S109 |
| 124 | S109 | **the Milky Way at full frame**: four arms hugging the bar, the skeleton squashed into an oval through the bar's ends (`skelopen`, `skeloval*`, `skelcorebar`), a cream bar held to its ellipse (`barhold`, `sparklebar*`), the roll 15 degrees, the disc at the goal's size; the band read at the arm's nearest point with a 2-D mottle (`skelfoot`, `skelmottle`, `skelbreaks` 0) and a test on its step; the soft blue discs gone (`sparklecap` 10); the pitch slider's freeze mended (`illMapClient.ts`, `illMapJob.ts`) | Opus (A, A2, A3, A4's variant sheets); the lead's picks | S109 |
| 125 | S109 | **the register entry**: #238 and #239 entered in `GALAXY_INPUTS.md` section 11 on the owner's word ("Yes, enter both", 2026-11-24), carried, the owner's; 117 open = 50 + 67; `tests/test_audit.py`'s two pins (e591fd0) | the Fable lead | S109 |
| 126 | S109 | **the gate and the close**: each pass read on pair sheets, merged on both ranges; the lead's picks from variant sheets; the merged head captured; an independent review against `main`'s own build: no blocker, 39 of 39 physical frames byte-identical, 0 long tasks in ten stall runs, one low finding mended (NGC 4414's dust arm phase re-rolled the bands as it turned them), the worker's cost and NGC 4414's edge-on left (section 6) | Opus (the reviewer); the Fable lead | S109 |
| 127 | S110 | **NGC 4414**: the edge-on band mended first (`edge.grazeRadius` / `grazeWidth` 9.5 / 4, mixed in by `illGraze`; c011905) and the halo taking the edge-on handover (`grazePair` in `sky.ts`, `SkyLayer.tsx`), so the haze is back; the colour zones (`floc.warmYellow`, `cool`, `cloudBlue`) and a browner broken dust network; the glitter (`litGrain`) traced and LUMPS built, drawn per ray in the veil (`floc.lump*`), then on the second reader's finding (the close-up a loss: crackle and flakes) kept only as soft banks with the grain back and the mesh half as deep (`lumps` 1.0, `litGrain` 1.3, `meshDepth` 1.4); the disc's hue (`tanHue` 0.05), the nucleus's broad ball traced to the bloom and shrunk (`coreGain` 3, `coreHot` 3); star-first points take the handover (`points.ts`); sparks built and off | Opus (B, B2); the lead's picks | S110 |
| 128 | S110 | **the Milky Way**: the arm grain gathered and then drawn as continuous stipple bands (`arms.sparklegap`, `sparklelav`, `sparkletable`), a faint field-star tier over the disc (`arms.sparklefield`), a grainy bar without the swirl, a lane along every arm and none across a gap (`lanes.spurDepth` 0), the regions fading edge-on (`knots.edgefade`); three windings and an outer arm in a larger mid-tone glow, a compact bar, paler on the second reader's finding (`barwarm` 0.7), the pink drawn less far out and its veil halved (`knots.fadeR` 10, `veil` 0.5); `sparkleTiers` by quickselect | Opus (A, A2); the lead's picks | S110 |
| 129 | S110 | **the gate and the close**: two passes, each hand-back read on pair sheets at both ranges and tuned from the lead's own variant sheets; the merged head 3cb5f63 read by a second reader (the documents' writer), whose findings the lead took up in a last pick (bd44779: the NGC 4414 close-up had been passed on its mean brightness); the head `session-110` bd44779 captured (typecheck, vitest 916, build, look 8; the two physical frames unchanged); an independent review against `main`'s own build: no blocker, 49 of 49 physical frames byte-identical, the worker's cost equal to S109's, two findings mended (NGC 4414's lumps did not follow a reroll; `floc.tanHue` moved the Milky Way's frame), the close-up's seam still unexplained | Opus (the reviewer); the Fable lead | S110 |
| 130 | S111 | **the Milky Way**: defaults only, no code - the oval round the bar and the violet moat gone (`skeloval` 1, `skelcoreblue` 0.3), the major arms starting at the drawn bar's tips (`skelstart` 0.6, `skelopen` -0.3, `skelopenturns` 0.3), about four arcs along a radius (`skelpitch` 0.95), the inner arms as wide as the outer (`skelwidthgrow` -0.3), the pink weighted inward (`knots.fadeR` 7, `veil` 0.8); the builder's composition c6 from eight; the bar unchanged; the cost S110's on a quiet machine | Opus (A) | S111 |
| 131 | S111 | **NGC 4414**: the record grooves traced by switch-off to the narrow lanes' gate and veil and broken by dust blotches of three sizes drawn in the march (`floc.blot*`, `illFlocBlotAt`), kept only inside 2 kpc after the second reader found the close-up a loss at 3.5 (`blotReach` 2.0); the lumps as soft clouds without a threshold (`lumpForm` 1) and sparks as their own Points material (`CloudsLayer.tsx`) built and OFF (`lumpForm` 0, `sparkCount` 0), the light S110's (`lumps` 1.0, `litGrain` 1.3); the fall-off steeper and the disc inside the frame (`framing.scale` 0.48, the lead's pick); the outer blue not the outer colour's controls (cause unknown) | Opus (B); the lead's picks | S111 |
| 132 | S111 | **the gate and the close**: a lean session, one pass a lane read by the lead on the builders' sheets, the merged head 220f6f4 checked by hash and number; the documents' writer the first eyes on its frames (NGC 4414's close-up a loss in its lower half), the lead's last pick on that finding from close-ups beside S110's at full size (4b370c7: typecheck, vitest 922, build, look 8; the two physical frames unchanged); an independent review against `main`'s own build: no blocker, 28 stands and 7 swap paths of the physical look byte-identical, the march's and the worker's cost equal to `main`'s, one finding left latent (the sharp sparks ignore the exposure; they are off) | Opus (the reviewer, the documents' writer); the Fable lead | S111 |
| 133 | S112 | **the Milky Way's bar, arms and frame**: the disc at the goal's size (`framing.scale` 0.68); the arms' glow a broader band than the skeleton (`arms.skelglow` 1.4, `glowSkeleton()`), a swell where the majors leave the tips (`skeltipswell`, `skeltipturns`), the grain spread across the band; the round yellow ball traced by switch-off to the bar's light MULTIPLYING the model's round inner starlight, and the bar drawn instead in ADDED cream light from tip to tip by a new hook kind `glow` (`index.ts`, `feature.ts`; `arms.baradd*`; the ball retired, `barglow` 1, `barcore` 0); white fans with dense grain at the tips (`skelfan*`, `fanOf`, `fanAt`); whiter bands, denser two-size stipple and white field stars; the band's raised feet (`skelfootgain`) built and off; irregular arms not achieved | Opus (A), then Fable (A2, a fresh builder) | S112 |
| 134 | S112 | **the Milky Way's pink and lanes**: the pearl necklace broken - the regions in groups with bare stretches (`knots.groups` 0.45, `groupLength` 2.5 kpc, `total` 900), a saturation control (`knots.sat`), blue-white knots at the bar tips (`tipPoints`, `tipGain`, `tipSpread`); the pink pink-magenta with white cores, richest on the inner windings; the lanes broken red-brown knots and threads that fade with their arm (`lanes.knot`, `knotLength`, `lightPow`, `lanePatch`, `rust`), none past 12 kpc; a soft pink envelope (`knots.haze`) built and off; the bar's two lanes tried and reverted; two test bounds moved with the defaults | Opus (B, two passes) | S112 |
| 135 | S112 | **NGC 4414, cloud not grain**: the lead's hypothesis, "carved, not painted", held on the first switch-off capture - every sprinkle term off (`litGrain`, `cloudCount`, `scAmt`, `clump`, `young`, `patch`, `lumps`, `puffs` 0) leaves a smooth disc carved by its drawn dust; the close-up's straight seam went with them; the mesh softened and wider; new `flocShine.ts` (27 controls): soft swells (`billow*`), star clouds as strokes cut by the dust (`shine*`), soft dark dust clumps (`murk*`), every octave fading near the pixel size (`viewLimit`, uniform `illFlocView`); S111's blotches off (`blot` 0, the lead's pick); the warm core and crisp dust knots not done | Fable (C, one pass); the lead's pick | S112 |
| 136 | S112 | **sharp bright points**: a pass drawn after the bloom and before the grade (`afterBloom.ts`, layer bit `ILL_AFTER_BLOOM` 5, added in `GalaxyView.tsx` under the illustrative look only); NGC 4414's sparks moved into it (`sharpSparks.ts`): a star's light that follows the exposure, dimmed by the dust and the ink veil, in loose groups on the star clouds, seeded by `floc.seed`; 220 at the lead's pick (the tool's bright points 10 -> 66 against the photograph's 97); the pass 0.70 ms of GPU time; the Milky Way's sprinkle of sharp stars not done | Opus (D, one pass); the lead's pick | S112 |
| 137 | S112 | **the gate and the close**: four builders at once on disjoint files (ruling 68); each lane merged into `session-112`, the merged head captured and its tone re-picked by the lead from variant sheets at both ranges (616f28b: the Milky Way's grain, fans, bar, lanes and pink; NGC 4414's blotches, dust, star clouds and sparks); the gates on 616f28b (typecheck, vitest 949 passed with one timing test failed under load and passed alone twice, build, look 8, picture 16, docs; the two physical frames unchanged; no model byte moved); the documents' writer the second reader of the final frames, whose three close-stand findings the lead took up in a last pick (feb5433: the lanes lighter and fading faster with their arm, NGC 4414's outer star clouds raised and its dust clouds thinned, the sparks inside the disc; the gates run again); an independent review against `main`'s own build | Opus (the reviewer, the documents' writer); the Fable lead | S112 |
| 138 | S113 | **the sharp points mended, the review's findings**: the old spark mode RETIRED (`floc.sparkSharp`, `sparkSize`, `sparkCap` and the FluxPoints spark path in `CloudsLayer.tsx` removed: `sparkSharp` 0 had blown the frame out); every composer pass disposed at cleanup; `AfterBloomInline` draws the after-bloom bit on a canvas without HDR; new controls inert at their defaults (`floc.sparkTint`, `sparkFade`, `edge.grazeBulge`, `grazeBulgeRadius`); a new feature `brights` (`brights.ts`, `BrightsLayer.tsx`): sharp bright stars along the Milky Way's arm skeleton; the lead's picks with the fast tool - NGC 4414's sparks faint and scattered (`sparkGroup` 1.3, `sparkRange` 1000, `sparkGain` 6e6, `sparkCount` 300, `sparkTint` 0.3), forty bright stars on the Milky Way (`brights.count` 40, `gain` 5e7); the edge-on bulges built and left at 0 (a boxy outline); exposure +3 not done | Opus (D, one pass, handed back unfinished under load); the lead's picks | S113 |
| 139 | S113 | **NGC 4414 lit to its rim**: ADDED disc light through the `glow` hook (`illFlocDiscGlow`, `discGlow*`) - a multiplier on the faint outskirts gave grey; the star clouds in clumps (`illFlocClumps`, `shineClump*`, six view-limited octaves); the ring arcs traced to the floc ink and the stippled bulge to the model's dust under `base.depth`, the bulge removed by the lead's `base.core` 2; the dead sliders relabelled; a second pass of default values only (a fresh builder): the clouds softer, rounder heaps with brighter knots, the dust deeper (`depth` 4, `cap` 3.6), a warm tan ground, the disc inside the frame (`framing.scale` 0.55) fading into a blue-grey haze; crisp dust not attempted | Fable (C), then Opus (C2, a fresh builder); the lead's `base.core` | S113 |
| 140 | S113 | **the Milky Way's lanes, pink and nebulae**: the pink at the goal's measured hue (341 degrees: `knots.magenta` -0.25, `hue` 0.3, `coreBlue` 0); the regions' haze on (`knots.haze` 0.8) under no veil (`aVeil`); the lanes held at full ink along their arm (`lanes.holdFloor` 0.15), cut to the arm's band (`bandReach`), tapered at breaks and ends (`gapSoft`, `skelTaper`), lanes now on the outer arms; the bar's two lanes from the drawn bar (`barDrawn` 1 and the rest); the bare lane's cure (the ink following the arm's drawn light) and the bar-tip complexes not done | Opus (B, one pass) | S113 |
| 141 | S113 | **the Milky Way's tone, bar and arms**: a deeper grade (`grade.contrast` 0.92, `faintsat` 1, `pivot` 0.45, `saturation` 1.45, `black` 0.18); `arms.floor` 0.66, `blue` 0.35, `cyan` 0.5, `lavender` 0.5; the first winding an oval from the bar's ends (`skeloval` 0.78, `skelopen` 0); the white wash at the tips gone (`skelfan` 0.6, `skelfanbright` 0.25, `skelfanclump`); the bar with soft flanks (`baradd` 8, `baraddside` 3, `baraddtip` 0.3 and the rest); swells and spurs in the skeleton (`skelswell`, `skelspur*`); a teal mottle in the grain (`sparkleteal`); the grain read off one table; the lead's tone pick on the merged head | Fable (A, one pass); the lead's pick | S113 |
| 142 | S113 | **the gate and the close**: the machine shared with the owner all day (the look capture's limits raisable from the environment, a warm-up capture first, three builders at most); the lead's fast capture tool for the variant rounds; each lane merged into `session-113` (D, C, B, A, the lead's picks, C's second pass; head 61caffd4); the gates on 61caffd4 (no model byte moved, typecheck, vitest file by file 965 passed, build, look 8 with the two physical frames unchanged, picture 16, docs); the documents' writer the second reader of the final frames; an independent review on the merged head | Opus (the reviewer, the documents' writer); the Fable lead | S113 |

## 3. Parallelism and pacing

Fable leads and gates; a builder is Opus unless the work is designing a picture, where Fable builds (rows 107 and 109).
`get_usage` before every spawn; builders in their own worktrees on disjoint files, the lead merges and captures the
merged head. A builder commits at each working step and hands back by two thirds of its context. Long suites go to the
runner. Every brief names a scratch directory of the agent's own.

**At S106** every picture row was built by Opus on the lead's own defect lists: the two Fable builders (the Milky Way's
and NGC 4414's first passes) were cut twice by HTTP 529 (the API overloaded) within fifteen minutes with nothing
committed and were replaced by Opus builders. A brief now says "commit early"; a builder cut by an API error is
restarted on another model rather than resumed into the same overload (D277).

## 4. Rulings taken on recommendation — the owner may re-rule any

| # | Question | Taken |
|---|---|---|
| 1 | Where the build is cut from | `main` c6d7b15. `batch-r` (S104, D274) stays unmerged and untouched; D274 is reserved for it in the decisions' numbering test (D275) |
| 2 | Whether viewer-only sessions merge into `main` unasked | yes, at each close on the fast gates, as the protocol has it for viewer rows; no model byte moves (D275) |
| 3 | The default look | **`illustrative` since S105's gate** (D276): both templates' illustrative frames are nearer their goals than the physical ones. One constant, `DEFAULT_LOOK`; a stored choice is kept; the picture test pins `physical` |
| 4 | What the layer may do | display-only structure placed by published fields (the arm pieces, the contrast fields, the bar's scalars, the regions' places); a field tuned to a picture; colour for appearance; seeds of its own, fixed. It may not change a published number, a readout, a tracer or a Science-tab preview (D275) |
| 5 | The register | frozen for this build: a defect of the physical path found on the way gets a number; the layer's own to-dos are section 6 (D275) |
| 6 | BUILD_VII's rows and the owner's owed rulings | parked, none taken here (D275) |
| 7 | The concurrency | two heavy builders at once on disjoint files (D275). **S105 ran three at once twice, on a fresh window; none died** (D276) |
| 8 | Six sessions or one | rows 105 to 110 ran as ONE session, S105: one merge, one tag (D276) |
| 9 | The model's cloud flecks under the illustrative look | switched off on both templates: the lanes and the network are drawn in their place (D276) |
| 10 | A lane inked over the picture (the `veil` hook) | allowed in this layer: dust in the model's thin layer reads blue-black with half the stars in front of it, so brown lanes are drawn over the ray's whole light. It is a drawing, and said so (D276) |
| 11 | Whether the illustrative frames join the picture test's committed set | no: a pinned frame would fail at the owner's first re-tuning. The two frames of S105's close are committed as plain pictures in `docs/pictures/s105/` (D276) |
| 12 | Whether the layer may draw structure the model does not have | yes, where a goal picture has it: the Milky Way's arms continued to the edge, lesser arms and spurs, the regions placed on the skeleton; NGC 4414's threads, mesh, star clouds, sky stars - display-only, said so in each file's header (D277) |
| 13 | A fix outside the layer for the look-switch defect | taken, in the shared loader `useLoad.ts`: the defect was the layer's and the nine physical frames stayed byte for byte; reviewed independently. **It changes one behaviour of the physical look too:** a mode switched while a generation is pending no longer blanks the field (`main` dropped it to 1.6 % of its light for the whole wait); no frame at rest differs (D277) |
| 14 | #238, the dust transmission's float32 underflow | **not fixed in the physical path**: its fix re-captures committed NGC 4414 frames, the owner's ruling; mended under the illustrative look only (`base.mend`) (D277) |
| 15 | NGC 4414's central dust and the Milky Way's dust placement | thinned by 2 dex inside 1 kpc on NGC 4414; the Milky Way's diffuse dust placement at 0.1; under the illustrative look, display choices, each a slider (D277) |
| 16 | The view | NGC 4414 tilted 6 degrees past the template's inclination, the Milky Way rolled 25 degrees, under the illustrative look only: view choices, each a slider (D277) |
| 17 | The concurrency at S106 | three builders at once most of the session (ruling 7 says two), on a fresh window; none died of the quota; the two Fable builders died of HTTP 529 and were replaced by Opus (D277) |
| 18 | S106's frames | committed as plain pictures in `docs/pictures/s106/`; still not pinned (D277) |
| 19 | `floc.nearAz`, `floc.cloudAz` | NGC 4414's near-side dust bias and rich star-cloud sectors are galactocentric azimuths tuned to the template's stand: they do not follow another camera (D277) |
| 20 | Whether #238 and #239 enter the register | #238 and #239 are two findings of S106, NOT YET ENTERED in the register: the numbers #238 and #239 are reserved for them; entering them needs a two-line change to tests/test_audit.py (the pinned counts 115 -> 117 and the carried row), which waits for the owner's word (D277) |
| 21 | What the layer draws after a switch of galaxy | nothing of the previous galaxy, not for one frame: the empty map until the new galaxy's own planes arrive; the first frame after a landing or a look switch may lack the map's features (D278) |
| 22 | A fix outside the layer for the `glGetProgramiv` warnings | taken, in `GalaxyTab.tsx`: the framing keyed on the drawn template, one canvas per landing; the wasted canvas was the layer's doing (the framing is the layer's) and the physical frames stayed byte for byte; reviewed independently (D278) |
| 23 | NGC 4414's dust | the march's GLSL mesh on a field of narrow lanes, the map's threads off (`floc.netDepth` 0): the threads combed. S106's pick of threads and mesh together is reversed (D278) |
| 24 | `arms.flat` (the model's star contrast divided out without the skeleton) | kept as a slider at 0 on both templates: built on the lead's wrong guess about the brushing, harmless, possibly useful to the owner (D278) |
| 25 | The Milky Way's lesser arms | at 0.7 of the majors (A₂ 0.163): plainer lessers cost the two-armed measure; the owner's `arms.skellevel` (D278) |
| 26 | The regions' veil | premultiplied blending under `knots.place` 1, so the pink stays red over bright arms: a drawing choice; 0 is the plain additive light (D278) |
| 27 | S107's frames | the illustrative frames remain unpinned; S107's two are committed as plain pictures in `docs/pictures/s107/` (D278) |
| 28 | #238 and #239 | still wait for the owner's word; nothing entered in the register (D278) |
| 29 | "Physics only" under the illustrative look | draws the physical look, the illustrative look shown as suspended: with the physics' layers off the layer has no published structure to draw on. Greying the control out, or giving the Milky Way a structure of its own, not taken (D279) |
| 30 | The edge-on handover | from 72 to 88 degrees off the axis, per ray, the layer's thin-screen marks fade and the model's volume is drawn in the layer's colours; `base.grazeDust` 4 stands in for the clouds' extinction ruling 9 switched off (the clouds are not loaded back edge-on); the point lift scales with the handover (none face-on, so the tuned frames stay as they were) (D279) |
| 31 | A fix outside the layer for the roll | taken, in `GalaxyView.tsx`: the roll applied after the orbit (both looks pass through it; under the physical look the roll is 0); the swing was the layer's doing and the nine physical frames stayed byte for byte; reviewed independently. Its side effect (the Milky Way's stand settles and marches at full quality) moved the Milky Way's illustrative frames slightly: accepted (D279) |
| 32 | `points.edge` | applies to the star-first mode's stars and clusters only, not the field mode's regions (D279) |
| 33 | The layer's seeds | follow the generated galaxy's `pattern_seed` and `texture_seed`; the template's own seeds draw the tuned picture; a rerolled skeleton's pitch has a floor, 10 degrees, a slider (`arms.skelpitchmin`) (D279) |
| 34 | The near regime's region clouds under the look | not drawn as extinction (`base.nearClouds` 0) on both templates: a change in what `GalaxyTab.tsx` passes to `RegionVolume`; the physical look unchanged (D279) |
| 35 | The Milky Way's arm grain | capped before the bloom (`arms.sparklecap` 30): it moves the Milky Way's frames; the lead compared the close-up before and after beside the goal's crop and took it (D279) |
| 36 | A rerolled Milky Way's crescents and bar-end gap | not mended behind a reroll-only gate: they are the default Milky Way's inner zone, mended with it next session, which may move the default frames (D279) |
| 37 | S108's frames | committed as plain pictures in `docs/pictures/s108/` (the two stands and the two edge-on captures); still not pinned (D279) |
| 38 | #238 and #239 | still wait for the owner's word; nothing entered in the register (D279) |
| 39 | NGC 4414's close stand turned 1.6 degrees | accepted: the roll about the true line of sight is the right one, and the close-up is the same picture (D279) |
| 40 | The Milky Way's view settling | accepted: one full-quality march (up to about 280 ms) after each move, the quality the look was meant to have, where `main`'s never-settling view marched at 2 of 8 sub-samples on every frame; a lower sub-sample ceiling under the look is the owner's to ask for (D279) |
| 41 | How a pass is merged | only if it is a gain at both ranges (full frame and close-up); a lane that does not converge under judged passes is switched to variant sheets on named axes, the goal the first tile, picked by the lead (D280) |
| 42 | NGC 4414's framing | the disc overfills the frame (`framing.scale` 0.45) as the photograph's does; the layer draws a radial fall-off of its own (display only) (D280) |
| 43 | NGC 4414's dust and tone | the lead's pick between the third and fourth passes (`dustArmClear` 0.82, depth 3.7, `inkOpaque` 0.5, `inkBrown` 0.8, `coreHot` 1.5, `grade.gain` 0, `grade.split` 0.1); the close-up accepted a little darker in its outer half than S107's (the fall-off is real there too) (D280) |
| 44 | The Milky Way's roll | 15 degrees, the bar at the goal's angle (ruling 16's 25 re-ruled) (D280) |
| 45 | The Milky Way's winding, width, tone and lanes | the lead's picks: from the variant sheets `arms.skelpitch` 0.9, `sparklecap` 10 (ruling 35's 30 replaced), knots `sizeMin` 20 / `sizeMax` 80, lanes `width` 65, `barglow` 1.5, `skelwidthgrow` 0.3; from the lead's fourteen 600-px variants `arms.floor` 0.4, `lavender` 0.35, `skelcore` 0.35, `skelcoreout` 1.2, `cap` 1.2, `sparklegain` 250000, `skelwidth` 0.75, `lanes.redness` 3.5, `lanes.depth` 2.0, `grade.gain` -2.5, `grade.saturation` 1.15 (the sheets' first defaults were near-black between the arms at full size) (D280) |
| 46 | The arms map's worker rebuild | about 0.8 to 0.9 s accepted for now: no stall, the picture arrives later after a skeleton slider settles (D280) |
| 47 | S109's frames | committed as plain pictures in `docs/pictures/s109/` (the two stands and the two edge-on captures; the close-ups not committed); still not pinned (D280) |
| 48 | #238 and #239 | **now ENTERED in the register on the owner's word** ("Yes, enter both", 2026-11-24): carried, the owner's, 117 open = 50 + 67. Rulings 20, 28 and 38 stand as the record of the wait. Their rulings (#238's physical fix with its re-capture, #239's central column) stay the owner's (D280) |
| 49 | The Milky Way's tone and winding | the lead's first-pass picks from four rounds of 600-px variants beside the goal: `barwarm` 1.0 (0.7 since ruling 58), `skelpitch` 0.75, `skelouter` 13.5, `edge.radius` 17, `grade.gain` -3.1, saturation 1.5, `arms.floor` 0.6, `skelcore` 0.6 (ruling 45's pitch, floor, core and grade replaced) (D281) |
| 50 | The Milky Way's lanes and grain | the lanes faint and broken (depth 0.8, gaps 0.4, ink 0.4: the second pass's lanes read as dark wire); the grain at 250000 points and gain 64000, the same stipple as 400000 at 40000 for about half the worker's cost (D281) |
| 51 | NGC 4414's dust | the lead's first-pass picks: `dustArmBreak` 0.85, `dustArmVary` 0.9, `dustArmWander` 0.5 (its range's top), `dustArmPitch` 26, `laneGaps` 0.47, `meshGaps` 0.27, `dustArmLit` 2.0, depth 3.4, redness 1.4, warmth 0.15 (ruling 43's depth replaced) (D281) |
| 52 | NGC 4414's lumps | **built, and drawn only as soft banks** (ruling 57's values; the second pass's pick, `lumps` 2.5 with `lumpSoft` 0.2 and `litGrain` 0.7, drew flakes and a crackle at the close stand); `lumpSize` 160, `lumpCover` 0.5, `lumpRim` 0, `lumpWhite` 1.2; the outer zone less blue (`cloudBlue` 1.0, `cool` 0.6), `sky.halo` 0.008. By the tool the final frame is nearer S109's on the inner and outer colours, the same on arm contrast and dark fraction, further on the colour step, A₂, A₃ and the bright points: ruled by the eye on the pair sheets, the owner's to re-rule (D281) |
| 53 | NGC 4414's core | `coreGain` 3, `coreHot` 3: the broad cream ball was the bloom spreading the nucleus point, not the glow terms (ruling 43's `coreHot` 1.5 replaced) (D281) |
| 54 | Shared files changed by the NGC 4414 lane | `SkyLayer.tsx`, `sky.ts` and `points.ts`, for the halo's and the star-first points' edge-on handover (bit-exact while the grazing weight is 1); the Milky Way's frames byte for byte (D281) |
| 55 | S110's frames | committed as plain pictures in `docs/pictures/s110/` (the two stands and the two edge-on captures; the close-ups not committed); still not pinned (D281) |
| 56 | The sparkle job's cost | accepted as the reviewer measured it: 0.50 to 0.70 s at 250000 points on a quiet machine, S109's 0.58 to 0.70 (no dearer than S109); the second pass's 400000 points cost 738-871 ms and one 56 ms main-thread long task, the lead's 250000 about half the job (D281) |
| 57 | NGC 4414's close-up, mended on the second reader's finding | the mesh half as deep (`floc.meshDepth` 2.8 -> 1.4), the lumps only as soft banks with the grain back (`lumps` 1.0, `lumpSoft` 0.3, `litGrain` 1.3), the hue's red cut halved (`tanHue` 0.05): picked from eight close-ups beside S109's at full size (sheet nv6, c7); the close-up S109's warm grain again, no crackle, no flakes; the cauliflower cloud not achieved (D281) |
| 58 | The Milky Way's bar, pink and veil, on the second reader's findings | `arms.barwarm` 0.7 (the bar had read gold, yellower than S109's), `knots.fadeR` 10 (the pink heaviest on the outermost arm), `knots.veil` 0.5 (near-black specks in the clusters); picked from a sheet of six (mv6). Not acted on: the rim as a near-closed ring, the grey-olive lanes, the edge-on lane's grain (section 6) (D281) |
| 59 | The Milky Way's arm drawing | the builder's composition c6 accepted as handed back: `skeloval` 1, `skelopen` -0.3, `skelopenturns` 0.3, `skelstart` 0.6, `skelpitch` 0.95, `skelwidthgrow` -0.3, `inner` 0, `fadewidth` 0.5, `skelcore` 1, `skelhold` 0, `skelcoreblue` 0.3, `blue` 0.45, `cyan` 0.15, `sparkleblue` 0, `knots.fadeR` 7, `knots.veil` 0.8 (rulings 49's `skelpitch` and `skelcore` and 58's `fadeR` and `veil` replaced). By the tool A₂ further (four even arms) (D282) |
| 60 | NGC 4414's dust blotches | kept only inside 2 kpc, on the second reader's finding (`blot` 1, `blotReach` 2.0): there they break up the record grooves; at the builder's 3.5 the close-up's lower half was smeared rust flakes, a loss against S110's. `blot` 0 removes them (D282) |
| 61 | NGC 4414's framing | `framing.scale` 0.48, the lead's pick from six whole pictures: sky on every side, the disc nearly filling the frame (ruling 42's 0.45 replaced) (D282) |
| 62 | NGC 4414's sparks | built, off (`sparkCount` 0; the builder's 120): the bloom spreads any point bright enough to show, so they read as soft discs; sharp points wait on a pass drawn after the bloom (D282) |
| 63 | NGC 4414's clouds | built, off (`lumpForm` 0): at strength the new clouds read as cotton puffs, at a mild strength (`lumps` 1.8, `litGrain` 0.9) they greyed the close-up's warm grain; the light stays S110's (ruling 57's `lumps` 1.0 and `litGrain` 1.3) (D282) |
| 64 | A lean session | one pass a lane, the lead's reading from the builders' sheets, the merged head's frames checked by hash and number; the documents' writer and the reviewer the eyes on the merged head (D282) |
| 65 | S111's frames | committed as plain pictures in `docs/pictures/s111/` (the two stands and the two edge-on captures of the final head 4b370c7; the close-ups not committed); not pinned (D282) |
| 66 | NGC 4414's close-up, mended on the second reader's finding | the lead's last pick from close-ups beside S110's at full size (two sheets, six then three): `blotReach` 2.0, `lumpForm` 0, `lumps` 1.0, `litGrain` 1.3, `sparkCount` 0; the close-up S110's again with its innermost grooves broken; by the tool a little nearer S110 on outer colour, colour gradient and arm contrast (D282) |
| 67 | The mandate of 2026-12-01 | read as 2026-11-23's renewed, until the weekly reset (2026-12-02 03:00Z): rulings in the owner's absence taken on recommendation and written down for review (D283) |
| 68 | The concurrency at S112 | four builders at once on disjoint files for part of the session (ruling 7 says two): the weekly quota was nearly unused; the 5-hour window, not the week, set the pace (D283) |
| 69 | The lead's tools | a durable folder outside the repository (`galaxygen-lead/`) for bundles, sheets and gate scripts; the temp directory had been wiped (D283) |
| 70 | The Milky Way's frame | `framing.scale` 0.68: the disc at the goal's size in the frame (S109's size re-ruled); the close and edge-on stands do not move with it (D283) |
| 71 | A new hook kind `glow` | light ADDED to the disc's starlight after `light`, in units of the model's own starlight at the innermost ring, read from the march's own `plane` texture (no new sampler), faded by `illGraze`: the bar could not be made long by multiplying (D283) |
| 72 | The Milky Way's bar | drawn in added cream light (`baradd` 6.5, `baraddlen` 1.3 and the rest); the old multiplying ball retired by its values (`barglow` 1, `barcore` 0) (D283) |
| 73 | The Milky Way's grain and glow band | 320000 points and 80000 field stars, the glow band 1.4 skeleton widths: dearer worker jobs accepted for the picture; the reviewer's numbers in its review (D283) |
| 74 | The pink regions | in groups with bare stretches (`groups` 0.45), 900 not 2000; two test bounds moved with the defaults (the share past four floor radii 0.15 -> 0.25; the skeleton region count 0.75 -> 0.7 of `total`) (D283) |
| 75 | The Milky Way's lanes | pulled toward a fixed red-brown (`rust`), drawn as knots and threads, fading with their arm's light; none past 12 kpc (D283) |
| 76 | `knots.haze`; the bar's lanes | the pink envelope built and off (under the regions' veil it drew dark purple blotches); the bar's two lanes tried and reverted (straight scratches past the drawn bar) (D283) |
| 77 | NGC 4414's light | every sprinkle term OFF (`litGrain`, `cloudCount`, `scAmt`, `clump`, `young`, `patch`, `lumps`, `puffs` 0): the light smooth, the detail in the dust; rulings 52, 57, 63 and 66 (the grain kept, the lumps as soft banks) replaced; S111's blotches off (`blot` 0; ruling 60 replaced) (D283) |
| 78 | NGC 4414 darker and bluer outside than the photograph | by the tool (dark fraction 0.241 against 0.157, outer colour +0.304 against +0.234 at the lead's pick): accepted for this close on the eye's verdict at both ranges; the next session's first item (D283) |
| 79 | A pass after the bloom | in `GalaxyView.tsx`, outside the layer's directory: it exists only under the illustrative look; the physical frames byte for byte (D283) |
| 80 | NGC 4414's sharp points | on, 220, a wide range of brightness (`sparkCount` 220, `sparkGain` 3e7, `sparkRange` 80, `sparkSlope` 1.4; at the builder's 350 a sprinkle of equal white dots); ruling 62's "built, off" replaced (D283) |
| 81 | The Milky Way's tone on the merged head | the lead's pick m5 from six variants at both ranges: `sparklegain` 64000, `skelfanbright` 0.7, `baradd` 6.5, `lanes.depth` 2, `lanes.ink` 0.9, `knots.sat` 1.5 (the inner windings had gone white and the lanes nearly vanished) (D283) |
| 82 | S112's frames | committed as plain pictures in `docs/pictures/s112/` (the two stands and the two edge-on captures of the final head feb5433; the close-ups not committed); not pinned (D283) |
| 83 | The close | the fast gates here; the full suite dispatched to GitHub on the session's head, as D246 has it (D283) |
| 84 | The last picks on the second reader's findings: the Milky Way | the lanes lighter and fading faster with their arm (`lanes.depth` 1.6, `lightPow` 4.5, `outerRadius` 11; ruling 81's lane values replaced): the bare lane at the close stand gone, but most lanes gone at the full frame too (the second reader); the pink a little less hot (`knots.magenta` 0, `sat` 1.4) (D283) |
| 85 | The last picks on the second reader's findings: NGC 4414 | the outer star clouds raised and the dust clouds thinned (`floc.shineOuter` 0.6, `shine` 3.6, `murk` 0.15), the sparks kept inside the disc (`sparkTo` 8.5): the close stand's outer third mended in part only (D283) |
| 86 | The Milky Way's lanes after ruling 84's loss at the full frame | the lead's pick from four variants read at BOTH ranges (`s112/lead/m5`, p3): `lanes.depth` 1.6 -> 2, `lightPow` 4.5 -> 4 (`outerRadius` stays 11; ruling 84's `depth` and `lightPow` replaced): the lanes run along the middle arcs again at the full frame (dark fraction 0.0062 -> 0.0072; 616f28b's 0.0091), the bare lane at the close stand's top right a faint trace, the outer arc's scratch gone. The final head 8d09ab3; the second reader did not read it (D283) |
| 87 | S113's mandate | run straight on from S112's close on the same word of the owner (until 2026-12-02 03:00Z) (D284) |
| 88 | The concurrency from S113 | at most three builders at once: the GPU, shared with the owner, could not carry four (ruling 68 narrowed) (D284) |
| 89 | The look capture under load | its ready limit and timeout raisable from the environment (`GALAXYGEN_READY_MS`, `GALAXYGEN_LOOK_TIMEOUT_MS`; the defaults unchanged); a warm-up capture first; a differing physical frame re-captured once before it counts (D284) |
| 90 | The lead's fast capture tool | one page kept open, variants through the paste box (`galaxygen-lead/cap.mjs`, outside the repository), for variant rounds; a close's frames still the look tool's (D284) |
| 91 | An agent's denied action | not done for it by the lead (lane D's process stop): the owner is told (D284) |
| 92 | The old spark mode | retired with its three controls (`floc.sparkSharp`, `sparkSize`, `sparkCap`), the review's should-mend, not rescaled (D284) |
| 93 | A new feature `brights` | sharp bright stars along the Milky Way's arm skeleton, drawn after the bloom: forty (`brights.count` 40, `gain` 5e7) (D284) |
| 94 | NGC 4414's sparks | faint and scattered with a wide range (`sparkGroup` 1.3, `sparkRange` 1000, `sparkSlope` 0.9, `sparkGain` 6e6, `sparkCount` 300, `sparkTint` 0.3; ruling 80's values replaced) (D284) |
| 95 | The edge-on bulges | the control built (`edge.grazeBulge`, `grazeBulgeRadius`) and left at 0 on both templates: on the Milky Way it drew a boxy outline, on NGC 4414 it changed little (D284) |
| 96 | NGC 4414's light | ADDED disc light out to the rim (`discGlow*`) and the star clouds in clumps (`shineClump*`); the dust's contrast lower by the tool, accepted for the pass and sent to a second pass (D284) |
| 97 | NGC 4414's core | `base.core` 0.6 -> 2 (the model's dust under the core thinned further: the stippled bulge gone); the test pinning 0.6 updated (D284) |
| 98 | The Milky Way's pink | at the goal's measured hue, 341 degrees (`knots.magenta` -0.25, `hue` 0.3, `coreBlue` 0); the regions' haze on (`knots.haze` 0.8), exempt from the veil (ruling 76's "built and off" replaced) (D284) |
| 99 | The Milky Way's lanes | held at full ink along their arm (`lanes.holdFloor` 0.15; ruling 86's `lightPow` no longer the fade); the bar's two lanes drawn from the drawn bar (`barDrawn` 1; ruling 76's reversion replaced) (D284) |
| 100 | The Milky Way's arms | the first winding from the bar's ends (`skeloval` 0.78, `skelopen` 0; ruling 59 re-ruled), the fans cut back (`skelfan` 0.6, `skelfanbright` 0.25), spurs and swells in the skeleton, a teal mottle in the grain (D284) |
| 101 | The Milky Way's tone | the builder's deeper grade, then the lead's pick on the merged head from six variants at both ranges (`grade.contrast` 0.92, `arms.floor` 0.66, `arms.lavender` 0.5) (D284) |
| 102 | S113's frames | committed as plain pictures in `docs/pictures/s113/` (the two stands and the two edge-on captures of the final head 61caffd4); not pinned (D284) |
| 103 | The close | the fast gates here (vitest file by file, the machine in use), the full suite dispatched to GitHub (D284) |
| 104 | NGC 4414's framing and second pass | `framing.scale` 0.55 and the second pass's values (the clouds softer, the dust deeper, the disc fading into haze); ruling 61's 0.48 replaced (D284) |
| 105 | The Milky Way's bar lanes, on the second reader's finding | faint soft traces (`lanes.barDepth` 0.45 -> 0.15, `barWidth` 35 -> 60): the two thin straight lines scored across the bar are gone; the lead's pick at both ranges (D284) |
| 106 | NGC 4414's nucleus and outer disc, on the second reader's findings | the nucleus a bright point inside its glow again (`base.core` 2 -> 1.5, `floc.coreHot` 3 -> 5; ruling 97's 2 replaced), the added disc light lower and shorter with more cloud at the rim (`discGlow` 0.17 -> 0.12, `discGlowTo` 10.5 -> 9.5, `shineOuter` 0.3 -> 0.5): the close stand's contrast back in part, its outer third's ground dimmer; the final head 1da41bf3 (D284) |
| 107 | The composer's cleanup, on the remount probe's finding | only the after-bloom pass is disposed (`GalaxyView.tsx`): lane D's disposal of EVERY pass - the last review's low finding answered too widely - deleted programs the renderer still queries when the look is toggled quickly: 12 `glGetProgramiv` warnings where `main`'s own build had 0. Found by the probes the reviewer had no budget to run; mended and re-probed by the lead before the merge (D284) |

## 5. What done means

Each template's illustrative frame set beside its goal reads as the same kind of picture to the owner's eye: the
Milky Way a blue-white barred spiral with a warm bar, narrow arms carrying brown lanes and strings of pink regions; NGC
4414 a warm-cored flocculent disc under a brown filament network with blue-white clumps outside. The physical look
unchanged byte for byte. The distance still left is stated at the close, per picture. **S105's gate: both read as the
same kind of picture; the owner's eye has not yet ruled** (`READING_PICTURES.md` Part S105). **S106's gate: both
read as their goal at a glance; what remains is texture and finish at close range, not composition; the owner's eye
has still not ruled** (Part S106). **S107's gate: both close-ups read as their goal's close-ups; what remains is
strength and balance, most of it within the owner's sliders, and a few forms; the owner's eye has still not ruled**
(Part S107). **S108's gate: the look holds away from the tuned stands (edge-on, orbited, under physics only and
star-first, rerolled); at the tuned stands neither frame moved nearer its goal, and both full frames are still plainly
unlike their goals in the ways section 6 lists** (Part S108). **S109's gate: both tuned full frames are now their
goal's kind of picture at a glance; neither is yet its goal at a second look: what separates them is texture and
balance (the Milky Way's speckle against clumps, its arm weights and lanes; NGC 4414's dust density and colour, its
cloud texture), most of it within the owner's sliders' reach, some of it new drawing; the owner's eye has still not
ruled** (Part S109). **S110's gate: the Milky Way is now plainly its goal's picture in substance and tone, short of it
in arm count and in the colour and richness of its details; NGC 4414 has its photograph's zones and nucleus but not yet
its cloud texture (its light grain again with soft banks), and by the tool it is nearer S109 on its colours and further
on the colour gradient and the bright points; NGC 4414 edge-on is mended; its close-up, a loss that the lead passed and
the second reader caught, is mended; the tones are within the owner's sliders, the textures
(cauliflower cloud, four arms) are new drawing; the owner's eye has still not ruled** (Part S110). **S111's gate: the
Milky Way took its largest step in composition since S109 (arms from the bar's tips, four arcs, no oval and no moat),
short of the goal in the starved stretch past the tips, the colour and richness of its details and its bar; NGC 4414
gained modestly - it sits in its frame, its innermost grooves are broken, by the tool it is a little nearer S110 on
outer colour, colour gradient and arm contrast - and its texture is S110's: the light still grain, no sharp bright
points (the new clouds and sparks built and off). The merged head's NGC 4414 close-up was a loss, passed by the lead
on a builder's sheet and caught by the second reader, the first to look; it is mended. The owner's eye has still not
ruled** (Part S111). **S112's gate: both pictures took their largest step of the build. The Milky Way's yellow ball is
a long cream bar with fans at its tips, the disc at the goal's size, the pink in groups, and by the tool it is nearer
on the colour step, A₂, the arm contrast and the slope; it is paler and flatter than the goal, its pink more magenta,
and since the last pick most of its lanes are gone at the full frame (the bare lane the second reader found at the
close stand is gone; the outer arcs there are fainter than S111's). NGC 4414's grain is gone: a smooth disc carved by
its dust, with sharp bright points and, since the last pick, blue-white cloud round its rim; it is darker and greyer
than the photograph, and at the close stand its outer third is still without S111's glittering blue-white cloud. The
second reader's three close-stand findings were not in the lead's reading, the third session running that the second
reader caught what the lead passed. The owner's eye has still not ruled**
(Part S112). **S113's gate: NGC 4414 took a step in light - lit to its rim by added light, its star clouds soft
clumps, its stippled bulge and ring arcs gone, its disc inside the frame in a blue-grey haze, by the tool nearer on
its colours, dark fraction, slope and bright points - but it is brighter and more even than the photograph, its
dust's contrast lower (arm contrast 1.96 against 2.72), its close stand flatter and milkier than S112's, its nucleus
without its white point. The Milky Way took a step in depth and form - a darker ground, the first winding an oval
from the bar's ends, arms that swell and fork, lanes along every arm, the pink at the goal's hue, sharp bright stars -
but its inner zone is much warmer and more crowded with red-pink than the goal's, its bar carries two scored lines,
and at the close stand its lowest arc is gone. The owner's eye has still not ruled** (Part S113).

## 6. What is left, in the order of what a viewer would gain

1. **The owner's own tuning pass** on the live sliders (the Tuning panel's Illustrative group, by feature, with a
   filter; no slider freezes the view) **and the owner's rulings**: #238 (the dust transmission's float32 underflow:
   the physical fix and the re-capture of the four NGC 4414 committed frames) and #239 (the model's central extinction
   on NGC 4414). Both are entered in the register on the owner's word (ruling 48); the rulings are still open.
2. **NGC 4414's dust and contrast**: the disc is lit to its rim now, but brighter and more even than the photograph -
   its outer third about as bright as the mid disc, the dust soft grey-brown smears with thin straight hairlines at
   close range, the close stand flatter and milkier than S112's (the second reader). Wanted: crisp, darker dust knots
   and cross-links (the second pass's next step: deepen the lanes' own filaments or cores, or broad soft brown arcs in
   a band term - not `murk`, whose soft clouds turn into flakes), the light falling outward, the arm contrast back
   (1.96 against the photograph's 2.72), A₁ (0.052 against 0.099).
3. **The Milky Way's inner zone**: much warmer than the goal (by the tool inner colour −0.172 against −0.459) - a ring
   of large red-pink regions crowded round a cream bar, where the goal has small sparse red dots; at close range the
   regions soft coral-red heaps. The ground between the arms blue-slate, not the goal's lighter lavender (a lavender
   hue in the grade made it mauve-grey). The dark fraction three times the goal's (0.0199 against 0.0066: the lanes and
   crescents).
4. **The Milky Way's bar**: its two lanes, drawn from the drawn bar, read as two thin straight orange-brown lines scored
   along it (the goal's bar has none); the bar longer than the goal's, with a pale halo, dim at its tips; one flank
   straight against the dark crescent at azimuth 60; not checked on a reroll; the bar-tip complexes not done; soft
   blue-white discs round the pink clumps at the bar's tips in a 4.5 kpc zoom (source not found).
5. **The Milky Way's close stand**: the lowest arc the baseline showed at the bottom left is gone (four arcs where
   there were five; the bottom 40 % empty haze); the lower-left lane darker than S112's; the stipple uniform, the teal
   mottle barely visible. The top-right lane now lies along its arm's stipple, with a faint grey ghost in the corner;
   its cure in kind (the ink following the arm's DRAWN light in the shader) is not built.
6. **The Milky Way's forms**: the arm starts not a thick grainy band; the arms still fairly even in azimuth (A₂ 0.097
   against 0.194); a wide dark gap at the top; the outer arms disjoint blue arcs; opening the first winding further
   drew a dark hole round the bar.
7. **NGC 4414's centre and rim**: the nucleus without its white point (a large smooth cream glow since `base.core` 2,
   where the photograph has a bright compact core); the ring arcs round it thinned by `core` / `ringIn` (gone at the
   full frame to this reader, not removed in kind); the rim a smooth regular oval in a soft blue haze where the
   photograph's is patchy; inner colour a little redder than the photograph (+0.583 against +0.508).
8. **Away from the tuned stands**: the edge-on bulges (the control built, at 0: on the Milky Way it drew a boxy
   outline); the Milky Way's edge-on centre warm orange-cream where it was blue-white (the grade's pivot); exposure +3
   washes the look out (the cure would be in `grade.ts`: the white following part of the exposure, or a lower,
   longer knee); a reroll of each template with this session's skeleton, bar and clouds; the after-bloom path without
   HDR not exercised by a capture; the review's findings on the merged head (D284).
9. **Cost and the rest**: none of this session's new terms timed (NGC 4414's clumps, up to six noise octaves a ray,
   and its disc glow; the lanes' band cut, `ridgeAt` per lane texel in the worker); the fans' and the bar's grain now
   read off one table (141 ns against 29 to 38 ns a read, the table about 30 ms to build); S112's cost items (D283) not
   re-measured; no number taken on a quiet machine; `FluxPoints`' instrument wing pass reads the unlifted position
   inside the handover (the instrument only; S108's low item); a third template would want its own preset.
