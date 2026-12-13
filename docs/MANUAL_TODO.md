# Manual TODO

Things the build cannot do for itself, queued for one pass by hand. Nothing here
blocks a session; everything here is owed before the project is finished.

## 1. Session tags

**Since 2026-09-30 (rule C2e as amended, D193) every session tags its own merge at
close and this table is the record, not a queue.** The procedure, after the
`--no-ff` merge to `main` is pushed:

```sh
git tag -a s<NN> <merge sha> -m "S<N>: <what the row did>"
git push origin s<NN>
git ls-remote --tags origin | grep "s<NN>"     # the listing is the check
```

then add the row below as **applied** with the SHA the tag peels to (a merge's
hash is known once it exists; the tag is made after the merge, so no row is left
`TBD` any more). **No tag is queued.** A session that finds itself behind a proxy
that refuses tag refs (the web environment, below) queues its command here instead,
marks its row **queued**, and says so in its decision.

**Why this file exists (history, kept).** The web sessions pushed through an egress
proxy that allowed branch refs and refused tag refs: `git push origin s01` returned
HTTP 403, and the GitHub API answered `"Write access to this GitHub API path is not
permitted through this proxy"`, while pushes to `main` in the same session
succeeded `[verified: DECISIONS.md D40]`. It was a policy on the path, not a
permission on a token, so no credential handed to a session changed it. Rather
than have eleven closes each end in the same failure, **no session tagged** (rule
C2e until D193): each queued its command here, and they were applied in one go from a
desktop checkout. **The first batch ran on 2026-09-27** from this desktop, on the
owner's word ("run the tag batch for me"): 39 tags, `s00`–`s20` and `s22`–`s39`,
the listing under D161, the run recorded at D192. **Rows `s40`–`s42` were applied on
2026-09-30** by the same desktop on the owner's word ("run the tags and do them with
each session from now on"): 42 tags on the remote, the listing appended under D161
(D193).

**How a session updated this until D193.** At close, a session added its own row
with the merge SHA left as `TBD` — a merge commit cannot contain its own hash — and
**filled in the previous session's SHA**, which was knowable by then. So the table
ran one row behind, by construction. Since D193 the tag is made after the merge and
the row is written with its SHA at once.

| S | Tag | Merge commit on `main` | State |
|---|---|---|---|
| 0 | `s00` | `0bc546d` | **applied** — pushed from the desktop session that ran S0 |
| 1 | `s01` | `4ebbe8f8dfeb` | **applied** 2026-09-27 — the stale `s01` deleted and re-pointed first, as the note below said

> **Delete the stale `s01` before running the batch.** An `s01` tag was pushed by
> hand at `56d7510` while S1 was still open, and `main` was afterwards rebuilt into
> a single merge commit per session at the owner's request (D41). `56d7510` is no
> longer reachable from `main`, so that tag now points at an orphan whose tree is
> S1's state *before* its last two commits. Nothing is lost — the content is all in
> the current merge — but the tag has to be re-pointed, and a tag cannot be moved
> from a web session (the same 403 that created this file). This is the cost of the
> rewrite, recorded rather than left to be discovered when the batch runs.
> **Still outstanding as of 2026-09-12**, and checked rather than taken on
> report: `git ls-remote origin refs/tags/s01` returns `e3e8bba`, which peels to
> the orphaned `56d7510`. A local `git tag -d s01` does not touch the remote —
> the refspec push below is what deletes it, and it must run before the batch
> creates the new one, or the create fails as already-existing.

| 2 | `s02` | `fa7e74fb3cc2` | **applied** 2026-09-27 |
| 3 | `s03` | `8a6032ca31be` | **applied** 2026-09-27 |
| 4 | `s04` | `c4f217390464` | **applied** 2026-09-27 |
| 5 | `s05` | `4cc994062473` | **applied** 2026-09-27 |
| 6 | `s06` | `a7148384433b` | **applied** 2026-09-27 — the batch's literal `a71483844338` had an extra digit; the tag points at the S6 merge (D192)
| 7 | `s07` | `9b5c612ef027` | **applied** 2026-09-27 |
| 8 | `s08` | `589cb0f52805` | **applied** 2026-09-27 |
| 9 | `s09` | `635c3c8ff43d` | **applied** 2026-09-27 |
| 10 | `s10` | `ff129283543c` | **applied** 2026-09-27 |
| 11 | `s11` | `b1a62302bb47` | **applied** 2026-09-27 |
| 12 | `s12` | `701ab3ac12b2` | **applied** 2026-09-27 |
| 13 | `s13` | `6a2f3f7e669b` | **applied** 2026-09-27 |
| 14 | `s14` | `e645d430db90` | **applied** 2026-09-27 — the *second* S14 merge (D115); `780cd15` is the first and is not tagged |
| 15 | `s15` | `71a25128d33c` | **applied** 2026-09-27 |
| 16 | `s16` | `b0589232c886` | **applied** 2026-09-27 |
| 17 | `s17` | `4338a60fdcd2` | **applied** 2026-09-27 |
| 18 | `s18` | `4c73bca169b5` | **applied** 2026-09-27 |
| 19 | `s19` | `2a8a9b4fc32d` | **applied** 2026-09-27 |
| 20 | `s20` | `7e96422190ab` | **applied** 2026-09-27 — filled in by S21 (a) |
| 21 | `s21` | *no merge commit exists* | **not tagged, by design** — see below |
| 22 | `s22` | `b3939fe64ac8` | **applied** 2026-09-27 — filled in on 2026-09-26 (D171) |
| 23 | `s23` | `fb4a2da1f1d1` | **applied** 2026-09-27 — **not a merge**: S23 ran on `main` without a session branch and was recorded after the fact (D171); the tag marks its last commit |
| 24 | `s24` | `4a20490c5043` | **applied** 2026-09-27 — **not a merge**, as S23 (D171); the last commit of D163–D170 |
| 25 | `s25` | `a4c95cec0be9` | **applied** 2026-09-27 — the first row of the second build; filled in by S26 |
| 26 | `s26` | `05655dba6948` | **applied** 2026-09-27 — filled in by S27 |
| 27 | `s27` | `c72dffd59d36` | **applied** 2026-09-27 — filled in by S28 |
| 28 | `s28` | `e30d33a9d060` | **applied** 2026-09-27 — filled in by S29 |
| 29 | `s29` | `70ed6bd1da8d` | **applied** 2026-09-27 — filled in by S30 |
| 30 | `s30` | `34a76f6fa560` | **applied** 2026-09-27 — filled in by S31 |
| 31 | `s31` | `57c3d38d7810` | **applied** 2026-09-27 — filled in by S32 |
| 32 | `s32` | `89fa20c39e94` | **applied** 2026-09-27 — filled in by S33 |
| 33 | `s33` | `9f43a305a2be` | **applied** 2026-09-27 — filled in by S34 |
| 34 | `s34` | `7b61e2edce88` | **applied** 2026-09-27 — filled in by S35 |
| 35 | `s35` | `5d4cb7885dd0` | **applied** 2026-09-27 — filled in by S36 |
| 36 | `s36` | `f6ec37e5435f` | **applied** 2026-09-27 — filled in by S37 |
| 37 | `s37` | `12c5f80497cc` | **applied** 2026-09-27 — filled in by S38 |
| 38 | `s38` | `80fbf33f9394` | **applied** 2026-09-27 — filled in by S39 |
| 39 | `s39` | `8d8c89475086` | **applied** 2026-09-27 — filled in by S40 |
| 40 | `s40` | `73b95410fa1c` | **applied** 2026-09-30 — filled in by S41; tagged on the owner's word of 2026-09-30 (D193) |
| 41 | `s41` | `75abd5e4029e` | **applied** 2026-09-30 — filled in by S42; tagged the same day (D193) |
| 42 | `s42` | `396bd66ea368` | **applied** 2026-09-30 — the SHA resolved by the grep below; the last row of the queue, tagged the same day (D193) |
| 43 | `s43` | `493c783a7fc9` | **applied** 2026-09-30 at S43's own close — the first tag made under the amended C2e (D193); the SHA written on `main` in the commit after the merge, since a merge cannot carry its own hash |
| 44 | `s44` | `83d2ca25d7d7` | **applied** 2026-10-01 at S44's own close (C2e as amended, D193; D195); the SHA written on `main` in the commit after the merge, as S43's was |
| 45 | `s45` | `11af920ba02c` | **applied** 2026-10-01 at S45's own close (C2e; D196); the SHA written on `main` in the commit after the merge, as S43's and S44's were |
| 46 | `s46` | `7e23ba4337e5` | **applied** 2026-10-01 at S46's own close (C2e; D197, D198); the SHA written on `main` in the commit after the merge |
| 47 | `s47` | `bb8e0fb04e44` | **applied** 2026-10-01 at S47's own close (C2e; D199); the SHA written on `main` in the commit after the merge |
| 48 | `s48` | `62c7f8a79960` | **applied** 2026-10-01 at S48's own close (C2e; D200–D203); the SHA written on `main` in the commit after the merge |
| 49 | `s49` | `f118934182db` | **applied** 2026-10-01 at S49's own close (C2e; D204); the SHA written on `main` in the commit after the merge |
| 50 | `s50` | `70f8ad54f9e8` | **applied** 2026-10-03 at S50's own close (C2e; D205–D209); the SHA written on `main` in the commit after the merge; closed without the suite on the owner's word |
| 51 | `s51` | `f87f802e80a4` | **applied** 2026-10-03 at S51's own close (C2e; D210); the SHA written on `main` in the commit after the merge |
| 52 | `s52` | `d71b6e06472b` | **applied** 2026-10-03 at S52's own close (C2e; D211); the SHA written on `main` in the commit after the merge |
| 53 | `s53` | `30c70ee625dd` | **applied** 2026-10-03 at S53's own close (C2e; D212); the SHA written on `main` in the commit after the merge |
| 54 | `s54` | `968ca1410ef4` | **applied** 2026-10-04 at S54's own close (C2e; D213); the SHA written on `main` in the commit after the merge |
| 55 | `s55` | `17acad8fe323` | **applied** 2026-10-04 at S55's own close (C2e; D214); the SHA written on `main` in the commit after the merge |
| 56 | `s56` | `1f4dbde367d0` | **applied** 2026-10-04 at S56's own close (C2e; D215); the SHA written on `main` in the commit after the merge |
| 57 | `s57` | `15fd43444fbe` | **applied** 2026-10-04 at S57's own close (C2e; D216); the SHA written on `main` in the commit after the merge |
| 58 | `s58` | `a15b164ba67d` | **applied** 2026-10-05 at S58's own close (C2e; D217); the SHA written on `main` in the commit after the merge |
| 59 | `s59` | `6c2f1d2b59a0` | **applied** 2026-10-05 at S59's own close (C2e; D218); the SHA written on `main` in the commit after the merge |
| 60 | `s60` | `13217d285750` | **applied** 2026-10-12 at S60's own close (C2e; D219); the SHA written on `main` in the commit after the merge |
| 61 | `s61` | `8ce8ac36e8f7` | **applied** 2026-10-14 at S61's own close (C2e; D220); the SHA written on `main` in the commit after the merge |
| 62 | `s62` | `da1da078ffa7` | **applied** 2026-10-14 at S62's own close (C2e; D221); the SHA written on `main` in the commit after the merge |
| 63 | `s63` | `40e5aa0eb335` | **applied** 2026-10-15 at S63's own close (C2e; D223); the SHA written on `main` in the commit after the merge |
| 64 | `s64` | `9d0722ede008` | **applied** 2026-10-15 at S64's own close (C2e; D224); the SHA written on `main` in the commit after the merge |
| 65 | `s65` | `7348ad932874` | **applied** 2026-10-15 at S65's own close (C2e; D225); the SHA written on `main` in the commit after the merge |
| 66 | `s66` | **bfa567188bfa** (entered after the merge) | **applied** 2026-10-16 at S66's own close (C2e; D226); the SHA written on `main` in the commit after the merge |
| 67 | `s67` | `8e90c9cd4c20` | **applied** 2026-10-19 at S67's own close (C2e; D227); the SHA written on `main` in the commit after the merge |
| 68 | `s68` | `99abdc3bf83d` | **applied** 2026-10-20 at S68's own close (C2e; D232); the SHA written on `main` in the commit after the merge |
| 69 | `s69` | `6cc833696c4f` | **applied** 2026-10-21 at S69's own close (C2e; D233); the SHA written on `main` in the commit after the merge |
| 70 | `s70` | `ad088586e31f` | **applied** 2026-10-21 at S70's own close (C2e; D234); the SHA written on `main` in the commit after the merge |
| 72 | `s72` | `c5cb1ff26592` | **applied** 2026-10-26 at S72's own close (C2e; D235); the SHA written on `main` in the commit after the merge; row 71 (W3) is the owner's and untagged |
| 73 | `s73` | `8293f93e2b70` | **applied** 2026-10-26 at S73's own close (C2e; D236); the SHA written on `main` in the commit after the merge |
| 71 | `s71` | `147103268237` | **applied** 2026-10-27 at S71's close (C2e; D237): the owner's W3 merged as built, ruling 6, F-4-1's display half; closed after S72 and S73 because the row was the owner's; the SHA written on `main` in the commit after the merge |
| 74 | `s74` | `cbbda4506369` | **applied** 2026-10-27 at S74's own close (C2e; D238); the SHA written on `main` in the commit after the merge |
| 75 | `s75` | `e1ae593ce397` | **applied** 2026-10-28 at S75's own close (C2e; D239); the SHA written on `main` in the commit after the merge |
| 76 | `s76` | `9cf660434c86` | **applied** 2026-10-31 at S76's own close (C2e; D240); the SHA written on `main` in the commit after the merge |
| 77 | `s77` | `2e9639ed8f6e` | **applied** 2026-10-31 at S77's own close (C2e; D241); the SHA written on `main` in the commit after the merge |
| 78 | `s78` | `2b08853726e2` | **applied** 2026-11-01 at S78's own close (C2e; D242); the SHA written on `main` in the commit after the merge |
| 79 | `s79` | `06eb29a1bc4c` | **applied** 2026-11-02 at the lead's merge of the #207 side session (C2e; D243); the SHA written on `main` in the commit after the merge |
| 80 | `s80` | `38e06dde3f33` | **applied** 2026-11-02 at S80's own close (C2e; D244, D245 — closed on the fast gates); the SHA written on `main` in the commit after the merge |
| 81 | `s81` | `6716ce94d5c6` | **applied** 2026-11-02 at S81's own close (C2e; D246, D247 — the fast gates, D245 / D246); the SHA written on `main` in the commit after the merge |
| 82 | `s82` | `c218b0b23e07` | **applied** 2026-11-02 at S82's own close (C2e; D248, D249 — the fast gates, D245 / D246); the SHA written on `main` in the commit after the merge |
| 83 | `s83` | `ba59844a1d80` | **applied** 2026-11-02 at S83's own close (C2e; D250 — the fast gates, D245 / D246); the SHA written on `main` in the commit after the merge |
| 84 | `s84` | `e47dc71b5059` | **applied** 2026-11-02 at S84's own close (C2e; D252 the rulings first, D253 — the fast gates, D245 / D246); the SHA written on `main` in the commit after the merge; run after S85 (D251 ruling 3) |
| 85 | `s85` | `2dbcfaec67d1` | **applied** 2026-11-02 at S85's own close (C2e; D251 — a docs-only close, the docs tests); the SHA written on `main` in the commit after the merge; S84 waits on BUILD_V ruling 2 and takes its row when it runs |
| 86 | `s86` | `5a1b69a11519` | **applied** 2026-11-03 at S86's own close (C2e; D254 — the subset and the fast gates, D245 / D246; M1's first session: merged into `batch-m1`, not `main` — the SHA is that merge's, written on `batch-m1` in the commit after it; `main` takes the batch at S88) |
| 87 | `s87` | `097a0b05272e` | **applied** 2026-11-03 at S87's own close (C2e; D255 — the subset and the fast gates, D245 / D246; M1's second session: merged into `batch-m1`, not `main` — the SHA is that merge's, written on `batch-m1` in the commit after it; `main` takes the batch at S88) |
| 88 | `s88` | `7aed48b07c3a` | **applied** 2026-11-03 at S88's own close (C2e; D256 — the batch's unrun files, the two reference tests and the fast gates, D245 / D246; M1's close: merged into `batch-m1`, then `batch-m1` into `main` on the owner's full suite's EXIT=0 — the SHA is the merge into `main`'s, written after it; tag s88 on that merge) |
| 89 | `s89` | `96d743880771` | **applied** 2026-11-04 at S89's own close (C2e; D257 — the subset and the fast gates, D245 / D246; M2's first session: merged into `batch-m2`, not `main` — the SHA is that merge's, written on `batch-m2` in the commit after it; `main` takes the batch at S90) |
| 90 | `s90` | `cdaac23c1afd` | **applied** 2026-11-09 at S90's own close (C2e; D258 — the batch's unrun files, the two reference tests re-based and the fast gates, D245 / D246; M2's close: the merge into `batch-m2`; the SHA is the merge into `batch-m2`'s, written on `batch-m2` in the commit after it). **`batch-m2` (15a0612, after S90a) merged into `main` 2026-11-09 as `66687e05958625c3d2c143a6c8ccb7088420edfb`** on the GitHub runner's full suite (run 42558372671 on `session-90a`: 1713 passed, 41 skipped, specs OK; the owner's word "Yes, merge to main", no local suite — D246) |
| 90a | `s90a` | `af69bd7a947e` | **applied** 2026-11-09 at S90a's own close (the S90a side session beside S90, as S79 beside S78 — D259: the nightly's fourteen CI-only failures read and marked `machine_pinned`, #216 and #217 opened; the gate's dispatched `ci` run on `session-90a` green — run 42558372671, 1713 passed, 41 skipped, specs OK, the first green full run since M1's merge; merged into `batch-m2` — the SHA is that merge's, written on `batch-m2` in the commit after it; the tag on the merge) |
| 91 | `s91` | `e4d9ee8e18e7` | **applied** 2026-11-10 at S91's own close (C2e; D260 — the stage's files, the clustering gate and the fast gates, D245 / D246; M3's first session: merged into `batch-m3`, not `main` — the SHA is the merge into `batch-m3`'s, written on `batch-m3` in the commit after it; the gate's dispatched `ci` run on `s91-marks-lifted` reads the thirteen lifted #216 marks on the runner, S92's to read) |
| 92 | `s92` | `5d83067d9e61` | **applied** 2026-11-11 at S92's own close (C2e; D261 — row 92 closed PARTIAL, S93 carries it; the fast gates and the GitHub runner's full suite on `session-92`, run 42918523059, its two failures mended, D245 / D246; merged into `batch-m3`, not `main` — the SHA is the merge into `batch-m3`'s, written on `batch-m3` in the commit after it; the machine-pinned three-legs gate of `test_pieces` unread at S92, S93's close's to read by name) |
| 93 | `s93` | `ed237b9e946a` | **applied** 2026-11-11 at S93's own close (C2e; D262 — row 92 continued, batch M3's close: five lanes, the three-legs gate read by name, the layer-off reference re-based, the hash pinned once; the fast gates and the GitHub runner's full suite on `session-93` at 1eb7f2d, run 42938224513, its six failures re-pinned in tests, D245 / D246; merged into `batch-m3`, not `main` — the SHA is the merge into `batch-m3`'s, written on `batch-m3` in the commit after it). **`batch-m3` (e2e571f) merged into `main` 2026-11-11 as `e115d7cd2e818ef671660c5cdacf3808161bbae3`** on the GitHub runner's full suite (run 42952574634 on `batch-m3`: 1752 passed, 27 skipped, specs OK; the owner's word "Merge if green", no local suite — D246) |
| 94 | `s94` | `8e42f54555f0` | **applied** 2026-11-12 at S94's own close (C2e; D263 — Audit VI, BUILD_V row 93: the three batches read again by seven Opus agents, 50 findings and the gate's verdict in `AUDIT_VI.md` §6, `tests/test_audit_vi.py` added, nothing under `model/galaxy`, the fast gates, D245 / D246; the SHA is the merge's, filled by the lead in the commit after it) |
| 95 | `s95` | `970ea6314132` | **applied** 2026-11-12 at S95's own close (C2e; D264 — Audit VI's fixes: the weak-test class's tests, the request walker committed and the fixture re-recorded from a walk, F-W-1 mended in the viewer, the readings corrected, #160 / #173 struck and #223 / #224 opened, nothing under `model/galaxy`, the fast gates, D245 / D246; the SHA is the merge's, filled by the lead in the commit after it) |
| 96 | `s96` | `13b646885420` | **applied** 2026-11-12 at S96's own close (C2e; D265 — the reading session: two Opus readers fetched the sources eighteen register entries waited on, written into the reading files; #81 / #144 / #145 permanent, #130 / #95 / #136 / #181 a sourced build or a rewritten closer, five rulings put to the owner; the pictures' diagnosis; nothing under `model/galaxy`, the fast gates, D245 / D246; the SHA is the merge's, filled by the lead in the commit after it) |
| 97 | `s97` | `329b406f0161` | **applied** 2026-11-12 at S97's own close (C2e; D266 — the pictures, first part, BUILD_VI row 97 on the owner's word "The pictures": `knotsIntensity` and the Tuning panel's "load a combination" built, the diagnosis's experiments finished and sixteen combinations measured for the owner's pass (`READING_PICTURES.md` part S97), the model gaps traced, #226 / #227 / #228 opened and #144 / #146 / #147 amended; no display default, no frame, nothing under `model/galaxy`; vitest, the typechecks, the picture test byte for byte and the fast gates, D245 / D246; the SHA is the merge's, filled by the lead in the commit after it) |
| 98 | `s98` | `62862d463d09` | **applied** 2026-11-12 at S98's own close (C2e; D267 — the readings for what the model lacks, BUILD_VI row 98: two Opus readers and an Opus measurer read the sources and the model S97's trace asked for, written into `READING_DISC_HEIGHT.md` (new), `READING_BAR.md`, `READING_GAS_SHOCK.md` and `READING_CLOUD_LAYER.md`; #227 a build with its source read, #146's miss against Portail et al. 2017 entered with no bound, #144 permanent and sharpened, #147's bracket, #228 restated, #229 / #230 opened; no frame, nothing under `model/galaxy` or `frontend`; the docs and register tests, D245 / D246; the SHA is the merge's, filled by the lead in the commit after it) |
| 99 | `s99` | `814cebf44a97` | **applied** 2026-11-12 at S99's own close (C2e; D269 — batch P's first session, BUILD_VI row 99, on D268's adoption: the stellar layer one height per galaxy on the stellar mass scale length (#227: 334 / 229 pc, the law kept as a check), the Milky Way template's bar pinned to Portail et al. 2017's non-axisymmetric mass (#146: 0.2893 → 0.6862), the spurs' walk read at the foot (#220 discharged), the clouds' first power sourced (#229 discharged), the knots as regions measured and ruled permanent (#181), NGC 4414's dust check built and missed (#136); #231 / #232 opened; the runner's uncommitted look on the merged head; no frame, no bundle, no display default; the lanes' own files and the docs and register tests, the runner's whole suite dispatched (run 43206552351) and read at S100, D245 / D246; merged into `batch-p`, not `main`; the SHA is the merge's, filled by the lead in the commit after it) |
| 100 | `s100` | `04cb8ca781a5` | **applied** 2026-11-12 at S100's own close (C2e; D270 — batch P's close, BUILD_VI row 100: the default bar's length by Erwin 2019's Table 4 on the baryons' mass (#80: 2.270 → 3.140 kpc, rows 15-17 still misses), the atomic gas its own response and the placed gas a blend (#130), the clusters' offsets by age built and not merged (#95, on `s100-offset`), the one re-pin pass in four builders with two model mends ruled in it (the layer's height where the fit publishes no length; the spill's declaration re-read), #221 discharged, #233 opened and held; the hash pinned (27561e8d…), the layer reference re-based (`tests/layer_reference_s100.json`), the bundles exported, the request fixture re-recorded, the nine frames regenerated (a bar shows, NGC 4414 lies flat, neither is near); the fast gates and the docs and register tests, the runner's whole suite read twice (runs 43206552351 and 43217291753), D245 / D246; merged into `batch-p`; **`batch-p` merged `--no-ff` into `main` on 2026-11-13 at `12d26007daf4`, on the owner's word ("Merge it") and the runner's whole suite on `batch-p`'s closing head 1d8bcf8 — run 43313689515: 1846 passed, 35 skipped, 10 xfailed, none failed in 3:19:54**; the SHA is the merge's, filled by the lead in the commit after it) |
| 101 | `s101` | `7ffdb0358706` | **applied** 2026-11-17 at S101's own close (C2e; D271 - the register's destinations, BUILD_VI row 101, documents only: the yardstick read again on batch P's model (READING_PICTURES.md Part S101), #101 and #147 ruled permanent, every other carried item given a destination in BUILD_VII (drafted, not adopted), #234 opened (the arms' molecular gas at a gain of one, the owner's), the causes of #226, #230 and #233 named, 115 open = 49 + 66; no model byte, no display default, no frame moved).) |
| 102 | `s102` | `9aba9988d94b` | **applied** 2026-11-17 at S102's own close (C2e; D272 - batch Q's close, BUILD_VII rows 102-103 (a draft): #232 the HII region grown past its natal clump and drawn at its radius, #230's pitch averaged over the layer's height with the count's taper at a turn back, #226's edge declared; #230 and #232 discharged, #235 and #236 opened, 115 open = 49 + 66, 104 discharged; on the held head `batch-q-lanes` #234 (ii) built and rendered, no lanes; #231 frames-only on `q-231`; no frame nearer the goals; the tag is on `batch-q`'s closing head; `batch-q` merged into `main` 2026-11-18, d47c19b91768) |
| 103 | `s103` | `a06633031d96` | **applied** 2026-11-17 at S103's own close (C2e; D273 - the reading row, BUILD_VII row 105, documents only: the lanes read (`READING_LANES.md`) and put to the owner under #234 ((i) no lane recommended), #235's defect named and #226's cliff traced to the gas's own end (`READING_HII_SIZES.md` Part S103, `READING_DISC_EDGE.md`), #86, #83, #96, #135, #162 sourced for batch R, #131 permanent, #118 (c) closed, #149 / #88 / #97-#98 / #129 the owner's (`READING_ROW_105.md`), the masers' trace answered; 115 open = 50 + 65, 104 discharged; no model byte, no display default, no frame moved; the tag is on `session-103`'s closing head, merged into `batch-q`, and with it into `main` 2026-11-18, d47c19b91768) |
| 105 | `s105` | `a2e6e9e6cdac` | **applied** 2026-11-23 at S105's own close (C2e; D275, D276 - BUILD_VIII rows 105-110, the pictures first: the viewer's illustrative look under `frontend/src/galaxy/illustrative/` - the look's switch and grade, the pink regions, the lanes, the arms and the bar, NGC 4414's dust network, one shared map - tuned beside the two goal pictures and made the default look; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build, no blocker). The annotated tag peels to the merge of `session-105` into `main`. **Row 104 (`s104`) is `batch-r`'s and enters with that batch's merge** (D275). |
| 106 | `s106` | `8ac63d733b49` | **applied** 2026-11-23 at S106's own close (C2e; D277 - BUILD_VIII rows 111-114, the pictures first: the illustrative look brought to its goals' composition - the gas map's streaks smoothed, the Milky Way on a drawn arm skeleton carrying glow, grain, lanes and pink regions, NGC 4414's dust as threads and a mesh with star clouds and a sky, its nucleus mended under the look; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build, no blocker). The annotated tag peels to the merge of `session-106` into `main`. |
| 107 | `s107` | `833aebcc7376` | **applied** 2026-11-23 at S107's own close (C2e; D278 - BUILD_VIII rows 115-118, the pictures first: the illustrative look at close range - the layer's map and sparkle built in a worker (no slider stalls), one canvas per landing (the cause of the `glGetProgramiv` burst), the Milky Way two-armed and patchy with ragged regions on braided lanes, NGC 4414's dust on narrow broken lanes over a crisp grain; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build, no blocker). The annotated tag peels to the merge of `session-107` into `main`. |
| 108 | `s108` | `26c53ef2e18e` | **applied** 2026-11-24 at S108's own close (C2e; D279 - BUILD_VIII rows 119-122, the pictures first: the illustrative look away from its two tuned stands - a tour of 222 captures, an edge-on handover to the model's own volume (per ray, bit-exact below 72 degrees), physics only draws the physical look, the roll held through any orbit, star-first points edged, the layer's seeds following a rerolled galaxy, the near clouds and the arm grain's soft discs mended; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build, no blocker, one defect fixed). The annotated tag peels to the merge of `session-108` into `main`. |
| 109 | `s109` | `51ea99a6e8ce` | **applied** 2026-11-24 at S109's own close (C2e; D280 - BUILD_VIII rows 123-126, the pictures first: the two tuned frames brought to their goals' kind - NGC 4414 a flocculent disc that overfills the frame and dissolves at its edge, a white core in a cream glow, broken brown dust bands, heaps of star clouds; the Milky Way a four-armed spiral with an oval of arm round a cream bar at the goal's angle, the arm map read at the arm's nearest point, a slider drag's freeze mended; #238 and #239 entered in the register on the owner's word; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build). The annotated tag peels to the merge of `session-109` into `main`. |
| 110 | `s110` | `53c56f175153` | **applied** 2026-11-24 at S110's own close (C2e; D281 - BUILD_VIII section 6 again, the pictures first: the Milky Way a glowing lavender disc with a smooth edge, three windings, a compact cream bar, arms of fine stipple with faint broken lanes and pink clusters, faint stars over the disc; NGC 4414 with its colour zones, a compact nucleus, a browner broken dust network, soft lumps of light, a haze under the outer clouds, and its edge-on view tapering again; the tone picked by the lead from variant sheets; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build). The annotated tag peels to the merge of `session-110` into `main`. |
| 111 | `s111` | `45f04e2ac3c5` | **applied** 2026-11-24 at S111's own close (C2e; D282 - BUILD_VIII section 6 again, a lean session, one pass a lane: the Milky Way's arms leave the bar's two tips and wind as four, the detached oval and the violet moat gone, the pink weighted inward - default values only; NGC 4414's inner dust in ragged brown blotches in place of the record grooves, the disc inside its frame, bright points on though soft; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build). The annotated tag peels to the merge of `session-111` into `main`. |
| 112 | `s112` | `291dc205f6e9` | **applied** 2026-12-01 at S112's own close (C2e; D283 - BUILD_VIII section 6 again on the owner's renewed mandate, four lanes: the Milky Way's bar a long cream bar drawn in added light (a new hook kind, `glow`) with white fans at its tips, the disc at the goal's size, the pink in groups with bare stretches, the lanes broken red-brown knots; NGC 4414's light smooth and carved by its dust (every sprinkle term off), star clouds cut by the dust, about two hundred sharp bright points drawn in a pass after the bloom; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build; a second reader whose four findings the lead's last picks answered). The annotated tag peels to the merge of `session-112` into `main`. |
| 113 | `s113` | `c4564fca3892` | **applied** 2026-12-01 at S113's own close (C2e; D284 - BUILD_VIII section 6 again, straight on from S112 on the owner's mandate, four lanes on a machine in use: NGC 4414 lit to its rim by added disc light, its star clouds soft clumps, a bright nucleus in a smooth glow, faint scattered sharp stars, the disc inside its frame; the Milky Way a darker ground with pale bands, the first winding from the bar's ends, spurs and swells, lanes held along every arm, the pink at the goal's measured hue in soft glows, forty sharp bright stars; the old spark mode retired; a regression in the composer's cleanup found by the probes and mended before the merge; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build; a second reader). The annotated tag peels to the merge of `session-113` into `main`. |
| 114 | `s114` | `c7c8fcc30410` | **applied** 2026-12-09 at S114's own close (C2e; D285 - BUILD_VIII section 6 again: one lane on 2026-12-01, three relaunched on 2026-12-08 on the owner's word after the session sat a week dead on a usage limit; NGC 4414's dust drawn as broad dark-brown bands that carry the picture, the Milky Way's ground lavender with its outer arms winding round the disc and a shorter bar, its lanes following their arm's drawn light, the inner pink in bunches, the edge-on bulge a spheroid on both templates, the exposure taken out before the grade's stretch; the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build with all four probes on both builds; a second reader). The annotated tag peels to the merge of `session-114` into `main`. |
| 115 | `s115` | `a816f47dc181` | **applied** 2026-12-11 at S115's own close (C2e; D286 - on the owner's word of 2026-12-10, "open S115 and continue until i say to stop": three builders from lists written from form; the Milky Way's arms drawn as narrow clumped ribbons on a lit lavender disc, a broken brown lane along every ribbon with small pink nodes on it, its outer arms and bar kept by the lead's picks on an early second reader's findings; NGC 4414's ground golden, its rim soft with crisp blue-white clumps, its points fewer, its fine dust net built and left off (the fourth failed attempt); the physical look byte for byte, no byte under `model/galaxy`; an independent review against `main`'s own build with all four probes on both builds, no blocker; a second reader; a pause for the 5-hour usage window on the owner's word). The annotated tag peels to the merge of `session-115` into `main`. |
| 116 | `s116` | `337ba3bfec3b` | **applied** 2026-12-11 at S116's own close (C2e; D287 - on the owner's standing word to continue: four lanes and a second pass on the Milky Way; its bar a rounded ellipse with the first arm wound close round it, its ribbons a blue-teal cloudy body frayed at the edges, its lanes finer, its bar-end pink loose clusters; NGC 4414's light between its bands as rounded heaps from 3 to 7 kpc - the first fine texture there that did not fail; exposure no longer washes either template out, the slider weaker for it; the edge-on gold clump gone; the physical look byte for byte, no byte under `model/galaxy`; two independent readings before the picks and the writer's after; an independent review against `main`'s own build with all four probes on both builds, no blocker). The annotated tag peels to the merge of `session-116` into `main`. |
| 117 | `s117` | `93487567a26a` | **applied** 2026-12-11 at S117's own close (C2e; D288 - on the owner's standing word to continue: four Opus lanes; the Milky Way's arms as four evenly spaced spirals filling the disc with no ring on a reroll, its bar out of the bloom's pale lens, its dust as flecks in cloudy ribbons, its pink as ragged blots; NGC 4414's dust warm brown, its points kept off the dust; the exposure slider stronger again on the Milky Way; a held frame over the blank at a look switch; the physical look byte for byte, no byte under `model/galaxy`; two independent readings before the last picks and the writer's after; an independent review against `main`'s own build with all four probes and a new blank-frame probe on both builds, no blocker). The annotated tag peels to the merge of `session-117` into `main`. |
| 118 | `s118` | `bc2a5c635ee6` | **applied** 2026-12-12 at S118's own close (C2e; D289 - on the owner's standing word to continue: four Opus lanes merged, then a first independent reading that called four of six stands further from the goals; two rounds of the lead's picks, each read again by a fresh reader, took most of the new drawing's strength back; what is left: the Milky Way's arms reaching further with natural ends and a clean rim, dust on every arc, a brighter bar core, a few hundred bright stars, an edge-on disc inside its frame; NGC 4414's fine inner whorl; the lanes' worker job at half its cost; the physical look byte for byte, no byte under `model/galaxy`; four readings in all and an independent review against `main`'s own build, no blocker, its held-frame clock merged). The annotated tag peels to the merge of `session-118` into `main`. |
| 119 | `s119` | `f50d61fa885f` | **applied** 2026-12-12 at S119's own close (C2e; D290 - on the owner's standing word to continue: three Opus lanes, each briefed from a 4x crop of the goal with an end to stop at, the first independent reading before any pick; the Milky Way's stars as one population of soft white points and its pink as ragged scraps on every arc; NGC 4414's solid dark bands broken into clotted brown puffs; a see-through dust built and left off; two lanes handed back "not reached"; after one round of picks and a step back no view further than S118's close and two nearer; the physical look byte for byte, no byte under `model/galaxy`; three readings and an independent review against `main`'s own build, no blocker; the shaders' cold link time named, ruling 186). The annotated tag peels to the merge of `session-119` into `main`. |
| 120 | `s120` | `b0482e802c4a` | **applied** 2026-12-13 at S120's own close (C2e; D291 - on the owner's standing word to continue, and its "pause after this step" at the close: three Opus lanes on S119's method, one interruption by an app restart; a bright end to the Milky Way's stars (a few dozen crisp points drawn after the bloom, the size a reader chose); the shaders linked ahead and side by side and an inert feature's hooks left out - the Milky Way's first complete frame in under a minute from a fresh browser instead of four to five, no frozen page; the dust's blue-grey explained (the grade) and a brown filter built and left off; the physical look byte for byte, no byte under `model/galaxy`; three readings and the writer's, an independent review against `main`'s own build, no blocker, its half-drawn frame on a look switch mended). The annotated tag peels to the merge of `session-120` into `main`. |

> **There is no `s21`.** S21 ran twice on two branches that are never merged, into each
> other or into `main` (D99, GALAXY_PLAN.md §5d), so no commit on `main` is S21's merge and
> a tag would have to point at something that is not one. S22 ported both lists instead, and
> the commit that carries them is S22's merge, which `s22` tags. The two branches are the
> record — `session-21-a` and `claude/keen-lamport-lldlvp` — and MANUAL_TODO §2 says to keep
> them. The row above exists so that the gap is stated rather than discovered: a session
> missing from the batch is exactly what this table is for.

### S22 tried, and the batch was owed until 2026-09-27 (kept as the record; D161, D192)

**The close-out session attempted the batch and could not run it, which is the
outcome rule C2e predicted and the reason this file exists.** From S22's web
container, on 2026-09-12, with a credential that pushes branches to `main` in the
same session and in the same command sequence:

```
$ git push origin refs/tags/s02          # a queued tag, at its literal SHA
error: RPC failed; HTTP 403 curl 22 The requested URL returned error: 403
send-pack: unexpected disconnect while reading sideband packet
fatal: the remote end hung up unexpectedly
                                          # git exit status 1
$ git push origin claude/…                # the same remote, the same credential
Everything up-to-date                     # git exit status 0
```

That is D40's finding reproduced eight sessions later and unchanged: the egress
proxy allows branch refs and refuses tag refs, so it is a policy on the path and
no credential handed to a session changes it. The local tag was deleted again and
**nothing was pushed**. `git ls-remote --tags origin` still returns exactly what
it returned at S0: `s00` (applied) and the stale `s01` (an orphan).

**So the project is not finished, and the one thing between it and finished is
this batch.** GALAXY_PLAN.md §5d's "done means" lists it, and S22's board row says
so rather than claiming the close. Everything else on that list is met.
**§5d also plans S22 on the web while requiring the batch to be run from a
desktop** — the two cannot both hold, and the plan carried that contradiction
from the day it was written (D116).

### The batch as it was run (history; nothing here is still to run)

**Ran on 2026-09-27 through `s39`** (the listing under D161); the block is kept
whole as the record of what was run, with `s06`'s SHA as the tag actually points
(`a7148384433b…`; the literal here read `a71483844338`, one digit too many — D192).
**The last three commands, `s40`, `s41` and `s42`, ran on 2026-09-30** from this
desktop on the owner's word (D193), `s42`'s grep resolving to
`396bd66ea36849cb5d6034ff80a9893e588e2194`; `git ls-remote --tags origin` then listed
42 tags, appended under D161. From S43 on, each session's close makes its own tag
(§1's procedure above) and no command is queued here.

```sh
git fetch origin --prune
git checkout main && git reset --hard origin/main   # main was rebuilt once; see D41

# One-off: drop the stale s01 that points at the pre-rebuild merge commit.
git push origin :refs/tags/s01 ; git tag -d s01

# S1 — halo & disc.
git tag -a s01 4ebbe8f8dfebf142b166a207ec1bb57ca0918eb9 -m "S1: halo & disc"

# S2 — star formation history & chemistry.
git tag -a s02 fa7e74fb3cc24e5a25f20e3f6800c5939c6ae821 -m "S2: SFH & chemistry"

# S3 — assembly & mergers.
git tag -a s03 8a6032ca31befc5b6d4d643347d52e7c5dbf17fa -m "S3: assembly & mergers"

# S4 — pattern.
git tag -a s04 c4f2173904641d423f0648d6059a51682ad0aecc -m "S4: pattern"

# S5 — systems.
git tag -a s05 4cc994062473 -m "S5: systems"

# S6 — the API. (The literal was a71483844338 until S42 — an extra 8, no such object; corrected to the S6 merge, D192.)
git tag -a s06 a7148384433bb3218027ea9966afdc19b41d12c3 -m "S6: API"

# S7 — the viewer.
git tag -a s07 9b5c612ef027 -m "S7: viewer"

# S8 — planets.
git tag -a s08 589cb0f52805513eb96092b1ff8777d6b035ed8f -m "S8: planets"

# S9 — the advanced model.
git tag -a s09 635c3c8ff43d670b090d68577b2c8db578e5a1eb -m "S9: advanced model"

# S10 — the audit, run twice.
git tag -a s10 ff129283543c00ffaf0a074602a098aa25288653 -m "S10: audit"

# S11 — the three S10 audits integrated.
git tag -a s11 b1a62302bb47476b902f92cea878ec84f87febdc -m "S11: audits integrated"

# S12 — the maintainer's one-line fixes.
git tag -a s12 701ab3ac12b26068e77cf8a96cd623e0a2af3479 -m "S12: one-line fixes"

# S13 — the physics decisions.
git tag -a s13 6a2f3f7e669bd3e2694f02002d25279342b01aff -m "S13: physics decisions"

# S14 — the halo's contraction. The second merge (D115); the grep would match both, so the SHA is literal.
git tag -a s14 e645d430db9074cfa976e8e4de5b2e02bb723924 -m "S14: halo contraction"

# S15 — the assembly epoch derived.
git tag -a s15 71a25128d33c -m "S15: the epoch derived"

# S16 — the extended component derived.
git tag -a s16 b0589232c886 -m "S16: the high-j tail"

# S17 — the spheroid derived and M_•.
git tag -a s17 4338a60fdcd257d8297c4b1abd73d4bc6e932691 -m "S17: the spheroid and the hole"

# S18 — the radial kick and the derived threshold.
git tag -a s18 4c73bca169b5af2d2d6729d16a965f701ce2a7b7 -m "S18: the kick, the threshold and the solver"

# S19 — the catalogue migrates.
git tag -a s19 2a8a9b4fc32d0040c79e60ac798fe6abe95bd818 -m "S19: the catalogue migrates"

# S20 — the valley probed six ways and recorded; the kick re-derived.
git tag -a s20 7e96422190ab26cdb35ad895a7c7304c087900eb -m "S20: the valley's record and the derived kick"

# S21 — no tag. Two sealed branches, neither merged (D99); see the note above the batch.

# S22 — the close-out: both audit lists ported, every debt ruled. Literal SHA filled in on 2026-09-26.
git tag -a s22 b3939fe64ac8f16867dabb54d91502099e1f1678 -m "S22: the close-out"

# S23 — the viewer rebuilt, M1's contrast, the restructure. Not a merge: the last commit of the stretch (D171).
git tag -a s23 fb4a2da1f1d10aa5fdb890581dc3cfd3d342cff9 -m "S23: the viewer rebuilt, the pattern's contrast"

# S24 — the render plan's model side and one model (D163–D170). Not a merge: the last commit of the stretch (D171).
git tag -a s24 4a20490c5043adcfd84e481ea9679066c8b7e031 -m "S24: the render plan's model side, one model"

# S25 — A1 rewritten, the pattern ahead of star formation (BUILD_II Phases 0 and 1).
git tag -a s25 a4c95cec0be903ab7dd330dad17aa5c9c7be7199 -m "S25: A1 rewritten, the pattern ahead of star formation"

# S26 — the amplitudes derived and seeded, the arm number from the swing window (Phase 1b).
git tag -a s26 05655dba69488f36ecb927fc20c0319fe85de0ed -m "S26: the amplitudes derived and seeded, the arm number from the disc"

# S27 — the azimuthal model: sfh_azimuthal, the star-formation modulation (Phase 2).
git tag -a s27 c72dffd59d366d7b56f372b33a0598bcdd992415 -m "S27: the azimuthal model, star formation that follows the arms"

# S28 — the photometric rows, the ionizing budget, the wind, the Tully-Fisher sweep (Phase 3).
git tag -a s28 e30d33a9d060966e8b7c87b87bae5c6a58b7af19 -m "S28: the magnitudes, the ionizing budget and the Tully-Fisher sweep"

# S29 — remnants and planetary nebulae (Phase 4).
git tag -a s29 70ed6bd1da8d28109f0bd5df268f8acbc2f353b6 -m "S29: remnants and planetary nebulae"

# S30 — the supernova rates and the habitable zone (Phase 6).
git tag -a s30 34a76f6fa5607674473d932e0e4e9610b38da692 -m "S30: the supernova rates and the habitable zone"

# S31 — dust that radiates: the grain model, the heating balance, G0 and the PAHs (Phase 7).
git tag -a s31 57c3d38d7810179768acd40621b9b220403cd53a -m "S31: dust that radiates"

# S32 — the molecular-cloud census and the cell hierarchy (Phase 8).
git tag -a s32 89fa20c39e948fbf83adbdbe7d5b79c1eaadc5c3 -m "S32: the cloud census and the cell hierarchy"

# S33 — young star clusters as objects, the efficiency derived, the Q closure (Phase 11).
git tag -a s33 9f43a305a2be79b9e3aeb0ad4ad67987fd9a5c5d -m "S33: clusters as objects"

# S34 — globular clusters as the bound clusters' survivors, the stellar halo, rows 32-33 as misses (Phase 5).
git tag -a s34 7b61e2edce88d22c9a6c96bbcb5a8cfeac29b8a9 -m "S34: globular clusters and the stellar halo"

# S35 — the HII regions' shape parameters and volume emissivity, Case B, the diffuse layer, rows 34-36 (Phase 9).
git tag -a s35 5d4cb7885dd0c7a8aaf3ea012c5b8945a082d2fb -m "S35: nebular emission"

# S36 — Weaver bubbles per cluster and star, the supernova-remnant census, the hot phase (Phase 10).
git tag -a s36 f6ec37e5435f6f3ecda2796df848855909cae82d -m "S36: mechanical feedback"

# S37 — Audit III: the second build re-read, re-derived, its greens conditioned, two windows read blind.
git tag -a s37 12c5f80497ccdc441e7df0c9612c4bf5911b0c4f -m "S37: Audit III"

# S38 — Audit III's fixes; V1: /api/render, the eight-band SED, the filter sets, the gate to 1e-4 mag.
git tag -a s38 80fbf33f93940532a26f29193345f122f3bdaa27 -m "S38: V1, the filter integral"

# S39 — V2: the dust in three components, the line in two layers, the frame's balance and profile.
git tag -a s39 8d8c89475086421c77c13dace70cd9149c2f7564 -m "S39: V2, volumetric emission and emitting dust"

# S40 — V3: the region regime from the cloud vector, the censuses named by (cell, index), catalogue against field.
git tag -a s40 73b95410fa1caad603f405de1924641cf4a584fd -m "S40: V3, region synthesis from the cloud vector"

# S41 — V4: clusters drawn as objects, every object column drawn or ruled not drawn in its declaration. SHA filled in by S42.
git tag -a s41 75abd5e4029ea27b854c6d91b5201f5b62d88535 -m "S41: V4, clusters as objects and the object columns ruled"

# S42 — the owner's four answers: the FSPS grid, the blind windows, WFC3 from SVO, the batch; the POST path; P6. SHA filled in by the next session.
git tag -a s42 "$(git rev-list -1 --grep='^Merge S42 into main' main)" -m "S42: the forbidden lines, the blind windows, a named instrument, the points through the filters"

git push origin --tags
git ls-remote --tags origin        # confirm; a push that says "Everything up-to-date" did nothing
```

**Then finish the record**, which is the only thing left after a batch runs:
paste that `git ls-remote --tags origin` listing into `DECISIONS.md` under D161,
and mark the rows above **applied** (done for `s00`–`s39` at S42's close, when
S22's board row ticked ◐ → ☑, and for `s40`–`s42` at S43's opening, D193). A tag
push that 403s prints an error and exits 1; a tag push that succeeded and a tag
push that did nothing both print little, so the listing is the check and not the
command's own output — which is why the per-session procedure in §1 ends with it.

`git rev-list -1 --grep=…` is exact because every session merge uses the subject
`Merge S<N> into main: …` and no other commit does — checked after the rebuild:
one match on `main`. Once a row carries a literal
SHA, prefer it — a grep can in principle match twice, a SHA cannot.

## 2. Anything else owed

**Keep the three S10 audit branches.** `session-10-beta`, `session-10-gamma` and
`session-10-gamme-run-2` are unmerged by design (DECISIONS.md D99) and are the sealed
lists the four-way comparison D102 rests on; do not delete them from the remote, and
do not merge them — their findings are on `main` as debts #34–#45 and tests.

**Keep both S21 audit branches, and never merge them into each other.** Aim (a) is
`session-21-a`; aim (b) is `claude/keen-lamport-lldlvp` — the web container names its
own branch, and that branch *is* `session-21-b` for every purpose GALAXY_PLAN.md §5d
gives it. S22 ported both lists onto `main` (D99) without merging either, so neither
branch is reachable from `main` and neither carries a tag: `s21` points at S22's merge
of the ported lists, which is the first commit on `main` that holds both.

Nothing else at present. Calibration debt is **not** tracked here — it lives in
the register at `GALAXY_INPUTS.md` §11, which `tools/progress.py` counts onto the
board. This file is only for actions that need a human at a keyboard.
