# Lessons

Tags: `all` `infra` `field` `catalogue` `api` `viewer` `advanced` `audit` `close`
— a session reads only the bullets carrying its tags (rule C5). `field` is a
grid-physics stage (S1–S4), `catalogue` an object stage (S5, S8), `advanced`
the S9 model, `audit` S10, `close` the session protocol, `infra` this
repository's tooling, `all` everyone. One bullet per lesson; tags first.

## From S0

- [all] Read and write text with `encoding="utf-8"` and reconfigure stdout
  before printing non-ASCII. Windows defaults to cp1252 and the first spec
  report crashed on a subscript character `[verified: DECISIONS.md D22]`.
- [all] Never derive randomness from Python's `hash()`; it is salted per
  process for strings. Use `galaxy.core.seeds` (BLAKE2b path hashing,
  `SeedSequence` spawn keys) `[verified: DECISIONS.md D18]`.
- [all] Any test that touches a model takes the `model` fixture and runs once
  per registered model. A test written against `simple` alone is how the
  two-model boundary rots `[verified: tests/conftest.py]`.
- [all] Tag every factual claim in every document; `tests/test_docs.py`
  rejects a verified tag that has no colon and citation after it.
- [field][catalogue][advanced] A stage may read only what it declares.
  `UndeclaredAccess` means "declare it in the Stage", never "reach around the
  context". Optional fields go in `requires_optional` and are read with
  `ctx.fields.get()` / `.has()`; subscripting them raises even when present.
- [field][catalogue][advanced] Return exactly the declared field names with the
  declared shape; axes are `(R, t, z, phi)` in that order. The runner rejects a
  transposed array, an extra key and a missing key.
- [field][catalogue][advanced] Constants are `UPPER_SNAKE`, declared per model
  with a unit and an `about`, and read via `reads_constants`. A constant no
  stage reads fails preflight; a constant one model lacks fails preflight.
- [field][catalogue][advanced] A spec row names the exact scalar field it
  reads (`galaxy/specs/spec.py` QUANTITIES). Publish under that name with that
  unit, as kind `scalar`, or the row stays not-yet-computable; a unit mismatch
  is a `fail`, not a warning.
- [field] `CANARY` now lives in the halo stage; the stub is gone. It is S9's to
  delete, when the advanced model gets a stage map of its own. Until then
  `tests/test_models.py` is the only thing keeping the two-model boundary
  exercised, so a change that makes the two models identical must fail it
  rather than quietly pass.
- [audit][all] Ratchet tests encode debt as a one-way bound (unset defaults ≤ 4,
  controls without range ≤ 7 at S0). When you discharge a debt, lower the bound
  in the same commit; a bound that stays loose is a board that lies quietly.
- [infra] GALAXY_PLAN.md §5a points at GALAXY_INPUTS.md §11 for the input
  table; the table is §3. §11 holds the rulings and the debt register, and
  `tools/progress.py` counts debts from that register.
- [infra] On Windows a Bash command longer than about 8 KB fails with a
  misleading quoting error (command-line length limit). Write long files with a
  file tool, not a heredoc.
- [close] Close in order: tick the board, run `uv run python tools/progress.py`,
  then the suite. `tests/test_progress.py` fails while the board is stale, so a
  suite run before the regeneration is wasted.
- [close] The hook is installed per clone by `uv run python tools/bootstrap.py`.
  A clone without it has no token guard; `tests/test_hook.py` fails to remind
  you rather than letting a commit through.
- [close] Editing `.github/workflows/ci.yml` needs a token with workflow
  permission; a Contents-only fine-grained token's push is rejected for that
  file `[recall: GitHub fine-grained token permissions]`. Do not touch CI in a
  session whose token lacks it.
- [close] Verify with `uv run python tools/verify_clone.py --ref main` (rule
  C2). It refuses to start while the working tree has uncommitted or untracked
  files, which is the defect it exists to catch.

## From S1

- [field][advanced] A relation and the constant fitted to it must use the *same*
  definitions. λ_d = 0.0144 was inferred against a top-hat virial radius and
  used with an r₂₀₀ 20% smaller; the symptom was a scale length 17% low, well
  inside the acceptance window and therefore invisible to the gate `[verified:
  DECISIONS.md D30]`. Before trusting any inherited constant, ask what radius,
  mass and overdensity it was measured against.
- [field][advanced] Ask what overdensity a quoted (M, R) pair implies rather
  than trusting its label. "Virial" names at least two conventions that differ
  by 25% in radius; the arithmetic settles it in one line `[verified:
  tests/test_disc.py::test_the_255_kpc_is_a_top_hat_radius_not_R200]`.
- [field] Publish a quantity an acceptance row reads as an analytic scalar, not
  interpolated off the grid. Otherwise the S10 convergence sweep moves an
  acceptance number, and N_R stops being a quality knob `[verified:
  DECISIONS.md D37]`.
- [field] Fit a parameter only against a mechanism the model actually has.
  `baryon_retention` could have been fitted to make two more rows pass; the
  budget it names includes gas the model does not have yet, so the fit would
  have been undone at S2 (rule B10) `[verified: DECISIONS.md D32]`.
- [field][all] A failing acceptance row is recorded in `spec.MISSES` with its
  debt, a reason and a prediction that could kill the reason. It still reports
  `fail`; only the process exit status distinguishes explained from
  unexplained, and a recorded miss that starts *passing* is itself an error
  `[verified: DECISIONS.md D33]`. Never widen a target to get green.
- [field] Two stages may not both know one fact. The halo publishes its own
  v_c(R₀) as a scalar so the disc can add to it without a second copy of the
  NFW formula (rule A9) `[verified: DECISIONS.md D36, D37]`.
- [field] Check a definition by inverting it, never by re-running the formula
  the stage used. R₂₀₀ is tested by confirming the sphere encloses 200 ρ_crit
  (rule B3) `[verified: tests/test_halo.py::test_R200_encloses_200_rho_crit_by_construction]`.
- [all] Transcribed numerical coefficients need golden values. A mistyped digit
  in a Bessel approximation shifts v_c by a fraction of a percent, which is the
  size of an acceptance error bar and looks like physics `[verified:
  DECISIONS.md D28]`.
- [close] Do not try to tag *from the web environment*. Its proxy refuses tag refs with
  HTTP 403 — the GitHub API says the *path* is not permitted, so it is a policy
  and not a token permission, and no credential fixes it. Queue the command in
  `MANUAL_TODO.md` instead (rule C2e as it read until D193) `[verified: DECISIONS.md D40]`.
  A desktop checkout pushes tags, and since D193 a session tags its own merge at close.
- [close] When a ritual step cannot succeed in this environment, change the
  ritual rather than repeating the failure or quietly skipping it. A close that
  ends in a guaranteed error trains everyone to ignore the error.
- [close] `git tag -d` is local only; a remote tag needs
  `git push origin :refs/tags/<name>`. Confirm with `git ls-remote` rather than
  on report — S2 wrote "deleted" into a tracked file on the strength of a
  message and the tag was still there.
- [close] Before rewriting history, check `git ls-remote` for **tags**, not just
  the branch head. A rewrite invalidates every ref pointing into the rewritten
  range, including refs someone else pushed while the session was working;
  S1 orphaned a hand-pushed `s01` exactly this way `[verified: DECISIONS.md
  D41]`.
- [infra] `tools/progress.py` counts debts straight out of GALAXY_INPUTS.md
  §11's register, so adding a numbered item is all it takes to move the board's
  debt line; do not edit the line.

## From S2

- [field][advanced] Sweep the grid before believing a scalar. S2's star formation
  rate wandered between 1.47 and 1.79 with **no trend** in either N_R or N_t
  while every other scalar converged to 0.1%; no trend is the signature of an
  artefact rather than a truncation error, and the row it fed was "passing" by
  grid alignment `[verified: DECISIONS.md D46]`.
- [field][advanced] A hard threshold inside an integral is a defect when the
  system self-regulates *to* the threshold, because then the answer depends on
  which side of it each cell lands. Smooth it; nature's thresholds are not steps
  either.
- [field] Establish what a constant does **not** affect, not only what it does.
  The gradient turned out exactly insensitive to the yield, which killed the
  obvious explanation for it being too flat and made calibrating the yield cost
  nothing `[verified: DECISIONS.md D47]`.
- [field] Check a quoted relation against the numbers quoted beside it.
  GALAXY_INPUTS.md §3 gives τ₀ "at R₀" in one row and τ₀(R/R_d)ⁿ in the next;
  they differ by a factor of three, and the source's own τ_D(R) settles it
  `[verified: DECISIONS.md D43]`.
- [field] Freeman's formula is exact for an exponential and for nothing else. A
  gas disc shaped by a star formation threshold is flat then falling, and its
  fitted "scale length" depends only on the fitting range. Decompose onto an
  exponential basis and superpose — Poisson is linear `[verified: DECISIONS.md D44]`.
- [field] When two independent routes to one quantity disagree, that is a result,
  not a tolerance to be split. λ_d and the star formation history give disc scale
  lengths 44% apart and two acceptance rows fail on it; averaging them would have
  hidden the finding and fixed nothing `[verified: DECISIONS.md D48, debt #13]`.
- [field][all] A prediction recorded by an earlier session is there to be run, not
  honoured. S1's row 3 prediction was directionally right and numerically wrong;
  the entry gets updated with what actually happened (rule B5).
- [all] A quantity an acceptance row reads must not be interpolated off the grid
  *or* be a discontinuous functional of it. Both make N_R a physics parameter.

## From S3

- [field][advanced] A passing check can be two errors cancelling. Row 9 passes
  because the thick disc is both too massive and too compact; fixing either one
  alone breaks it. Before believing a green row, move the thing it depends on
  and see whether it moves for the right reason `[verified: DECISIONS.md D51]`.
- [field][advanced] When one knob has to satisfy several criteria, sweep it and
  see whether *any* value satisfies them. `GAS_DISC_SCALE_RATIO` cannot: the
  structure rows want ≤ 1.25 and the gas rows ≥ 1.35. That turns "the model is
  miscalibrated" into "the model is missing a component" (debt #18).
- [field] Set a constant from the end of the relation it is defined at.
  `SECULAR_HEATING` is the dispersion at 10 Gyr and had been given the 5 Gyr
  value, which halved the thin disc's thickness `[verified: DECISIONS.md D54]`.
- [field][advanced] A control run is worthless if the thing it varies is what
  defines the measurement. The merger-free galaxy has no thick disc because the
  split is *defined* as "born before the last major merger" — a circularity, not
  a result (debt #20) `[verified: DECISIONS.md D53]`.
- [field][advanced] Before reporting a null result, check the instrument can see
  the signal. The simple model has one abundance, so it has no α–Fe plane and
  cannot find bimodality in it whatever the mergers do (rule B3).
- [field] Deliver an accretion episode over its own decay, not as a burst. A
  merger delivering its gas over a crossing time made the SFR a function of the
  timestep — the same defect class as the hard star formation threshold (D46).
- [all] Check a formula's constant factor against a worked case. The brief wrote
  h_z = σ_z²/πGΣ, missing the isothermal sheet's 2, which would have made every
  scale height twice too large and still looked plausible.

## From S4

- [field][catalogue][advanced] Provenance is derived **per stage**: a stage that
  reads a seed publishes seeded fields, all of them. If one field of a stage is
  genuinely reproducible and another is drawn, split the stage rather than
  mislabel either (rule A10) `[verified: DECISIONS.md D55]`.
- [field][advanced] Measure what a relation actually contributes before trusting
  it. The pitch–shear trend holds 0.3% of the pitch variance because the model's
  rotation curves are near-flat whatever the inputs, so a wrong slope would look
  exactly like the right one (rule B11) `[verified: DECISIONS.md D57]`.
- [field] A statistical acceptance row needs something to build the ensemble, not
  just a rule for judging one. Rows 16 and 17 reported not-yet-computable for four
  sessions because the criterion existed and the 20 draws did not (D58).
- [field][advanced] Derive what you can and draw only the residual. The pattern
  speed is v_c(R_CR)/R_CR exactly — a definition — so its scatter is all inherited
  from the one quantity that is genuinely drawn, and there is one place to look
  when it moves.
- [all] When two project documents disagree, prefer the one the machinery depends
  on. §5 puts the pitch draw on `world_seed`; the registry and the plan put it on
  `pattern_seed`, and only the latter keeps rerolling the arms from invalidating
  checkpoint 1 (D56).

## From S5

- [catalogue] Give each *property* its own seeded stream, not each object. Then a
  small sample is a strict prefix of a large one and a region is identical alone
  or inside a sweep — both for free, from identity rather than from care
  `[verified: DECISIONS.md D60]`.
- [catalogue] Anything a per-cell draw is keyed on must come from the *field*,
  not from the stars the cell realised. Keying the age CDF on the realised mean
  radius made a cell's ages depend on how many stars were asked for, and it was
  invisible until the prefix property was asserted.
- [catalogue] Invert the CDF, never reject-sample: the density is already
  published, so the draw is exact and its cost does not depend on how peaked the
  galaxy is (rule B8). The mean of a known distribution is computed, not sampled.
- [catalogue][api] Check a sample against the *field* it was drawn from, never
  against its own histogram (rule B3) — a sample tracing the wrong density is
  still internally consistent.
- [infra] A suite that builds an ensemble per test runs for minutes. Build it once
  per session; twenty pipeline runs is the cost of one statistical row.
- [catalogue][advanced] Cost that is paid per cell is paid whether or not anyone
  asks for that cell. numpy's `Generator` construction is ~22 µs and dominated the
  whole model run before the cell grid was sized against it (D61).

## From S6

- [api][viewer][all] Publish what a response *did*, not how long it took. Every
  response carries the stages it ran, and the rule-D4 assertions read that: a
  timing says only which rows a cache serves, and an endpoint that ran the whole
  pipeline sits in the same range as one that ran nothing `[verified:
  DECISIONS.md D67]`.
- [api][viewer] "This endpoint runs no stage" is checked by taking the runner out
  of its path and calling it again. Observing that it did not run one is a check
  on the run; observing that it *could not have* is a check on the route.
- [api][all] A partial run is only safe if it cannot be resumed from a different
  galaxy. Refuse a resume whose model, grid or inputs differ — mixing two input
  vectors publishes a self-consistent galaxy that no input vector generates, and
  nothing downstream can detect it (D63).
- [api][catalogue] A star belongs to the cell that drew it, not to the cell its
  radius falls in: inverting a ring's CDF can place it up to one R-spacing
  outside its own ring (D69). Anything that maps positions back to cells is
  fuzzy by that much, by construction.
- [api][viewer] JSON has no NaN. A non-finite scalar goes out as `null`, and a
  browser will refuse to parse the alternative (rule B9).
- [api][viewer] Pad a binary payload to eight bytes. `new Float64Array(buffer,
  offset, n)` throws on a misaligned offset, and an int64 column arrives as
  `BigInt` — convert once, where the conversion can be seen.
- [api][viewer] Write the one-`fetch` gate over the file *tree*, not over the
  file you just wrote. The viewer S7 adds is then covered without anyone
  remembering to extend it (rule B13).
- [api][infra] node is installed here and on the CI runner, so a JS decoder is
  run rather than mirrored in Python. A twin gets alignment, endianness and
  BigInt right by construction and tells you nothing (rule B3). Skip where the
  runtime is absent — a skip is visible, a silent pass is not.
- [infra][all] A tool that must be run every session needs a test that fails when
  it is not extended. `tests/test_api.py` asserts every route appears in
  `tools/timings.py`, so a new endpoint cannot go unmeasured.

## From S7

- [viewer][api][all] Put every rule-bearing decision in a pure module and leave
  the DOM a shell. Rule D1 is four claims about *state*, and state can be
  asserted; on a screen it would be checked by looking, which is the one access
  path immune to the defect (rule B3, D70).
- [viewer][all] `Number(null)` is 0 in JavaScript, and `null` is exactly how this
  API publishes a number the model does not have. A missing value would be drawn
  the colour of zero and read as a measurement — rule B9's failure arriving
  through a language feature. Coerce in one place, and make it return NaN (D72).
- [viewer][api] Rule D4 can be broken from the client side: asking for a scalar
  runs the stage that publishes it, and one of them materialises a 20 000-star
  catalogue. Decide what to request from the declarations — a scalar whose stage
  also publishes object columns is never worth a stage (D73).
- [viewer][api] Publish the colours behind a cmap name, do not let the client
  hold them. Then the A9 gate can be written as an absence — no colour literal
  and no cmap name in the client's JavaScript — and an absence cannot drift.
- [viewer] Say what the picture does not have, and derive the sentence. The disc
  is axisymmetric because no field has a phi axis, so the viewer asks that
  question rather than carrying a note somebody typed: when a stage publishes one,
  the sentence goes away by itself (D75).
- [viewer][all] Uniform beats memorable in a client API. A mixture of
  `f(model, options)` and `f(options)` produced `model=[object Object]` the first
  time the transport was called from outside the file that wrote it.
- [viewer][catalogue] Render it and look. Three defects — a checkpoint opening on
  a non-physics probe field, a constant drawn on the floor where it reads as zero,
  a legend overflowing its column — were invisible to every assertion worth
  writing and obvious in one screenshot (`tools/shot.py`, D77).
- [viewer][infra] Node's test runner needs the files named: `node --test <dir>`
  loads the directory as a module and fails. Glob them in the wrapper, and assert
  the glob is non-empty so an empty run cannot look like a passing one.

## From S8

- [catalogue][api][all] Identity is not a field. It has no unit, no meaningful
  zero and nothing to draw, and forcing it into a declaration means inventing all
  three. Let it travel in the *shape* of the answer — the runs a catalogue was
  built from — and the contract stays honest (D81).
- [catalogue][advanced] The isolation mass is an embryo's, not a planet's: ~0.02
  M⊕ at 1 AU. A model that assigns it directly builds systems of gravel. Partition
  the disc and let the stability criterion filter, which is what §12 sanctions it
  for (D83).
- [catalogue] A merge changes the thing it merged into. Filtering pairs of
  neighbouring *slots* left crowded pairs behind, because the survivor got heavier
  after the pair before it was checked; sweep and carry the survivor forward.
- [field][all] Do not write down the relation the literature quotes if the
  mechanism can produce it. Deriving occurrence made β a measurement, and the
  measurement showed that two numbers cited in the same paragraph of our own
  inputs document cannot both be true (debt #25, D79).
- [field][all] When two cited claims conflict, the model's job is to say which one
  its mechanism agrees with — not to average them (rule B12) and not to fit both.
  Fit one constant, publish the rest as predictions, and record the disagreement.
- [all] A quantity that scales the same way everywhere can be lifted out of a
  per-cell computation. Occurrence over an 800 000-cell history built an
  800 000 × 8 intermediate until the part that depends only on the star was
  separated — 1.5 s of a 2.5 s run, from arithmetic that was already correct.
- [close][infra] Never `git checkout <file>` to undo a temporary edit to a file
  that has uncommitted work in it: it reverts to HEAD, not to your edit's start,
  and takes the day's work with it. Copy the file aside, or commit first. This
  cost the viewer's system view once, in this session.
- [viewer] Three decades on a linear axis draws every inner planet on top of the
  star. A system view is logarithmic, and because that is a decision about how the
  picture is read, it belongs in a module where it can be asserted.

## From S9

- [advanced][field] Run the prediction the register made, then write down what
  happened either way. Debt #15's "outflows steepen the gradient" held for row
  22 and S2's "then migration is wrong too" fired for row 23 — one session,
  one mechanism, both a confirmation and a kill `[verified: DECISIONS.md D90]`.
- [advanced][field] Make the criterion a *result* and accept what it finds. The
  chemical thin/thick split found no thick disc at all, which is seven red
  rows and the honest answer; a fixed [α/Fe] threshold would have produced one
  and taught nothing `[verified: DECISIONS.md D88, D91]`.
- [advanced][field] Check a detector on a signal you know is there before
  believing its null. The bimodality reader counted a bump on a tail as a mode
  until it was tried on a distribution that *is* bimodal; then it needed a
  mode to hold real mass.
- [advanced][audit] A miss belongs to a model. The moment two models judge one
  table, "recorded" and "stale" can both be true of a row, and the register has
  to say whose explanation it is (rule A7) `[verified: DECISIONS.md D87]`.
- [advanced][audit] Publish the exponent and the control together. The binned
  kernel's 0.77 means nothing on its own; beside the naive form's 2.04 on the
  same histories it is a measurement of the algorithm `[verified: DECISIONS.md D92]`.
- [advanced][field] A model's own stage may require its own optional field;
  only a *shared* stage must handle absence. A rule written when both models
  published identical fields fired the first time they did not (D86).
- [infra] `node --test` prints the spec reporter under node 24 even when
  captured; name the reporter (`--test-reporter=tap`) or a TAP assertion fails
  on the machine and passes in CI.
- [close] Kahn's algorithm here runs in rounds, so remapping one slot can move
  stages that did not change: the advanced vertical stage lands three places
  later than the simple one's because it waits on the chemistry. Orders are per
  model; assert them per model.

## From S10 (run 1)

- [audit][all] Sweep each grid axis alone and judge the drift against the row's
  own error bar, never a fixed percentage: a scalar is converged when the grid
  cannot move it across the width it is judged by, and a zero-width target
  makes a row untestable rather than failed `[verified: DECISIONS.md D94]`.
- [audit][all] A profile whose warm column matches its cold one is a profile; one
  that does not is a reading of a cache. Publish both columns so the reader can
  tell `[verified: DECISIONS.md D95]`.
- [audit][field] A row that passes because a constant was chosen inside its cited
  range is not evidence for the mechanism. Ask of every green row which constant
  could have been set to make it green, and whether it was (row 15, debt #21).
- [audit][all] Re-examine the *consumers* of a changed field, not only the stage
  that changed it: the advanced model's iron-rich centre moved giant occurrence
  by 7× at 2 kpc without the planets stage changing a line (D96).
- [audit][close] Two independent runs of one session means the first closes
  partially and the second continues the branch (rule C2d) — the instruments are
  shared, the findings are sealed in a file the second run must not open.

## From S10 (run 2)

- [audit][all] Move every constant across its own cited range and read the rows
  before writing "holds": three of run 1's verdicts written from the about lines
  alone were wrong (`SECULAR_HEATING`, `SF_THRESHOLD`, `GAS_DISC_SCALE_RATIO`)
  `[verified: DECISIONS.md D97]`.
- [audit][all] Trace every published field to a reader. A field nobody reads is
  a constant nobody tests: `merger_delivery` and `MERGER_DURATION` were dead for
  seven sessions under an about line describing a mechanism that never ran
  `[verified: AUDIT_RUN2.md D-1]`.
- [audit][all] Re-read the miss register's prose against the current numbers at
  every audit. A reason written at S2 was false from S3 and still quoted at S9
  `[verified: AUDIT_RUN2.md D-2]`.
- [audit][field] An input default is a constant too: ask what it delivers in
  mass. A gas fraction of 0.2 on a 1:50 satellite was 5.9 × 10⁹ M☉
  `[verified: AUDIT_RUN2.md D-7]`.
- [audit][all] Check a profile's warm column against its cold one per stage, not
  per total: the first seeded stage carries the process's first Generator and
  reads 46× warm `[verified: AUDIT_RUN2.md P1]`.
- [audit][close] Two independent runs need the register and the lessons sealed
  as well as the list. Run 1's amendments to three debts and one lesson carried
  every overlapping finding across, so the overlap measured the leak, not the
  agreement `[verified: DECISIONS.md D97]`.

## From S11

- [audit][close] Integrate audits by porting findings and tests, never by merging
  their branches: four implementations of two instruments on three branches
  conflict on fifteen files, while every test that pins a model measurement runs
  unchanged on the base because no audit changed physics — 137 did
  `[verified: DECISIONS.md D99]`.
- [audit][all] Rule B10 reaches the instruments' constants too. The default grid
  (debt #36) and `ENSEMBLE_MIN` (debt #38) were each chosen once and never
  re-derived, and each does something other than its name says. Audit the measuring
  apparatus with the same rule as the thing measured (session-10-beta).
- [audit][all] Ask which direction a check's errors point: "the ensemble's interval
  intersects the target" makes a noisier model easier to pass (debt #38). A
  criterion that cannot be failed by getting worse is not a criterion.
- [audit][all] Ask what the acceptance table cannot see. Every row is a summary
  quantity or an integral, so nothing reads the inner disc and the model's worst
  number sits where no row looks (debt #34). Coverage is a property of the table.
- [audit][all] A target's accounting is part of the target: row 20's 8.0 × 10⁹ M☉
  is hydrogen and the model's gas is every retained baryon, so the miss is 47%, not
  28% (debt #41). Check what a quoted mass counts before checking the number.
- [audit][field] A constant shared by two models can calibrate different rows in
  each (`MERGER_HEATING`, debt #42), and a constant that is a no-op at its default
  can still carry a row (`GAS_DISC_SCALE_RATIO` at 1.0, debt #45).
- [audit][field] Run the register's prediction with every knob it names before
  writing that it failed: debt #27's fast inner disc does nothing with the default
  merger list and opens the valley with one event delivering a fifth of the budget.
- [audit][infra] A two-point difference is not a decomposition — differencing the
  whole-galaxy and nine-cell catalogues returned a negative cost per star. Fit a
  slope over a range wide enough to condition it (`performance.SAMPLES`, D101).
- [audit][infra] A per-stage cold profile bills the interpreter's one-offs to
  whichever stage trips them first (10 ms of bit-generator setup on `pattern`).
  Measure the one-off separately and publish it beside the table; paying it before
  the loop tidies the table and destroys the evidence (debt #37).
- [audit][advanced] A coarse grid can manufacture the signal you are hunting: at
  N_t = 8 the advanced model reports the [α/Fe] valley debt #27 exists to find.
  State the grid beside any qualitative verdict.
- [audit][close] An audit's aim decides what it finds more than a repeat does: six
  S10 runs with three aims gave three nearly disjoint lists that agree to the digit
  where they meet, and the model — Fable 5.1 against Opus 5 — did not visibly
  matter. Run a session twice with two stated aims, not the same brief blind
  `[verified: DECISIONS.md D102]`.
- [close][infra] A paired run needs a reserved range of debt and decision numbers
  before it starts: every S10 branch opened #29 and D94 with different contents,
  and the integration had to map numbers before it could compare findings.

## From S12

- [infra] A label on a measurement is a claim the instrument makes about itself.
  "Whole model, cold" was the seventeenth run of its process for three sessions;
  when a number cannot be measured cold where it is printed, measure it in a
  subprocess or say what it is (rule B2) `[verified: DECISIONS.md D104]`.
- [field] Declare where a value is evaluated, not only what it is. "Midplane escape
  velocity" read the first cell centre for three sessions and moved with a grid
  knob nobody connected to it; a field that names a location should publish that
  location's value, computed there (debt #35).
- [infra] When a check can only be made stronger from outside the process — a
  reproducibility comparison, a cold timing — put the subprocess in the instrument
  the sessions read, not only in the suite: `python -m galaxy.specs` is the report
  a session actually looks at (debt #40).

## From S13

- [field] An input default is a constant and can be an unphysical one: Sagittarius'
  gas share delivered more gas than its progenitor weighed for ten sessions, and
  fixing the mechanism that hid it (the step infall) was what made the default's
  error visible — do the mechanism and the default together (D106).
- [field] Probe before you predict. The bulge was about to be written into row 3's
  miss as the fix, in three places; a fifty-line probe showed it lowers the row by
  5–8 km/s, because a disc rotates faster than a sphere of the same mass (D110).
- [field] When a units error in a mechanism is fixed, refit the constant that was
  fitted against it and record old → new in its about line (rule B10): WIND_SPEED
  1010 → 987 once the concentration was converted (D107).
- [field] A row that misses after a fix can miss the *other way*; rewrite the miss,
  its debt and its prediction rather than keeping the old explanation with a new
  number — row 3's old cause now has the wrong sign (D107).
- [infra] Normalise a discrete kernel on the grid it runs on, not in the continuum:
  a left-rectangle rule over-accreted by dt/2τ and put the baryon budget 0.08% over
  a test that closes it to 1e-4 (D111).
- [infra] A tolerance on a seeded sample is a binomial width, not a round number: 5%
  on 200 giants was inside the 7% noise by luck and broke the moment the physics
  moved (D111).
- [close] Re-pin a measurement to the new number with the old one beside it, never
  to the target (rule B5); a suite of pinned measurements is what tells a physics
  change from a regression, and it costs a pass of re-pinning every time (D111).

## From S14

- [field] A recalled magnitude is not a measurement. "Several km/s" for the halo's
  contraction sat in the register for a session as row 3's lever and was an order of
  magnitude short; the mechanism belongs in a register, the number belongs in a
  probe, and the probe costs fifty lines (D113).
- [field][infra] Probe a third ruleset before trusting two. The default and a probed
  (A, w) reading the same number to the digit was the only sign that A had cancelled
  out of the solver; the Blumenthal number was right throughout and would never have
  shown it (D113).
- [field] Decide the ruleset before reading the row and write the decision into the
  constant's about line first (rule B5). When the row then misses by eight
  half-widths, the record shows the number did not choose the physics (D113).
- [advanced][close] A mechanism that deepens the potential moves the wind's
  calibration: `WIND_SPEED` has now been refitted three times, once per mechanism
  upstream of v_esc, and its about line carries all three numbers (rule B10, D113).
- [field] A component's premise is itself a prediction. "Gas the threshold protects"
  was inferred from one exponential swept wider (debt #45) and fails for a second one
  on the disc's timescale — row 2 rises with row 20. Probe the premise before the
  mechanism, and probe with the repo unchanged: one substituted function per half (D114).
- [close][infra] A shell chain that pipes the suite into `tail` tests `tail`'s exit
  status, not the suite's: S14's close merged and pushed main with RESUMING.md three
  lines over its cap and the docs test red. Capture the suite's status before the pipe
  and gate the merge on it; the cost of not doing so is a second merge on the record (D115).

## From S15

- [field] A mechanism added upstream re-opens every *validation* an input's default
  rests on, not only the fitted constants rule B10 names. The epoch's 2.5 was justified
  by c₂₀₀ = 14.4 "inside the measured 10–18"; the measurements are fits to the halo
  after it contracted, and once the model contracted its halo the same fit read 18.5.
  Publish the quantity the measurement measures and compare like with like (D117).
- [field] Probe the discriminant before trusting it. The local dark-matter density was
  expected to double under the contraction and to judge it independently of row 3; it
  rose 16% and reads inside the measured span at every epoch. Fifty lines, and the
  register would otherwise have carried a discriminant that discriminates nothing (D117).
- [field][infra] A recalled formula is a claim about a paper, and the paper can refuse it.
  The "mass- and epoch-dependent (A, w)" the register named as the next thing to try does
  not exist in Gnedin et al. 2011, which says the response cannot be reduced to a
  prescription. A read-only agent with the arXiv text costs two minutes; tag `[recall]`
  until it has run, and let it overturn the plan's wording when it does (D117).
- [field] A default derived from a population relation is not a sweep to the answer when
  the row still misses. B5 forbids choosing an input against a known answer; it does not
  forbid replacing an unmeasured midpoint with a measured median that leaves the row
  outside and names what closes it (D117).
- [close][infra] Decisions are numbered sequentially by a test, so a plan cannot reserve
  D-numbers for a future session while earlier sessions still append; reserve *counts* and
  fix the numbers when the session opens (GALAXY_PLAN.md §5d, amended at S15).
- [infra] A scratch script named like a standard-library module (`numbers.py`) shadows it
  and numpy fails to import with a circular-import error that names nothing useful. Name
  probes `s<NN>_<what>.py`.

## From S16

- [field] The register named a timescale; the physics was a radius. Three arrival laws
  for the extended component read identically on every row, because the inside-out law
  already accretes over 10–20 Gyr where the component lives; D114's form failed on row 2
  only because its inner part overlapped the disc's own gas. Before deriving a timescale,
  check whether the rows can see one (D119).
- [field] Derive the profile from the distribution that exists, not from the observable
  the row wants. The halo's angular-momentum distribution gives the extended gas a share
  and a radius with one cited constant; a component "sized to the observed HI disc"
  would pass row 20 by construction and is the wrong answer that passes (debt #47).
- [field][infra] A derived field that feeds a scalar must live on the stage's own mesh,
  not the grid: the tail computed on the grid moved v_halo(R₀) with N_R and the
  grid-independence test caught it in the first run. The mesh is what the halo owns (D119).
- [field] A stage object holds its own `compute`; patching the module's name does nothing.
  A probe that substitutes a stage's compute sets it on the Stage (`object.__setattr__`),
  and reads the substituted number back before trusting the row (the "late" rows of the
  first probe were the unsubstituted model, and only the mass budget said so).
- [field] Probe the constant the rows point at even when it is not the session's: the
  threshold closed row 20 and cost row 9, which put it in S18's judgement rather than in
  this session's build — the probe cost fifty lines and saved a mechanism built for the
  wrong session (D119).
- [close][infra] A full suite that takes longer than the tool's timeout is killed with a
  misleading exit status; run it in the background with the status appended to its log.

## From S17

- [field] A probe's number is only as good as the model it was run on. D110 measured the
  bulge at −5 to −8 km/s on the uncontracted S13 halo, drawing it from the stellar disc in
  proportion; four sessions later, derived and taken out of the accreting budget, it is
  worth −1.6. A probe result carries the halo it was read against, and BRIEF.md was right
  to say "re-probe first" — the re-probe is the session's first hour, not a formality (D121).
- [field] When one construction has two ends, build both from it rather than from two.
  S16's high-j tail and S17's spheroid are the same mapped distribution read outside and
  inside its two crossings; factoring the shared half out (`angular_momentum_excess`) was
  the difference between two components that must agree and two that happen to (rule A9).
- [field] Ask where a derived component's *mass* comes from before deciding where its code
  goes. The spheroid could not be a stage: row 3 is computed in `sfh`, the halo contracts
  around the total baryons, and the derivation needs the halo's own mesh. Three constraints
  that each look like a preference close on one answer, and the design trap BRIEF.md named
  was the whole of the difficulty (D121).
- [field][close] A recorded miss that starts passing must be removed, and the reason it
  passed is what matters. Row 2 landed because the spheroid took 13% of the budget out of
  the disc, not because debt #47's threshold was built — so the debt is unaltered and the
  row is no longer evidence for it. Write that where the next session will read it, in the
  debt and in the removed miss's place, or the register quietly gains a discharge it did
  not earn (D121).
- [field] Two rows that want the same fix in opposite directions are worth more than either
  alone. Row 12 wants 7 × 10⁹ more mass in the spheroid; row 14's dispersion is already
  0.16 km/s high and that mass would take it to 123. The session that builds bar buckling
  reads which, and neither row could have said so on its own (rule B4).
- [field] A number that is nearly right can be right for a reason that is not the model's.
  Row 14 reads 116 against 113 while row 12 is 45% low, because σ inside the half-mass
  radius is set by the whole enclosed mass and not by the spheroid: on self-gravity alone
  it would read 71. Check what a passing quantity is actually sensitive to before crediting
  it to the mechanism under test (rule B3's cousin).
- [close] A missing calibration is not a licence to invent one. Ruling 10 asked for the
  M_• residual's width to be interpolated towards the pseudobulge end; the sources decline
  to fit pseudobulges at all, so the width stays the classical one, the model is recorded
  as understating the spread, and it becomes a debt (#48) rather than a number (rule B9).
- [infra][close] A note that names a stage in a literal goes stale the session a stage
  moves. The profile's "billed to the first stage that draws (pattern)" was wrong the
  moment a seeded stage landed at checkpoint 1; it derives the name from the widest
  cold/warm ratio now (rule B13).

## From S18

- [field] Derive the mechanism the plan named, measure it, and let the number kill the
  prediction before deciding what to build next. The merger's radial kick is real physics
  with no new constant, and it is worth 0.3 kpc on a row that needs 0.8; the probe that
  showed that also showed where the row is decided (the first infall's arrival law), which
  the plan's mechanism would have hidden if it had been built and tuned (rules B1, B4; D124).
- [field] A kernel's boundary is a physics statement. A Gaussian in R reflected at R = 0
  piles mass into a central cusp (Σ at the first cell ×6 for a 0.5 kpc kernel), and the
  velocity solver then read a rise in v(R₀) that was the fit failing (residual 0.001 → 0.30),
  not the disc. Check the instrument's residual on the new profile before reading a row off
  it — the old profiles were smooth and the solver had never been asked a hard question.
- [field] A representation-based solver cannot be densified past its conditioning.
  Twelve exponentials fit the profile; sixteen return zero or thousands of km/s. When a fit
  is the instrument, the honest replacement is a method with no basis at all, validated on
  a case with an analytic answer that looks nothing like the basis (Kuzmin), and the
  correction it makes to every earlier reading measured and written down (−0.09 km/s here).
- [field] A pre-committed reading is worth more than a post-hoc one. Debt #47 wrote, a
  session early, "if row 9 cannot be restored with the threshold derived, the thick disc is
  what is wrong, not the threshold". That sentence is why the derived threshold went in
  with row 9 red, and why the row is a mechanism-shaped miss rather than a constant kept at
  the bottom of its range to hold a gate (rule B5).
- [field] A derived quantity can be right where it was calibrated and wrong where the
  calibration never reached. Kennicutt's threshold lands the gas at R₀ and diverges with κ
  at the centre, where the argument does not apply and the bar does the work; it put 1.1e9
  of hydrogen inside 4 kpc and row 20 at its target partly for that reason. Read a landed
  row's *distribution*, not its total, before crediting it (rule B3's cousin, D124).
- [field] When a regulator takes over, a calibration stops mattering and the record must say
  so in both directions. With the threshold derived the disc is threshold-regulated and
  `KS_NORM` no longer reaches row 2 at all (1.764 / 1.755 / 1.755 across ±1σ, from 1.97 /
  1.82 / 1.73); debt #44's claim flipped from "the row cannot see past the constant" to "the
  row cannot see the constant", and both are findings about what a green row 2 is worth.
- [field] Two rows one constant lands together is a probe, not a decision, when the plan
  gives that constant to another session. `MERGER_HEATING` = 60 reads row 7 at 751 and the
  advanced row 6 at 346, both inside, for the first time; it is written into #42 and BRIEF
  for S20, which owns both heating constants, and left where it is (rule B10 cuts both ways).
- [close] A miss that lands by less than the instrument's correction is a pass to record
  with its decomposition. Row 3 read 250.96, inside by 0.04: the solver −0.09, the kick −0.2,
  the threshold 0.00; none of them is the bar its entry predicted. The entry went (debt #29)
  and its replacement says which mechanism paid, so the bar's prediction stays testable.
- [infra] A stage that reads a field from an earlier checkpoint can change the execution
  order without changing the graph. Assembly now reads the disc's curve; Kahn's tie-break
  put the disc first and a test that pinned the order caught it, which is what the pin is
  for — re-pin with the reason, do not loosen it.

## From S19

- [catalogue][field] A kernel normalised over its destination is not a distribution over its
  source. `transport` sums to one along each *row*, so reading a column as "where did the
  stars here come from" is wrong by the mass each ring had to send: the backward weight is
  `born[i] · K[i, j]`, which both chemistries already computed and the catalogue had to be
  told. The symmetric reading is not a small error — it places stars where nothing was born,
  and reads an abundance off gas that made no stars (D126).
- [catalogue][field] When a quantity is transported, so is every marginal of it. The
  catalogue drew a star's abundance at the ring it sits in and its birth time from the birth
  rate *there* — the answer for a disc whose stars never moved. Fixing the radius alone
  moved the spread the wrong way (0.284 → 0.273 against a target of 0.360); fixing the time
  with it landed the gate. Ask which of a rule's marginals the mechanism touches before
  deciding you have implemented half of it and got half the effect.
- [field][catalogue] A criterion two stages apply is a field one stage publishes. `systems`
  rebuilt the thin/thick mask from the same ingredients `vertical` used, and in the advanced
  model the two disagreed — the stage's α-criterion selects nothing without a valley, the
  catalogue's fallback was the merger time. It never showed because the surface density it
  was drawn against was zero: **a duplicate can be wrong for sessions while a zero masks
  it** (rule A9, D126).
- [catalogue][infra] Arithmetic that depends on what was asked for cannot coexist with
  per-region determinism. Narrowing a matrix product to the rings a region touches changed
  the last bit of a star's age, because BLAS sums a one-column product in a different order
  than a thirty-two-column one. Make the work query-independent and make it cheap instead —
  here by reading the kernel column-wise rather than building it square (D126).
- [catalogue] A per-star cost hides inside a per-cell design until the profile is read. The
  first draw gave every star its own 400-cell cumulative sum; the catalogue still passed
  every correctness test and its cost structure had quietly inverted. The kernel is a
  bin-level object, so the draw is too — and the accuracy cost was nil (rule B6, D24).
- [all] State a numerical claim at the precision you checked it at. "The same numbers" became
  "the same to 6 × 10⁻¹³ relative, and here is why" once the bound was measured — a running
  total over 2n − 1 terms against a pairwise sum over n. The weaker claim is the one that
  says the two must not be mixed inside one answer, which is the part that matters.
- [field] A dispersion is a poor discriminator between hypotheses that shift a mixture's
  components. Debt #32 spent three sessions on whether migration widens the local [Fe/H]
  spread; the answer was "barely, and lately it narrows it" — while migration was moving the
  mean age at R₀ by 1.4 Gyr and bringing 84% of the Sun's neighbours from inside it. Pick
  the moment the mechanism moves, not the one the source sentence happened to name (D126).


## From S20

- [field] Decompose the distribution before choosing the lever. The valley's absence had been
  argued for four sessions in terms of infall timescales; one instrument — the [α/Fe] mass at R₀
  by birth epoch, radius and time — showed the early population is a *plain*, not a mode, because
  dN/dx = Ψ/|dx/dt| and the rate was already falling while x fell. Every timescale probe then
  read the same for a reason that was visible in the first table (D128).
- [field] Check what a detector's "yes" is made of before crediting it. Every `bimodal_wide` the
  model has ever reported was a spike of the stars formed before the first type Ia — +0.45
  exactly, five percent of the mass — with the split above the α-rich sequence itself. A verdict
  is a summary; read the histogram it summarises (rule B3's cousin; debt #27).
- [field] A mechanism that opens the row at the cost of the budget is a measurement, not a
  candidate. The mass-loaded wind and the bar-driven drain both open a valley and both gut rows 2,
  3 and 10; the number that matters is the one that says the retained budget would have to be an
  output. Write it into the debt it belongs to and stop (rule A1, A4; #26, #21).
- [field] Derive a calibration's arithmetic, not just its value. `MERGER_HEATING` was "scaled so
  the merger leaves the disc at 30 km/s" and the thick disc read 40, because the stage composes
  the kick with 27 km/s the model already gives those stars. Net of that the cited 35 gives 88.8,
  row 7 lands, and the constant now has a citation instead of a sentence (rule B10; #42).
- [field] A row landed on a constant leaves when the constant is derived. Row 3 was inside by 0.04
  on the kick at S18; the kick re-derived is worth +0.07 and the row is out by 0.03. Neither
  reading is a defect — the record says which mechanism paid each time, so the bar's prediction
  is still the one that is testable (rule B5; #11).
- [field][infra] Factor the substitution point when a probe is worth repeating. `sfh.first_infall`
  is one function so that a test can monkeypatch the law and re-run S20's three probes; the
  session's findings are pins rather than prose, which is what S21's aim (a) needs.
- [close] A pre-committed reading is the ruling when the prediction fails. Debt #49 wrote "if rows 5
  and 11 still trade, the star formation law at high redshift is what is wrong" before the probe
  ran; the probe ran, they traded, and that sentence is the decision — nothing was re-argued.

## From S21 (a)

- [audit][all] Check the units of a bracket before running the prediction inside it. Debt #50's
  interval put a *fraction* of the catalogue (0.221) beside a thick/thin *ratio* (0.051); as a ratio
  the fraction is 0.284, and the double transport's 0.266 was "above the bracket" as written and
  inside it as meant. Read what each end of an interval counts (`AUDIT_II_A.md` A-1).
- [audit][field] A prediction with a pre-committed reading can fail in a way the reading did not
  anticipate: #50 said "if row 9 cannot be reached from inside the interval, the split criterion is
  wrong", and row 9 was reachable — what broke was rows 3 and 4, which the reading never named. Write
  the rows a probe could break into the reading, not only the row it aims at (A-2).
- [audit][field] Re-run a prediction's number on the potential it will be judged in. D121's "row 14
  to 123" was read on S17's halo without contracting around the added mass; contracted and with the
  Jeans dispersion recomputed it is 144. A number read on a stale potential is a stale number (A-3).
- [audit][advanced] When a claim names a mechanism, build the mechanism by substitution and move it
  along the one axis the claim did not specify. D128's "burst cut within a gigayear" made nothing
  in the first gigayear and a real mode at 1–2 Gyr; the claim was right about the shape and silent
  about the clock, and the probe found the clock in four runs (A-4).
- [audit][all] A pre-committed test is only a test if each of its judges can move. Debt #46 named
  rows 3, 19 and v_esc: row 19 is the input and v_esc stayed inside across the whole sweep, leaving
  one row and therefore a fit. Ask of every judge in a pre-committed sweep what would make it say
  no (A-8).
- [audit][infra] One fixed sample is not an ensemble. The spec's 41-seed diagonal has a median
  residual half a sigma low for the black hole's draw, so a statistical row's number is the sample's
  before it is the model's; a second diagonal is the cheapest check and it took forty runs (A-6, #51).
- [audit][field] Read the citation a derived constant rests on, not the sentence that cites it.
  `MERGER_HEATING`'s "cited 35 km/s" is an adopted round value in a selection-function table with
  no error bar; the measurement behind it is 39 ± 4, and the row the constant landed is out at 39.
  A read-only agent with the PDF is cheaper than a session spent on the number (A-14; rule B14).
- [close][audit] A killed prediction's replacement goes beside the old one in `spec.py`, with the
  finding's number, so the entry reads as a history and not as a rewrite; the branch is sealed and
  S22 ports the entry whole.

## From S21, run b (the instruments and the viewer)

- [audit][infra] Check a rule from outside the thing that reports it. Every D4 assertion in
  the suite reads `Response.stages`, which is the service's own account of itself; counting at
  the stages instead — every `compute` wrapped — found the account honest on all 17 endpoints,
  and found the two calls it structurally cannot cover (rule B3; D144, #65).
- [audit][infra] Publish the column, not just the number. `disc` returned to every physics
  route's closure at S18 and three timings records could not show it, because S14 is the last
  one to carry the stage column. A record that drops a field stops being able to contradict
  itself (rule B6; #66).
- [audit][infra] Before trusting a fit, look at the sign of its residuals. The catalogue's
  per-star line has held its residual signs in 12 of 12 repeats at four of five sample sizes
  for ten sessions; that is misspecification, and no amount of repeating the timing finds it.
  A slope reproducible to 9% whose fit reports 36% is the same fact seen from the other side
  (D145, D146; #67, #68).
- [audit][infra] A flaky test is a claim about precision, not about the machine. The one D115
  recorded was a one-sided test at 2.9σ by the fit's own error bar, and the error bar was wide
  because the model was wrong, not because the desktop was busy. Measure the distribution
  before crediting the explanation (rule B6; #68).
- [audit][infra] A fitted intercept is an extrapolation; read the slope. The catalogue's
  per-cell line reads +18.1, +1.4 and −6.3 ms of fixed cost on three runs of one container,
  and the slope reads 423–459 µs on all three. Publishing the pair without saying which half
  is determined is how "270 ms fixed" survived ten sessions (D145; #67).
- [audit] Rule B10 applies to instruments. A constant fitted against a broken mechanism has no
  claim on its value; so does a number published by a fit that was misspecified. Every "µs per
  star / ms fixed" pair since S11 is such a number (D146).
- [audit] State a detector's reach as a closed form, not as an example. `MODE_MIN_SHARE` reads
  as "a mode holds a tenth of the mass" and is really `s·erf(0.05/(σ√2)) ≥ 0.1` — a test on the
  peak's density — which is how the Milky Way's own thick disc, at row 9's share and the
  observed α-width, ends up seven parts in a thousand short of visible (rule B8; D147, #70).
- [audit] Where a pinned value sits near its window edge, the guard is an inequality against
  the edge and the approx is only the measurement. Both pins in `test_audit.py` whose tolerance
  exceeds the distance to the edge are guarded that way on the same line, and that is why none
  of the 46 can flip a row (D149, #71).
- [viewer] "Every published field is previewed" is a claim to count, and the count is in the
  declarations. Four galaxy scalars in each model reach no surface, excluded by the same D4 rule
  that stops the client materialising a galaxy to print one number — the exclusion is right and
  the claim was still wrong (D148, #69).
- [close] An audit's citations have to point inside the repository (rule B14), so a finding that
  is worth citing is worth pinning as a test in the same session. Five did; a probe that stayed
  in the scratchpad is a claim the next session cannot check.

## From S22 (the close-out)

- [close][all] Attempt the step you expect to fail, and paste what it printed. C2e was written
  from a 403 at S1; S22 ran the tag push anyway, got the same 403 with the same credential that
  pushed a branch seconds later, and that reproduction is worth more than the rule restated —
  it turns "the proxy refuses tags" from a recollection into a measurement eight sessions apart
  (D161).
- [close][audit] A run that is not looking will republish the number the other run is killing.
  S21 (a)'s close quoted the catalogue's per-star cost, because the ritual asks for the profile
  and the instrument printed it, in the same session that S21b proved there is no fixed cost.
  Nobody was careless. The fix is never "remember to doubt it" — it is to make the instrument
  print the conditioned number beside the wrong one, which is rule B13 with a measurement behind
  it (D158, D145).
- [audit][all] A sweep that stops before the crossing has not run the prediction. Aim (a) read
  the migration kernel at 2.5 and 2.0 kpc, saw the young/old ratio at 1.22 and 0.81 against 1.75,
  and concluded the ratio could not be landed with row 23 — the crossing is at 3.0, inside the
  row's window, and lands both. Two points on one side of a threshold are one point (D160, #28).
- [audit][field] Take the mesh out of a miss before calling the miss a number. Row 3 is 0.027
  km/s outside its window at the default grid and 0.013 at n_R = 3200: half the miss was the
  radial mesh. The row is still red, which is the point — a converged small miss is honest and a
  discretised one is not even wrong (D160, #11).
- [audit] Two findings about the same object can sit in two lists and be invisible to both. One
  run made an α-rich mode; the other measured what the detector can see; neither could say that
  the mode is visible only because it is narrower than the Milky Way's own sequence. Budget a
  pass whose only job is to read each list against the other (D158, D160).
- [close] "Not yet computable" reads as a plan and hides as a gap. Row 21 has been
  not-yet-computable in both models for twenty-three sessions because no stage publishes a
  molecular fraction, and every report said so honestly every time. A status that is fine when
  it is temporary needs a note saying which it is — row 24's has one and row 21's did not
  (#79, D159).
- [close] Give a register's verdicts a fixed vocabulary and a map, or a reader counts the
  strikethroughs. Discharged / permanent / carried, defined once, with a table of which item is
  which and a test on the table: the board's "27 open" then means 15 things nobody can close and
  12 somebody could, instead of 27 unread paragraphs (D159).
- [close][all] Let a permanent limitation keep being counted. The tempting tidy is to strike the
  items no session can close so the number falls; the number is the first thing the next session
  reads, and a limitation that stops being counted stops being read (D159).
- [close] A plan can carry a contradiction for eight sessions if no row is read against another.
  §5d put S22 on the web and required one of its deliverables to be done from a desktop. Read
  the whole row, including the column that says where it runs (D161).

## From S25 (BUILD_II Phases 0 and 1)

- [all] A verified tag on a rule is a claim like any other, and one git command checks it.
  A1 cited a benchmark file the repository never held for twenty-five sessions, and two
  permanent rulings in the register rested on the number it was said to have measured. Read
  the citation before resting a ruling on the rule (D173).
- [all] Rewriting the clause a verdict rests on does not re-rule the verdict; a probe does. The
  fifty-line sweep with the repository unchanged is what turned "A1 forbids it" into "the map is
  a contraction and its root is 0.34", and the re-ruling could then name a mechanism and a
  prediction instead of a re-opening (D173).
- [field] A plan that moves a stage names the dependency it saw; read every `requires` of the
  stage before predicting what moves. Phase 1 named the curve and the risk it thought followed
  from it; the scale length was the stage's second `sfh` field and the one that moved the row,
  and the risk the plan named does not enter the row at all (D174).
- [field][close] When the execution order and the checkpoint order come apart, the check that
  passes today is the one that fails at the next phase's first line. Move the checkpoint with the
  stage, let the hypotheses follow, and say what the reroll now discards (D174).

## From S26 (BUILD_II Phase 1b)

- [all] A summarised table is not a source. A reading agent returned "mean A₂ 0.22–0.28 by type"
  from a lossy pass over a paper whose raw VizieR table, downloaded and reduced, reads mean 0.41 and
  median 0.37 over 587 rows. When the source is a table, fetch the rows and count them (rule B8);
  when it is a sentence, get it verbatim with its section number (D175).
- [field] One criterion, two forms, a factor of two apart: the swing window written in the disc's
  share of the rotation (the review's 1/f_d ≤ m ≤ 2/f_d) and the same window with the exponential
  disc's local Σ prefer two-to-three and three-to-four arms for the same galaxy. Choose the form
  before reading either number, say why, and publish the other's reading beside it (B12, D175).
- [field] Match a single-harmonic pattern to the observable it can produce. Real arms carry higher
  harmonics, so their m = 2 Fourier amplitude (0.21) is half the amplitude their arm–interarm
  contrast implies (0.48); a one-cosine model matched to the Fourier number draws arms of 0.4 mag
  where 1.1 is seen. Name which observable a derived constant is like-for-like with (D175).
- [all] A plan's `[verified: tests/…]` can cite a test that does not exist. BUILD_II's Phase 1b gate
  cited the ring-mean contrast test; nothing asserted it until S26 wrote it. Read the cited test
  before trusting the gate, as S25 read A1's cited file (D173, D175).

## From S27 (BUILD_II Phase 2, the first Opus subagent row)

- [field] A per-stage provenance rule meets its limit the day a second implementation of a slot
  reads one seeded field: label everything seeded and the label lies about the histories and
  propagates through every shared stage downstream. The honest fix is structural — compute the
  shared fields in a view that cannot see the new read (`Stage.extends`) — not a convention that
  the extension "does not use" what it can reach (B13, D176).
- [field] When a plan states a normalisation and a conservation law in the same paragraph, check
  that they are the same statement. "Gas-weighted mean 1" and "integrates to the axisymmetric SFR"
  differ by the modulation's correlation with the gas, a fifth of the star formation at R₀; the
  conservation law is the physics and the other reading is pinned in a test so it stays visible (D176).
- [catalogue] A second model must not rename a star. Keep the cell counts on the field both models
  share and move what happens *inside* a cell; the name `(cell, index)` is a contract the planets
  stage and the API hold, and per-region determinism (D60) means every table covers every ring and
  sector whatever was asked for (D176).
- [close] A delegated row needs the orchestrator's review to read the *core* diff first: the subagent's
  one-paragraph justification for a machinery change is where a design either holds or does not,
  and the tests it wrote are the second thing to read, not the first (D176).

## From S28 (BUILD_II Phase 3)

- [all] Rule on the observable before reading the source, then let the source decide the row. Ruling
  (b) — judge intrinsic light only against corrected magnitudes — was made before BHG16's table was
  read; the table turned out to say nothing about extinction, and four rows honestly read
  not-yet-computable instead of comparing unlike with unlike. A ruling made after the read would have
  been tempted by −21.22 against −21.37 (D177, #82).
- [field] A new field can expose an old one's defect. No acceptance row reads the disc's light, so the
  light stage's step-centre read had failed to converge (5.5% between two grids) for four sessions
  unnoticed; the band sums made the colour move and the convergence sweep caught it. Run the sweep on a
  new field's inputs, not only on the rows (D177).
- [field] Say what fraction of a quantity a calibration actually covers. The ionizing table governs a
  third of the photons; the rest is an extension anchored to it, and half the true budget is in stars
  the isochrones do not hold. A field that reads "from the tabulated calibration" without those three
  numbers would be a false label (D177, #84).
- [audit] A population relation is the row this project was short of, and the instrument came first:
  the sweep over an input's declared range, not narrowed to where the relation holds, judged the
  Tully–Fisher slope and left the zero point unjudged because dust moves it and not the slope (D177).

## From S29 (BUILD_II Phase 4)

- [field] Integrate what a bookkeeping constant stands for and it may not add up. `RETURN_FRACTION`
  had stood at 0.30 for twenty-nine sessions as the mass a population gives back; the first integral
  of what the locked mass *is* — living stars plus remnants along the isochrones — found 84% of it,
  the tables returning 0.41. The number was recorded with its two components and not tuned: the
  constant is a mechanism's stand-in, and the fix is the mechanism (D178, #85).
- [catalogue] A number read before its row is ruled cannot become a row. The local white-dwarf surface
  density was inside McKee et al. 2015's window when it was first printed, and that is exactly why it
  was pinned as a measurement and left for Audit III to enter blind (D113, D178, #87).
- [catalogue] Let the table say who is dead. The remnant class reads the NaN the lookup already puts in
  a dead star's luminosity, and the death age inverts the same reading; nothing re-derived a lifetime,
  and 200 000 stars disagreed with the table zero times (D178).
- [close] Two Opus rows in parallel is a merge-order and a row-number question, not a build question:
  branch both from the same `main`, merge in row order, and tell the second where its spec rows may
  be renumbered at merge, because `spec.py` asserts the rows are contiguous (D178, D179).

## From S30 (BUILD_II Phase 6)

- [field] A pass can rest on a constant nobody sourced. Row 31 sits 0.0005 above its floor because the Ia
  iron yield has been recall since S9; per mass formed the model makes 1.87× the measured events, and
  at the measured number the row fails. Compute the per-mass number beside the per-galaxy row before
  calling the row green, and record the pass as the debt it is (D179, #88).
- [field] One convolution, two readers. The Ia rate divides the chemistry's iron by the iron per event
  instead of running its own DTD, so the rate and the iron cannot drift apart; when two stages need the
  same integral, factor the function and let both import it (B13, D179).
- [field] When a source reads two ways, use the reading as read and pin the other as a probe; do not pick
  the one whose answer looks familiar. The zone's exponent read −0.4 twice and −0.2 once, and the −0.2
  zone happens to peak near the literature's 7–9 kpc — which is exactly why it was not chosen (D179, #90).
- [close] A merge of two parallel rows conflicts where both pinned the same derived thing — the execution
  order — and the resolution is to recompute it from the merged graph, never to hand-edit a tuple (D179).

## From S31 (BUILD_II Phase 7)

- [field] Solve the emission from the absorbed power in closed form, then publish the emission by a
  second route and assert the two agree: the balance closed to 10⁻¹² and the assertion is a test on the
  quadrature, the spectrum function and the inversion at once, not a tautology (B3, D180).
- [all] A summarising fetch mis-transcribed four rows of a grain-model table (1.65 µm read as 0.165 µm);
  the direct read of the file caught it and a raw-text fetch confirmed. The S26 lesson holds one level
  down: when the source is a file, read the file, and read every load-bearing row twice (D180).
- [field] A model constant the renderer must read is published as a scalar whose about line does not
  name it — the API serves no constants (D5), and the alternative is a second copy in the viewer, which
  rule A9 forbids. Three constants became two constants and one field, and the ruling says which (D180).
- [field] State the slab's errors on both sides. The grey absorption under-absorbs the ultraviolet by a
  measured 11% and over-absorbs the red by an unmeasured amount; a balance that closes to 10⁻¹² says
  nothing about either, because emission is solved from whatever was absorbed (D180, #91).

## From S32 (BUILD_II Phase 8)

- [catalogue] A property that must hold across sample sizes cannot depend on a realised count. The child's
  extra-star count is a function of the parent's *expectation*, not of how many of the parent's stars
  happened to land in it; had it been the difference, a larger sample could have made the child draw
  fewer extras and the prefix property would have failed at some N and passed at the next (D181).
- [catalogue] A census is not a sample. Clouds have a physical number — the molecular mass over the mean
  cloud mass — so their count is a Poisson draw on the cell's stream and a level only filters them; the
  stars' `stars=N` has no analogue, and giving clouds one would have made the ISM's gas depend on a request (D181).
- [api] Keep a level-0 call's signature untouched when a deeper level is added: the instruments that wrap
  `materialise` (the cache count) broke on a `level=` keyword they did not expect, and the fix was to pass
  it only below level 0, so the path every existing pin walks is the path it always walked (D181).
- [infra] The shell tool's 8 KB limit reports itself as "unexpected EOF while looking for matching quote";
  a splice script of any size goes in a file and runs from there. And `grep -c` printing 0 exits 1: it
  cannot sit inside a `&&` chain (D181, twice in one session).

## From S33 (BUILD_II Phase 11)

- [field] A sourced number can still be the wrong default: Murray's 0.08 is a lower limit for the most
  active clouds, weighted by their ionizing light, and adopting it made the clusters form stars 4.5 times
  faster than the model's own rate. When the model already fixes a rate, the efficiency is derived from
  it and the sourced values are what it is *read against*, not what it is set to (D182; the second time
  a redistribution rule closed a check, after S32's clouds).
- [field] A closure test states its tolerance from the census's own noise and then names every factor of
  the residual; 1.0088 was 1.037 (the clouds' Poisson excess) × 1.029 → 1.022 (per-cluster [Fe/H]) ×
  0.987 (the age draw). A tolerance that merely covers the number is a widened target (B5) (D182).
- [close] A subagent's departure from the brief's wording (the cluster's age) can be right; the brief
  said "the cloud's age" and the source's definition of the embedded phase said otherwise. Read the
  reasoning before ruling, and record the ruling in the field's about line (D182).
- [close] Two rulings on a first pass cost one more subagent round and no orchestrator code; reviewing
  the report's numbers against the model's own rates (7.93 vs 1.755) found what the tests could not (D182).

## From S34 (BUILD_II Phase 5)

- [audit] A check can pass on the wrong population. The GC system mass landed inside η's 0.28 dex with
  half its mass in clusters under a gigayear old; only the age composition, measured because the
  subagent asked what the survivors were, showed it. Every closure now states *what* closed (D183).
- [field] When the sourced number that would fix a result (an age cut, a halo-orbit t₀) is not read, the
  right move is to publish the honest quantity with its composition in the about line and carry the debt,
  not to reach for a plausible value: the result depends entirely on it (5 × 10⁵ or 4.7 × 10⁷) (D183, #97).
- [field] A row's window can be chosen with the model's number known — say so in the row's own text, name
  the alternative that fails the same way, and let the miss stand; the disclosure is the protection (D183, #98).
- [catalogue] A population integral a statistical row re-runs 41 times must not read a field whose stage
  materialises a census; recompute the integral from the history and assert equality once (D183, D4).

## From S35 (BUILD_II Phase 9)

- [field] Publish the parameters a table is read off before the table exists. The forbidden lines wait on a
  data dependency the owner must approve; Q, n_e, T_e, log U and the abundances per region do not, and once
  they are columns the grid is a lookup, not a change to the object (D184).
- [field] One check, three readings: the 0.71 of `halpha_sfr_ratio`, row 34's 3% miss and Chomiuk & Povich's
  SFR-per-photon all measure the isochrones' Q against Starburst99's. Name the one lever (#84's table) in
  all three places rather than three debts (D184, #100).
- [field] A stage has one provenance (D55): the nebular stage's radial Hα fields read only radial fields, but
  the stage reads seeded columns, so the graph refused `derived` on them. Declare by the stage, not the field.
- [audit] Label every sourced number READ, READ second-hand, DERIVED, RECALL or NOT READ in the sourcing
  report, and check the arXiv ids: four of the six the brief gave from memory were the wrong papers (D184).
- [infra] A recalled 'textbook' value in a test is a pin on memory: the 1e49-photon Strömgren sphere is 3.2 pc
  at Storey & Hummer's α_B, not the 1.56 recalled; a test asserts the defining balance, not a remembered number.

## From S36 (BUILD_II Phase 10)

- [field] Build the alternative first when it is the one with the longer reach: Cioffi's merger age, computed
  before Frail's lifetime was adopted, showed the census would have been set by the outer disc's midplane
  density (39 709 remnants, 5 kpc across) — the number that decided the ruling came from the road not taken (D185).
- [field] A similarity solution for a constant power, driven by a power that is not constant, is evaluated at the
  energy injected so far over the age and tagged `[inferred]`; the tests check the constant-power limit against the
  source's own numbers (26.22 pc against Weaver's 27) rather than the extension (D185).
- [field] The same photons cannot make two emissions: the shell's Hα is limited to the cluster's trapped Q, the HII
  region's Hα is the same photons filling the sphere, and the about lines say a renderer draws one or the other.
  The same rule applied to energy is debt #102's remedy (D185).
- [audit] A number read through a garbled OCR layer enters with that fact in its tag and its debt: Frail's
  '> 60,000 years' set the census's count, and the census names it as the one thing a better source moves (D185, #103).
- [infra] A read-only agent's first `uv run` in a worktree creates a `.venv/` there; it is gitignored, but a
  worktree with a lock needs `git worktree remove --force --force` after the agent has stopped.

## From S37 (Audit III)

- [audit] The blind reading is the instrument a disclosed row needs: give an agent the sources and forbid it the
  repository, and its window is the one the builder could not choose. It moved one row toward the model and one
  away in 45 minutes, and neither result was predictable from the disclosure (D186, A3-7).
- [audit] "I will assume" in a source is A-14's class even when the source is the right paper: read the paper
  the assumption cites, where the measurement is. η was 3σ from it (D186, A3-2).
- [audit] Re-read the formula, not only the number: the one DIFFERS that changes output was an exponent, and the
  about line had recorded the disagreement between readings without settling it (D186, A3-1, #90).
- [audit] Count equation and section numbers from the LaTeX; five of the build's citations had the right sentence
  in the wrong place, and four arXiv ids in the orchestrator's own briefs were the wrong papers (D186, A3-3).
- [close] An audit that changes no number still moves the register by three: the findings are the record, the
  fixes are the next session's (B3), and the test file it adds pins identities and noise bounds, never values.

## From S38 (Audit III's fixes; V1)

- [viewer] A gate's tolerance is not set after the number is read. The first cut missed M_V by 0.71 mag and came
  back with a 0.75 mag tolerance; the second cut's tolerance is four times two measured costs and the gate closed
  to 10⁻⁴ mag. When a cut misses by a factor two, the shape is wrong, not the normalisation (D188).
- [viewer] Eight band fluxes and a stated join are a spectrum the table already paid for; a blackbody at the colour
  temperature is not, because the bolometric correction is the population's, not a blackbody's (D188).
- [infra] Two checkouts cannot hold one branch: the orchestrator must sit on `main` before a worktree checks out the
  session branch, or the subagent's first command fails. Move first, launch second (D188).
- [audit] Reading a web page is not downloading a file: the SVO filter pages gave the band definitions with their
  zero points, tagged verified with the URL, while the curve files stayed the owner's call (D188).

## From S39 (V2)

- [viewer] A ruling written for the thin case is wrong where the model is thick: τ_sca × the light scattered
  twelve times what the dust could remove at A_V ≈ 50. The subagent used the stage's own slab convention and
  pinned the literal form as the record; accept the departure that keeps one opinion (A9) (D189).
- [audit] "The table is in the repository" must be checked before it goes in a brief: S31 had quoted three rows,
  not the table. Reading the file as a page and transcribing it with a two-way row check is the honest route
  when a download is not the session's to make (D189).
- [viewer] Removing an invention can remove a feature: the dust's display layer gave edge-on views their dark
  lane, and the model publishes no gas thickness to replace it with. Name the missing field in the debt rather
  than keep the constant (D189, #109).
- [viewer] Two sides of a balance must be made commensurable before they are compared: the model absorbs grey
  at V and the frame's filters are not bolometric, so the absorbed side is a share reproduced ring by ring, not a
  sum over filters (D189).

## From S40 (V3; rulings by Fable, the build by Opus across a usage limit)

- [api] A header that summarises a body must be tested against the body: the census routes' per-cell counts stayed
  the unfiltered cells' at every level above 0 for seven sessions (S32–S39), because every test read the header or
  the rows and none read both. One assertion — the counts sum to the rows returned — would have caught it at S32 (D190).
- [viewer] A window's own realised noise is correlated with its reading: a window that misses the bright tail reads
  low and estimates its noise low. A heavy-tailed census is judged against the population's second moment, and many
  windows by their z-scores' mean — never by one window's ratio (D190).
- [viewer] A display budget that drops objects must hand their light back to the field it replaced: fading the field
  by the regime's weight rather than by the kept share under-counts a level-1 window silently (D190, #111).
- [close] A build finished by another model to rulings written first closes on the rulings' author's review: the
  handoff names what the orchestrator owes, every number stays a record until the decision is written, and the
  file is deleted at close so that nothing outside DECISIONS.md reads as a decision (D190).

## From S41 (V4; proposals and build by Opus, rulings at Fable's review)

- [viewer] A convention inherited by a new object is a ruling to measure, not to extend: the point regime's
  bolometric-through-a-blackbody painting had stood since S23 and read as "how stars are drawn" until a cluster
  was drawn the same way and the population's own SED through the same filter showed it at twice the light.
  Measure the inherited mapping against the model's own answer before ratifying it for a second class (D191, #114).
- [viewer] Two representations of one population — a sampled catalogue and a census of the objects it forms —
  need a published membership before both can be drawn; until then say which carries what, in numbers (D191, #115).
- [close] A gate that says "every field shown or ruled invisible" is met only where the ruling lives in the
  declaration and a test reads it back: an inventory in a test file is the reviewer's list, not the model's word.
  Put the sentence in the about and assert it per model (D191, P5).
- [close] Count a handoff's inventory from the sets, not from its prose: the 39 was 38 (D191).

## From S42 (the owner's four answers, built by Opus, ruled at Fable's review)

- [audit] A window set blind moves a row without touching the model: row 34 passed and row 32 stayed a miss on the
  same numbers, and the blind window sharpened #98 rather than softening it (η M_halo landed inside). A disclosed
  row's honest successor is a blind one, not a wider one (B5; D186 A3-7, D192).
- [audit] Once a model's number has been printed, no target for it can be chosen clean: the forbidden-line ratios
  were measured and recorded before any source was read, so their row must be blind or disclosed from the start
  (#117). Print the measurement into a test, not into a target (D113, D192).
- [field] A grid read at one axis carries the rest of its assumptions with it: the lines are read at the gas's
  oxygen, and the grid's own N/O, S/O and density come along whatever the model publishes for them. Say in the
  column's declaration what the grid supplies and what the model does (#118, D192).
- [close] A stacked branch that merges clean can still be wrong: `main`'s new inventory count and the branch's five
  drawn columns met without a textual conflict and the test would have failed on 25 ≠ 30. Merge the closed
  branch in, then run the tests that count, before reading the diff as reviewed (D192).
- [api] A transport change is an API change even when nothing on the server's side of the query moves: a POST
  body that is the GET's query needs its refusals stated (411, 413, 415), its limit named and a test through the
  real client, or a proxy's limit becomes a silent black canvas (D192).

## From S43 (Audit IV; the aim by Fable, the reading by two Opus agents, the verdicts the session's)

- [audit] A grid's axis carries a solar scale, and the model's number must be entered on the grid's, not on the
  model's: the nebular grid's log Z = 0 is Anders & Grevesse's oxygen (8.93) and the model entered Asplund's (8.69),
  so a quarter of the regions read the edge for no physical reason. Read what "solar" means in the source before
  subtracting it (D194, #121).
- [audit] A sentence about a dependency's behaviour is a reading, not a recollection of a grep: "FSPS extrapolates"
  entered D192 from an incomplete search of its source and the routine says `!no extrapolation`. Quote the line
  that does the thing, with its file, or say the behaviour was not read (D194, #122).
- [audit] A cross-column identity cannot catch a row entered under the wrong key: the grain table's 398 µm row is
  the 380 µm row, and K_abs × M_dust/H = (1 − albedo) C_ext holds for it. Pin a transcribed table's keys against the
  source's own key list as well as its rows (D194, #123).
- [audit] Verify a blind reader's source yourself before its window becomes a row: text renderings of PDFs misread
  tables, and the reader said so; the equations were read again at arXiv HTML before the window was written down.
  Then measure the model against the window once, say that the measurement came after, and let the row be a miss
  if it is one (D194, #117).
- [viewer] Compare levels on a window that is exactly cells: a window given in kpc and radians is met by different
  cells at each level (a level-0 sector overruns φ = 1.2 by 0.17 rad, a level-1 half-sector by 0.08), and the 7.6 %
  the first test read was area, not light (D194, tests/test_audit_iv.py).
- [audit] A gate that compares a frame to a published total carries a term in the mesh (the cell sum against the
  stage's trapezoid, ∝ dR²): a fixed tolerance is a statement about one mesh. Say which, or gate the frame against
  the frame (D194).
- [close] A tag is made after its merge exists, so the session that merges can also record it: the close ends with
  the tag, the push and `git ls-remote` read back, and the MANUAL_TODO row is written applied in the same sitting —
  a queue filled one row behind was the web proxy's rule, not the project's (D193).

## From S44 (Audit IV's fixes; the rulings by Fable as the first commit, the builds by three Opus agents on their own branches)

- [audit] Rule the scale before the pin, and the build lands where the audit said: the grid's log Z = 0 is the
  source's own solar oxygen (Anders & Grevesse's 8.93), the model's oxygen is a total, so total is entered against
  total; every number S43 predicted for the fix reproduced to the third figure once the ruling was written first
  (D195, #121).
- [audit] A blind window measured after by the auditor is still a row when the row's own text writes the order —
  but a fix ruled between the measurement and the row moves the number: −0.0815 became −0.1035 on the corrected
  scale, and the audit's "unchanged in kind" had compared three ring means over 8–12 kpc, not the row's statistic
  over 8.2–15.4. Enter the number the build measures, say what the earlier one measured, and let the miss be the
  size it is (D195, row 37, #117).
- [viewer] A dependency's convention is declared on the data and honoured by the reader, not corrected into the
  data: the instrument's curves carry `wavelengths: "vacuum"` and the line integral converts the model's air line
  by Morton 1991; a curve shifted in the fetch tool would differ silently from the source the set cites, and could
  not be regenerated without a download (D195, #120).
- [audit] A smoothness guard on a sparse tabulation separates a misplaced row only as far as the file's own bends
  allow: the far-infrared cubic residual gives 1.4× each way where 2× was asked, because the corrected row sits on
  a real bend at 400 µm. Write the margin in the test, and keep the key list and the identity as the strong checks
  (D195, #123).
- [audit] A figure in an audit note is a recall until a formula reproduces it: S43 wrote n − 1 = 2.792 × 10⁻⁴ at
  5000 Å for Morton 1991, and the formula worked by hand at σ = 2 gives 2.7896 × 10⁻⁴. The transmissions do not
  feel the 0.001 Å; the record does (D195, #120).
- [close] Rulings as the first commit; builders on branches cut from it, one per file set, in parallel worktrees;
  the record pass last because it touches every builder's files. A builder finds the inventory the brief missed
  (`test_audit`'s count of scalars, `test_sfh_azimuthal`'s row range): brief builders to grep the inventories by
  the neighbouring name, not only to edit the files named (D195).
- [infra] The desktop harness's agent worktrees rewrite the main checkout's `core.hooksPath` to an absolute path (with
  `extensions.worktreeConfig` on), and `test_hook` then fails at close for a reason that is nobody's code: run
  `tools/bootstrap.py` again before the full suite, or read that failure as the environment's (D195).

## From S45 (row 37's diagnosis; the aim and readings by Fable, the instrument by an Opus agent, the ruling the session's)

- [audit] Write the readings before the number, and then read the number against the readings' *substance* as well as
  their letter: the pre-stated "Z share within 0.01 of the total" assumed two shares add, and a grid response that
  varies with age and U made the frozen-age-U probe overshoot by 0.014. Say the criterion was a method tolerance,
  record the overshoot, and do not widen it (D196).
- [audit] A reading that fires can still be a part, not the whole: R1c named the chemistry, and the next line of
  arithmetic (the Cepheid gradient through the grid's own response still misses by 3.7σ) showed the rest is a
  conflict between two measurements of the Galaxy. Follow a fired reading one step further before writing it as the
  cause; preserve the sources' conflict as named rulesets (B12), never averaged (D196, #117, #124).
- [field] Name the quantity a dependency actually reads: the grid reads log Z, age and U and carries its own N/O, so
  "the chemistry's N/H gradient" was never a lever — the chemistry enters only as the oxygen gradient. A miss text's
  candidate causes must be the dependency's inputs, not the model's columns it does not read (D196).
- [audit] A substitution probe (D114) that freezes one input at the fit range's inner edge decomposes a gradient
  cleanly when the shares are nearly additive, and overshoots when the response varies along the other inputs; run
  the complementary probe and the all-frozen residual so the overshoot is seen, not inferred (D196).
- [close] An instrument an Opus builder writes from a pre-stated aim lands first time when the aim names every
  quantity, its weighting, its range and the identity it must reproduce to 10⁻⁹ before anything else is printed:
  the published value was reproduced to 0.0 and no number needed a second pass (D196).

## From S46 (the viewer reviewed and the first renderer rows; the rulings by Fable, the builds by three Opus agents)

- [viewer] A dither applied to one sample and not the other is no dither: the march jittered the bulge's point and read
  the disc's layers at each step's fixed midpoint, so a grazing view quantised R coherently across pixels and drew
  terraces. When a sample is dithered, every sample on the same ray is; and sub-sample a step that spans more than one
  cell of what it reads (D197).
- [viewer] A ruled number is checked by the builder's arithmetic as well as the session's: 14 h was written for a 10⁻⁶
  floor and sech²(7) is 3.3 × 10⁻⁶; the builder set 16 h and said why. A tolerance stated in a ruling is a claim the
  build may correct, and the record keeps both numbers (D197).
- [viewer] A shader has no unit test, so the builder built one: a WebGL2 harness from the real fragment strings against
  a converged reference showed the old march off by 8 × 10⁻³ at grazing views and the new within 2 × 10⁻⁴ — the gate
  "unchanged within 10⁻³" was then read against the truth, not against the frame that was wrong (D197).
- [infra] A default that is built from another declaration cannot be imported first: import in name order, then put
  the default first in the registry. A registry's order is a property to set, not an accident of import (D197).
- [viewer] Two models that differ in one slot can share every window-level pin when the window-level tests read what
  the slot does not touch; say which fields differ (the star columns here) before predicting which pins move — the
  prediction "window-level pins move" was wrong in the useful direction (D197).
- [viewer] The accessibility tree's references are stable only within a page load, and `find` must precede each click;
  a six-step confirmation walk is six round trips, which is the cost of a viewer with no deep link to a generated
  galaxy — and the reason D198's landing is the default galaxy already generated (D198).

## From S47 (the tuning panel and the task list; the ruling by Fable, the panel by an Opus agent)

- [viewer] A display choice the owner will judge by eye is built as a control, not ruled as a value: the default is
  today's number, the panel shows what changed, and the session fixes the default from what the owner reports. A plan
  document is not a visible change — say plainly what moved on screen and what did not (D199).
- [viewer] "Unchanged at the defaults" is proved, not asserted: snapshot the shader before the change and require the
  new default source to equal it once its declared edits are undone; pin the weights' formula at several zooms (D199).
- [viewer] Check a viewer branch on the scratch server before it reaches the owner's live tab: build the branch's
  bundle into the scratch directory without merging, look, then merge (D199).
- [catalogue] Measure what a view is made of before building on it: the "brightest" stars were the brightest of a
  one-in-10⁵ number sample, and one probe (the top-N share of the pool's light at two pool sizes) showed the pool's
  bright end is not converged. A sample by number is not a selection by luminosity (D199; D200's reason).
- [infra] A probe script in the system temp directory can be shadowed by a stray module there (`numbers.py` broke
  numpy's import): scripts go in the session's scratchpad (D199).

## From S48 (the bright catalogue and the per-object response; the design by Fable, four builds by Opus agents)

- [catalogue] A second quadrature of the same integral is an audit of the first: the luminosity function, integrated
  along the isochrone's own points and checked against a finer one, showed the field's fixed mass grid puts one or two
  points on the giant branch — factors of 0.55 to 7 per isochrone, 5–12 % by band over the galaxy. Rule that the new
  piece reproduces the old total, and have the builder report the factor it took to do so (D202, #126).
- [catalogue] To draw objects that hold a budget, partition the budget and draw from the parts: choosing a star's
  segment by the density at an interpolated luminosity under-drew the hot segments wherever the count curve bends
  inside an interval (B 0.83 of budget); drawing by each segment's exact count in the interval holds every linear
  quantity by construction. Fix the bin by the order statistic, the value inside it by the part (D203).
- [catalogue] An ordered Poisson process gives a complete, prefix-stable, per-region selection without rejection:
  cumulative unit exponentials against the expected-count curve. Say where the prefix is exact (the grid's thresholds)
  and where it is by interval (D200, D203).
- [audit] Gate the realisation as well as the identity, and by band as well as in total: the identity closed to 10⁻¹³
  and the counts and bolometric light were on budget while the band light was 17 % low; only the per-band realised sum
  against its budget saw it (D203).
- [field] A method that fails its gate is replaced, not excused, and the builder who measured the failure may hold the
  replacement: the linearised response met the weighted threshold and missed the worst case by 3×; the same machinery
  factorised into one-dimensional tables is exact and faster (D201).
- [field] When an "exact" reference disagrees with the data it was built from, the reference is the finding: the
  consistency iteration cannot hold a band below what its Gaussian wing collects from a brighter neighbour, on 32 of
  2 000 stars. Register the limit; do not tune the new code to reproduce or hide it (D201, #125).
- [close] A builder resumed with a ruling keeps its context and its scratch prototypes; a builder that finds a defect
  in another builder's merged work reports it with a strict xfail and a mechanism, and the session rules the fix
  (D201, D203).
- [close] A new stage's fields meet the two-model gate (`test_sfh_azimuthal`: every shared field identical unless
  exempted with a reason): put that file in every builder's list when a stage's output can depend on the model, and
  expect "equal to rounding", not "bit for bit", for a sum whose order the weights change (D203's gate line).

## From S49 (the light tables fixed; the ruling by Fable, the fix by an Opus agent)

- [field] An integral over stellar mass is taken along the isochrone's own points, not on a fixed mass grid: the
  evolved phases are a hundredth of a solar mass wide and carry most of an old population's light, so a fixed grid's
  answer depends on where a point happens to fall — per isochrone by factors, per ring by tens of per cent (a jagged
  radial profile), over the galaxy by 6 %. A docstring's claim that a grid "resolves" a feature is a number to
  measure (D204, #126).
- [audit] When a fix moves published numbers, sort every failing assertion into three: a pin that moved (re-read with
  its old value), an identity that must hold regardless (if it fails, something read the old path — stop), and a
  verdict (the session's to rule). Checking every assertion, not only the first failure per test, is the builder's
  job, and a plugin that logs every `approx` is worth writing (D204).
- [audit] Estimate a fix's reach from the place the error is largest, not from its sum: the galaxy-wide 6.7 % hid a
  42 % error in a component that is one population (the bulge) and in a ring that sat on a spike of the old grid (D204).
- [audit] An independent gate has two readings and both are recorded: against the same discretisation it tests the
  arithmetic (6 × 10⁻⁸); against a different one it measures the method (1.1 × 10⁻³). A ruled tolerance missed by the
  second is a stated property of the method and a debt, not a number to round (D204, #127).
- [close] A builder cut off by the network before its first edit is resumed, not respawned: its reading is in its
  transcript, and its branch says what it left (D204).
- [infra] A running API server holds the model it imported: new routes and new numbers reach the owner's tab only
  after that server restarts. Say so when a session changes the model under a server it does not own (D204).
- [close] Do not move a pinned document while the suite that reads it is running: the register's count test failed on
  a half-moved register. Write the records before starting the suite, or after its exit line (D204's gate line).

## From S50 (a side track and the star-first mode; Opus 5.5 throughout)

- [close] A side track the owner opens inside a session gets its own name the moment it is named, and the planned
  session's rulings say what it builds on: S50's branch carried the side track's commits from its first day, so
  "merging the two" was already done and the planned work depended on the side track's components (D208, D209).
- [viewer] Look at the picture before calling a field done: the dust's per-ring height read well in its tests and
  flooded the dust diagnostic with layers tens of kiloparsecs tall past the stellar disc's edge; the first two domain
  rules tried each failed by the number (one left the edge, one refused 52 % of the dust) before the stars' own scale
  length held (D206).
- [viewer] A probe of the frame must draw its own frame first: an idle browser pane draws none, and the first closure
  reading (0.71) summed a frame from before the dust was switched off. Fix the instrument, not the number (D208).
- [viewer] Two layers with different heights cannot be mixed inside one ray-march step; cut the step at fixed
  multiples of the thinner layer and compose the pieces in order, and hold the cut set against a brute-force
  quadrature (eight cuts left 3.6 %, fourteen 0.6 %) (D206).
- [field] A placement probe must place everything that is placed: S50's first estimate of the dust's arm placement lit
  the screen evenly and promised soft dark bands; with the stars on the same arms the ring's light falls instead and
  the arms are muted, not laned (D207).
- [close] The owner may end a close without the suite: say so in the board row and in BRIEF, and make the suite the
  next session's first step (S50's close, D209).
- [field] A gas arm contrast is a ratio of means inside a mask, not a peak-to-trough: set the model's number to the
  source's quantity over the source's own mask and derive the amplitude from it. Read as a peak-to-trough, PHANGS's 2.7
  looks smaller than the stars' 2.9 when it is three times theirs in the log (D210).
- [field] A residual is a galaxy-to-galaxy spread or it is not drawn. Percentiles over arm segments and radial bins,
  drawn once per galaxy, set the default disc to a ratio of 10 on the first seed; ask of every scatter what it is a
  scatter over before it becomes a draw (D210's amendment, #131).
- [field] A point-sampled ridge aliases on a coarse azimuth grid where arm number times harmonic equals the cell
  count: assert a ring-mean gate on the coarse grids the tests use, not only on the default one (D210).
- [field] Predict a placement's sign from the overlap of light and dust round the ring, not from where most of the
  light is: a ridge on the stellar crest still dims a ring whose depth is small, because it sits where the stars are
  densest (D210's failed prediction).
- [audit] A lead's hand arithmetic in a ruling is a claim like any other: D210 wrote v(0) = 4.93 for 5.435 and a
  builder's test caught it. Probe every worked number before it is written (D210).
- [infra] An Agent worktree is cut from main, not from the session's branch: commit the ruling first, and make a
  builder's first step `git merge --ff-only session-NN` (S51).
- [close] Do not edit the register while the suite runs: the board test compares the committed board with the
  register and was the open's one failure (S51).
- [field] "As now" in a ruling is a claim about the code: D211 said nothing is absorbed past the stellar disc's edge
  "as now", and the slab had been heating the dust there (1.5e-5 of its mass) to 1.5–9 K. Read the state before
  writing that a ruling keeps it (D211).
- [field] Put a quadrature in the variable where the corner is smooth: the layered escape integrated by parts into
  the dust's share, in t = ln(A / (1 − A)), is smooth for every ratio of heights where the stars' share is not;
  96 fixed nodes reach 3e-11, and the limits (a sheet of dust, a sheet of stars) are closed forms to test (D211).
- [close] "Review before committing" is served by a builder that commits nothing and leaves a patch in the
  scratchpad: the lead reads the diff, checks it by a path of its own, applies it with `git apply`, runs the
  affected tests, and only then commits (S52).
- [close] The next row's builder can work during a closing suite if it is told not to run the whole suite; its
  ruling's text is fixed before it starts and enters DECISIONS at the next session's open (S51–S52).

## From S53 (BUILD_III adopted and its Phase 0; an Opus lead, two Opus builders, no Fable)

- [close] An opening check that the working copy cannot disturb is `tools/verify_clone.py --ref session-NN
  --skip-worktree-checks`, backgrounded with its exit status appended: one run is both the suite and the clone, and
  the lead edits the records and launches builders while it runs (S53; 31 min for 997 tests).
- [infra] `$TMP` on this machine holds a stray `numbers.py` that shadows the standard library for any script run
  from there (numpy's import dies inside it): keep scripts in the session's scratchpad, never in `$TMP` (S53; S15 met the
  same shadow).
- [viewer] A capture of the WebGL viewer is reproducible to the byte on one renderer and not across renderers: the
  march's jitter is fixed by the pixel, so the same capture is the same file, while SwiftShader and a GPU differ in
  the last bit over a quarter of the pixels. Commit the renderer's name beside the frames and regenerate them on
  another machine (`frontend/e2e/frames.json`, D212).
- [viewer] Headless Chromium draws WebGL on the CPU unless told otherwise: `--use-angle=d3d11` alone puts it on the
  GPU here, and the headless shell launches where the full `chrome.exe` does not (D212).
- [viewer] An inclined capture through a perspective camera carries an m = 1 of its own (0.09–0.11 here against
  0.002–0.012 face-on): do not read a deprojected Fourier amplitude off a perspective view, and settle the camera's
  projection where the template's camera is ruled (D212).
- [audit] A picture statistic needs a standard scale and a stated outline before two pictures share a table: every
  metric of `tools/goal_metrics.py` is taken with the 90 %-light outline's radius at 256 px, and a face-on picture
  with a bright bar must be given its axis ratio (the estimate returned 0.85 for a face-on drawing) (D212).
- [audit] A local mean makes a bar's surroundings read as dark lanes and a local median does not: the first cut of
  the dark-lane fraction read 0.064 on the Milky Way drawing and 0.008 after, and the test pins both behaviours
  (builder A's finding, D212).
- [close] When a rule's amended text is given word for word, enter it word for word and say what else had to change
  for the rule to stay consistent with itself — A10's heading said "three kinds" over a four-row table (D212).

## From S54 (the templates; an Opus lead, a blind reader, two builders, Fable at a conditional gate)

- [all] A tie-break is not identification: three targets cannot fix seven controls, and a weight of 1e-3 on the
  departures from the defaults let three controls no target measures run to the bounds of their ranges for 0.05
  half-windows in one target. Name the free set by a rule — a control is free only if a target measures what it
  controls — and hold the rest at the defaults by not stating them at all (D213, Fable's ruling).
- [all] A fitted value on the bound of its range is a finding, not a fit: label it, write out what the model
  could not do, open the debt, and neither round it nor move the range (D213).
- [audit] Blind is spent by reading, whatever is done next: checks read on a fit that is then withdrawn are
  *disclosed* on its successor, the first reading is printed beside every later one, and the windows nobody has
  printed against stay blind only while nobody prints against them (D213; D192's word).
- [audit] Do not spend a reserve window to replace a spent one in the same session: HI and H₂ share the hydrogen
  sum, the outer speed is the shape times the peak, the infrared luminosity is the star formation rate's twin.
  A correlated window with a blind label is the forking path (D213, Fable's ruling 2).
- [close] A stop condition costs one short turn when the handoff is written for it: the tables as measured, the
  options with their costs, the lead's recommendation and numbered questions, five named ranges. The gate answered
  in two minutes and ruled one thing the lead would not have (the reader's split is the owner's alone) (D213).
- [close] Write the predictions before the run and count them after: four of the lead's five failed and one of
  the gate's seven. The failures were the finding — the curve fell too far where it was predicted flat (D213).
- [viewer] A claim about a cause is a prediction: D212 said the inclined captures' m = 1 was the perspective's,
  and through a 5° lens it is still 0.086–0.089. An inclined dusty disc is dimmer on its near side; the goal
  picture carries 0.099 of its own. Change the one thing and read again before writing the cause down (D213).
- [viewer] A lens is the camera's, not a constant: one `FOV` was read in the presets' stand, the orbit range, the
  clip planes and the capture hook, while the march, the points' flux per pixel area and the footprint already
  read the camera's matrices. The proof nothing moved at 45° is a committed frame's hash (D213).
- [api] A named input set that overrides nothing cannot drift: `milky_way` states no input and resolves to the
  registry's own objects, so `template=milky_way` and no template are one cache entry and the same bytes (D213).
- [field] A second galaxy finds what the first cannot: the K light per unit mass and the frame's colour are the
  default galaxy's too, and no Milky Way row judges either (#135, #136; rows 25–28 not judged, #82).

## From S55 (the separation; an Opus lead, three builders, a reviewer, Fable at gate G1)

- [all] "Conserves a total" has to say which total: a census drawn cell by cell at a weighted expectation keeps
  its *expected* ring totals under any redistribution of the weight and none of its realised ones. Draw a ring's
  objects first and let the weight place them, or state the invariant on expectations and name what moves (D214,
  gate G1; #137).
- [audit] An independent reviewer that re-derives the reference instead of trusting it finds what the builders'
  own tests cannot: the invariants' tests passed, and the measured realised totals (−1.9 % cloud mass, −8.1 % Hα)
  were outside what any of them asserted. Give the reviewer the plan's sentences and ask for the gap (D214).
- [audit] A test that exempts a class wholesale asserts nothing about it: I1's test skipped every object column
  and every φ-axis field. Hold what is declared, and make the exemption a closed list of names with a reason each.
- [all] Identify a kind by a declaration, not by a shape: "composed = has a φ axis" was true of three fields and
  would have forced the next phase's shock profile to 1. A flag with its neutral value costs one line (D214).
- [all] A constant is not a realisation: three numbers that are the same with the layer on and off were labelled
  synthetic because a layer stage published them. A label follows what the quantity is, not where it lives (G1).
- [close] Read the code before ruling on it: D214 said the arm phases "stay seeded on `pattern_seed`" and there is
  no phase draw at all, only a convention. The reviewer caught it; the ruling is corrected in place, struck
  through, with what it read.
- [close] A behaviour-preserving phase needs its reference captured before the first edit and re-derived by
  someone else afterwards: the builder committed a digest of every field and route from S54, and the reviewer
  rebuilt it from the `s54` tag with `git archive` (D214).
- [infra] A subagent cannot write a report file to the scratchpad ("return findings as text"): ask for the
  findings as its final message and save them yourself.
- [viewer] A switch the viewer sends belongs in one function on the way out and one check on the way back:
  `layerQuery` is called once and every binary route compares the header's echo, so a loader added later cannot
  draw a layered frame under "physics only" (D214).
- [viewer] To keep a shader byte-identical while its numbers move into data, write the values into its source
  and pin the text's hash; a uniform lets the compiler fold a literal differently (builder D, D214).
- [field] Value noise divided by its pointwise standard deviation has unit variance at every point, so a sum of
  octaves normalises exactly; the price is a staircase spectrum (0.04–0.08 dex of ripple). 24 bits of position,
  not the construction, limit a float32 twin: keep lattice coordinates small (builder A, D214).

## From S56 (several arm modes; an Opus lead, one builder in three passes, a reader, a reviewer, Fable at three gate turns)

- [all] Before a probe's number enters a ruling, check the variable against the function's own definition and
  against one published anchor: the lead fed X at m = 2 into a formula that takes m·X_m (the code called it `x2`),
  the handoff and the builder's brief repeated it, and a gate ruled on numbers a factor of two off. D175 had
  recorded the local form as "preferring three to four arms"; the probe preferred two, and that was the anchor (D215).
- [audit] A test that recomputes with the module's formula cannot find an error in the formula: every test of the
  window passed. One test must re-derive the central quantity by hand from the published fields, on a ring where
  the candidate readings differ (D215; the reviewer found it by doing exactly that).
- [audit] Run the independent reviewer before every merge: it found a blocker in two sessions of two (S55's
  totals, S56's window), and closed a worry the builder could not (the census against the field is one draw:
  0.999 ± 0.009 over 44 seeds).
- [field] The exponential of a sum of modes makes knots, not ridges, at any scaling: a map calibrated on one
  cosine of reach 1 meets a sum of reach 2.2, and even bounded to 1 the sum sits near 0 over most of a ring and
  towers where the crests align. A ridge that must keep one mode's histogram is placed by rank (D215 ruling 7).
- [field] A rule that fixes a ratio on every ring cannot fade: as the pattern weakens the amplitude grows to hold
  the ratio. A response that should vanish with its forcing must take the forcing's amplitude as its argument
  (D215 ruling 8).
- [field] Power, not peak: five modes of equal power peak at √5 times one mode's amplitude, so a conserved-power
  sum goes negative. Saturate the modes together by a law in R, never by a floor after composition — a floor
  makes the published amplitudes false exactly where it acts (D215 ruling 2).
- [field] A rank is the measure of a superlevel set, not an interpolated rank of cells: bracket the crossings on
  cells cut at the function's extrema, refine each, and check against an oracle of another kind (the roots of the
  trigonometric polynomial); a sampled ranked field's ring mean is off by 1e-3 where an analytic one's is exact.
- [close] A reading ordered as "a check, not an input" stays one when the law fails it: the failure is a debt with
  the phase that should close it, and the choice to keep the law against the reading goes to the owner with the
  pictures (D215 ruling 12).
- [close] Three gate turns in one session cost less than one wrong merge, but the third was avoidable: it paid
  for the lead's own unchecked probe.
- [catalogue] An expected total summed over cells with placement weights is exact only to rounding: two scalars
  now differ by one ulp with the layer on and off. Sum the expectation before the placement, or hold it to one
  ulp by name (carried to G2).


## From S57 (the gas's steady response; an Opus lead in two sittings, three readers, two builders, a reviewer, Fable at G2 and G3)

- [all] The gate ruled the mechanism away: for arms whose power is set ring by ring the frame is the ring's own
  rotation, so nothing flows through an arm and the plan's "steady shock" became the same equations' member at
  zero flow. A plan's mechanism is a prediction about the reading; brief the reader on the case the plan did not
  want (here: what the steady response is when the pattern moves with the gas) before the gate, not after.
- [all] The probe before the gate was anchored and re-derived twice: the forcing written in the arm-number law's
  own variable X against D215's hand value, the corotating equation derived by the lead and, unprompted, by a
  blind reader, then again by Fable and by the reviewer. Four derivations cost little; S56's one wrong probe cost
  three gate turns.
- [field] An absolute residual tolerance is a statement about the size of the equation's terms. Where the terms
  are ε²|φ|/h² and only their sum is of order one, the correctly rounded exact solution can fail it, and which
  ring raises is chance. State a convergence criterion with its rounding floor, as a bound on the rounded exact
  solution, and find the floor with a high-precision referee, not by iterating longer.
- [field] Sweep a law's inputs to their tails before the gate. The forcing goes as 1/sin(pitch) and the pitch's
  draw has a clip at 1°: two of the suite's 240 galaxies and twenty of 600 swept seeds sat there. A 300-seed
  sweep per template is a minute's work and belongs in the builder's brief.
- [field] A field sampled at cell centres keeps a ring's total only on grids commensurate with the solver's own
  cells. Publish the exact mean of the interpolant over each cell: the total holds on every grid with no
  division, and the point function stays for whoever reads a point.
- [audit] "Bit-identical across the change" is the right assertion where the old criterion decided and too
  strong where rounding did: four rings whose old acceptance was a chance landing inside the floor moved by
  2e-15. Assert identity where it is owed and a bound where it is not, and say which is which before the run.
- [audit] A check's definition with a tie in it will be read the kindest way by whoever builds it first (the
  width against the "strongest mode", tied on 52 of 53 rings). Fix the definition before the number is read;
  if it was read first, print every reading beside the one kept.
- [audit] A gate cannot see an invariant its handoff does not show: G2 defined a row that reads a composed
  field, which I3's test forbids. Before a builder is briefed, hold every new row, check and field against the
  tested invariants, and put the conflict back to the same gate agent, resumed: a narrow follow-up took seconds.
- [close] A paused sitting can still commit. The earlier sitting's reader and its clone check finished after its
  BRIEF was written, and it committed both onto the branch while this sitting was already re-running them. On
  resuming, fetch and read the branch's log again after the first few minutes, and before repeating owed work.
- [infra] `grep -r` from the repository's root walks `node_modules` and every agent worktree (two minutes): use
  the search tool with a glob, or name the directories.

## From S58 (the bar; an Opus lead, two readers, a model builder in two passes, a viewer builder, a reviewer, Fable at a conditional gate)

- [all] A phase's text can stop in three places at once, and an hour's probe finds them before any build: here
  every stability criterion read on the two templates (both barred, one of them wrongly), candidate bodies set
  beside the two sourced numbers they were to meet, and the plan's sentence about the gas set beside the last
  gate's ruling. Put the stops to the gate together, with the numbers, not one at a time after a builder trips.
- [field] When two sourced numbers describe one thing (a bar's light share and its m = 2 maximum), rule which is
  the input and which the check before building; say what the identity is *of* (the bar part, not the composed
  field), or the gate's own assertion fails on a correct build.
- [audit] A prediction must be computed on the quantity the ruling uses. The lead's probe took the checkpoint-4
  stellar surface density, the ruling the checkpoint-1 disc, and the predicted share failed by a twelfth. Anchor
  the probe to the ruling's inputs the moment the ruling names them.
- [field] When a field gains structure, list its readers in the handoff. The gas contrast gained lanes of an
  unsourced width, and star formation, which reads it through unchanged code, rode them: 90 % of a ring's star
  formation in a tenth of its cells. The reviewer found it; the builder's re-pins had called it "another draw".
- [field] Removing a taper exposes what it hid. An unbarred galaxy's inner rings met the gas response's full
  forcing for the first time: sweep the corners of the controls' ranges (three values each, both pins), not only
  seeds, and count exact zeros as a finding.
- [api] A measured class enters a template as a pin, an input that is neither a control nor a seed, refused as a
  request's own parameter. Then check that the viewer names its template: it sent the template's inputs laid out
  one by one, and the pin would never have reached a run.
- [close] The next session's blind readers can run during the closing suite: they touch nothing. Have each save
  its note to the scratchpad itself (a subagent's transcript file may be empty), under a name that is not
  "report" (the harness refuses a subagent's report file).
- [close] The same gate agent, resumed across two sessions, carried one ruling into the next: it applied its own
  item on the bar's frame and found that the shocked branch the plan had deferred to the bar is not the bar's
  instrument either. A fresh agent would have had to be told.

## From S59 (pitch along an arm, the templates' pins; an Opus lead, one reader, a model builder in three passes, three re-pin builders, a viewer builder, a reviewer in two passes, Fable at a conditional gate and three follow-ups)

- [all] A phase's gate can be unmeetable by the representation, and hand arithmetic on the reading's own table
  shows it before any build: four measured arms at one azimuth need three different pitches of a common winding.
  Ask of every gate "can the model's variables hold what this asserts?" before asking how to build it.
- [audit] A check needs its null before it gets a verdict. The distance of five measured arms from the nearest
  crest read 1.5 widths; with the Sun rotated through every azimuth half the rotations read one width or less.
  Compute what the statistic reads on a galaxy that is not the target the day the statistic is defined.
- [field] A spread measured as an angle is not an absolute spread at every angle. Ten degrees about a 13° pitch
  reverses one segment in eleven and made the default template the 999th winding of 1000; the same source's
  relative form does neither. Read a scatter's own scaling, and test a draw at the floor and the ceiling of what
  it is added to, and where the default seed falls in its own distribution.
- [catalogue] A reader that interpolates a table between rings reads the grid, not the law. Where a field holds
  two frames (arms that wind, a bar's footprint that does not) no interpolation of one row serves both: evaluate
  the law at the point from each ring's own inputs, and normalise where the point is.
- [field] The law of a mean is not the mean of the law. "Equal at every grid cell to rounding" failed at the
  cells an edge crosses; say of two objects that must agree which argument each is the law of, before the gate
  is written.
- [infra] A change of interface in a late pass costs every older test file: give the re-pins to builders of
  their own from the start, with disjoint file lists, the model final before they begin, and the old value in
  every moved pin's comment. A builder who also re-pins runs out of room.
- [api] A new kind of published thing needs its own kind. The winding's rows went in as object columns and the
  viewer saw a catalogue before the stars; a table is a closed list of its own that no catalogue rule sees.
- [viewer] When the model's wire format grows a case (a pin that is a number), read the client's parser before
  taking pictures: it refused the whole payload, and its unit tests passed on a fixture from the session before.
- [close] Look at the frames and explain each new thing from the model's own numbers (which segment, which rings)
  before calling it an artefact or a feature; a streak beside a nucleus was a reversed segment three rings wide.
- [close] The gate agent resumed four times in one session answered each follow-up in under a minute with nothing
  re-read. Record its slips as read (a factor inverted, "most rings" that was 21 of 53): the record is what was
  measured, not what was predicted.
- [audit] A cost put to a gate is read on the model's own instrument against the session's start, by the lead.
  The builder's "+6–15 %" was an API reading against the pass before; the catalogue cost 2.3 times, and two
  timing tests that state its structure had become coin-flips. Run the cost instrument and the timing tests
  whenever a reader changes, before the reviewer and before the gate hears a number.

## From S61 (the clustered censuses; a Fable lead on the owner's word, five Opus builders, a probe, a reviewer)

- [field] A placement rule bounds the correlation a field can carry. The field alone met its statistic to the
  digits; placed along an arc at a fixed radius the census read −0.18 of a −0.64 slope, in a ±190 pc window −0.41,
  in the whole cell −0.63. Probe the placement variants on the finished census before a ruling names one, and
  rule on the probe (the first ruling here named the arc, and was amended on the builder's numbers).
- [field] The only honest control is the census's own law realised again with the field off. The literal
  control - the same census under other seeds with the field kept - reads 1 at every scale because data and
  control share the clumps; a probe against it would have passed any field.
- [audit] A declared bound is measured over the whole disc, not a sample, and declared as a distribution: "up to
  about 0.06 dex" was the 90th percentile and the maximum was 1.26 dex at the disc's edge, where the gas
  metallicity falls 1.7 dex in a kilopc; the reviewer found it with one histogram.
- [field] Conserving a count per cell cuts a field's power at the cell's scale and digs a trough beyond it: the
  census reads 1.97 where the field reads 2.43 at 47.5 pc and 0.94 at 158 pc. Predict a placed field's
  correlation from the placement, not from the field; a prediction read before it is judged is still the record.
- [catalogue] A ring-first draw that keeps the ring's objects the same on and off makes every "census statistic"
  exception disappear at once (fourteen entries, six of them a few units in the last place apart by the order of
  summation) - and moves every layer-off pin once. Do all the censuses in one session, each builder its own
  files, and re-pin old beside new; the review's one missing "was" was found by sampling.
- [infra] Rebase a builder onto the session branch and fast-forward; cherry-pick only when the branch has not
  moved under it. Two builders editing one test file's bookkeeping block is one conflict per builder, resolved
  by the later one. Builders share the session scratchpad: give each a sub-folder (two collided on `cost.py`).
- [close] At most two agents at once, one heavy, none started past 50 % of the 5-hour window, the meter read
  before every spawn; a first full suite in the background during a dead window costs no agent tokens and
  shows the failures early.

## From S62 (the gas fluctuation field and the spurs; a Fable lead on the owner's word, two Opus readers, two builders, a fix pass, a reviewer)

- [field] A derived spacing is read on the model's own inputs before it is ruled: ten Jeans lengths of the ridge
  is M51's 300 pc at a dust lane's 100-300 Msun/pc^2 and 5-7 kpc on a Milky Way template whose gas crest is 1.1-1.55
  of the ring mean. The builder's probe at three radii, before any code, turned the brief's expectation into the
  record; the factor was not changed for the picture.
- [field] Value noise carries an octave's power near four times its lattice scale. A mapping of octaves to the
  disc's thickness by the lattice scale alone put every octave below the break beyond 5 kpc and the realised break
  at 355-515 pc on every ring; the measured mapping (an octave is below when 4x its scale lies under pi h) lands
  within an octave of the target. Measure a noise's own roll-off before a rule names a scale.
- [field] A synthetic field needs a sound speed for the phase it stands for. The model had one dispersion standing
  for every phase (M = 1, a width of 0.11, "a field standing for nothing"); the cold neutral medium's temperature
  was fetched and read from the source, not recalled, and its about says what fraction it covers.
- [infra] Two builders in one session own disjoint files and the later one rebases; the bookkeeping tests
  (test_layer, test_graph, test_fielddoc, test_pieces' lists) are resolved once by whoever knows both builds, and
  a fix pass re-pins what the composition moved with the cause beside each number.
- [close] A builder waiting on its own background test runs can cycle for an hour without a report (five
  notifications, 470k tokens): brief every builder never to leave a run in the background at the hand-back, and
  ask for the hand-back the moment it stalls.
- [audit] A stage that composes a narrow feature into a published field (a 60 pc spur into 75 pc cells) moves
  every "cell mean against its centre" pin by orders of magnitude; the by-hand derivations then read the law
  without the feature, and the published field is checked as the feature composed on the law - the identity, not a
  tolerance.

## From S63 (light by age in the field; a Fable lead on the owner's word, two Opus builders, a reviewer)

- [api] Two gate clauses can contradict each other through a non-linearity nobody wrote down: "each part through
  the curves on its own" and "summing to the total to rounding" fail together because the spectrum join adjusts
  the band points in twelve multiplicative passes. The builder's closure probe before any code found it; the
  ruling kept the total, scaled each part by the ring's closure factor and recorded the factor.
- [viewer] A viewer builder can build against the wire contract before the route exists: name the arrays, their
  shapes and the placing weights in the ruling, and the two builders run in parallel; the viewer stood in with
  the whole `stars` until the header carried the parts, and the first real run closed on the wire to 1e-7.
- [close] The picture moved for the first time in the third build: the young light placed by the gas contrast's
  law lifts the arm-over-interarm blue from 1.41 to 1.62 against the goal's 1.83. Say so at the close in the
  owner's own yardstick, before the numbers.

## From S64 (the censuses at whole-galaxy scale; a Fable lead on the owner's word, an Opus probe, four builders, a reviewer)

- [viewer] A face-on raster of a three-dimensional census streaks an inclined view: the clouds smeared through the
  whole 477 pc layer of `ngc_4414` as vertical streaks until each texel carried the clouds' mean height and a
  half-thickness, and a texel holding clouds far apart in height still draws one tall slab (#169). Carry the height
  and the thickness per texel, and look at the inclined frame before the face-on one.
- [api] Where a redistribution subtracts a realisation from an expectation it goes negative: the knots' Hα (a heavy-tailed
  draw) exceeded the field's HII Hα in 22 % of level-0 cells and 10 of 26 lit rings, and a remainder clipped at
  zero lost 4.7 % a ring on the Milky Way, 25.5 % on `ngc_4414`, 32 % a cell. Scale the expectation by the undrawn SHARE of the realisation (1 - D_c / K_c), which is in [0, 1] and exact at both ends.

## From S65 (the zoomed-in point layer; a Fable lead on the owner's word, an Opus probe, a builder, a reviewer)

- [viewer] A sampled catalogue is not a point layer: the plan's level-k sample carried at most 9.4e-4 of the light in
  view, and its luminosity function fell to 0.14 of the bright catalogue's at 10³ L☉ (#171), so drawn as points it
  would have lied by the sampling fraction and by the missing evolved stars. A point's light must be complete above
  a threshold; measure the sample's luminosity function against the complete one before drawing it.
- [viewer] A budget over "the cells in view" must weight each cell by the share of its layer the frustum sees: at a
  0.6 kpc standoff the frustum cut by a ±3 kpc slab is a cone 3 kpc wide at its base, a 0.5 kpc view met 260 / 1 430
  level-2 cells, and the unweighted budget put the threshold at 10⁴ L☉ (~40 points on a grey field); weighted by the
  stellar layer the frustum sees, 1 260 L☉ and 1 400 points.

## From S66 (the layer in the viewer; a Fable lead on the owner's standing order, an Opus probe, two builders, a reviewer)

- [viewer] State a shader's precision gate per part. Integer hashes and float32 primitives can be held to the bit
  (the noise's twin matched `vectors.json`'s float32 column exactly, on the GPU within 5.5e-7); a composed field's
  geometry only to float32's ulp at the disc's radius (1.9e-6 kpc at 26 kpc is 4e-4 on g by itself). GLSL ES states
  no precision for sin, cos or atan: atan put the GPU's g 5.4e-2 off float64 at 24 kpc, a rotation by the same angle
  1.73e-3. Prefer a rotation to atan, and write `fract` where the driver would contract a*b - c.
- [viewer] A per-cell unit mean on a lattice is a sampling tolerance on the frame's pixels (the dust's column per
  level-0 ring 1.2e-2 on 39 pc pixels, the clustered light 4.4e-2), and a modulated column transmits more light than
  its mean (Jensen: +2.4 % at R_SUN face-on, +24 % on ring 1). Hold the column, not the light, and predict the
  light's move before the capture (the layered ratio fell 0.97191 → 0.96265, as predicted).
- [viewer] "Per pixel" in a march is per sub-step only when the field has a vertical structure to read: measure how
  the field varies along a ray inside the layer before choosing the evaluation point. A face-on column map read per
  sub-step through a 356 pc layer drew every 47-190 pc clump as a pillar, smeared into streaks on inclined rays; read
  once at the midplane crossing, a thin screen, the streaks went. Look at an inclined frame before ruling the read.

## From S67 (the display defaults, the instrument, the goal captures; an Opus lead, Opus agents, the owner at the tuning panel)

- [viewer] React's StrictMode development build runs a `useMemo` twice and keeps one result: a ref filled inside the
  memo can hold the discarded object. The bloom sliders moved a pass in the composer React threw away, so the owner saw
  no change at any strength. Never keep a ref filled inside `useMemo`; read the object from what actually renders.
- [viewer] `import data from "./x.json" with { type: "json" }` lets Playwright's e2e import the app's own modules
  (`filters.ts`, so the spec could import `tuning.ts`) where a bare JSON import fails under Node's loader. Use the
  attribute in any module the e2e reads.
- [infra] The desktop app stops preview servers after about an hour. Run the owner's servers (:8017, :5173) in their
  Terminal panel, not as an agent's preview, or the owner's tab goes dead mid-session.
- [viewer] Display-tuning defaults move display pins: each paste of the owner's defaults re-pinned the physics-only
  ratio and moved every capture. A gate that tests the drawing runs at the plain display defaults, set before the page
  loads (`addInitScript`), so the look can change without the gate moving.
- [viewer] The march is not converged at 48 steps even face-on: halving the Milky Way's steps from 96 brightened its
  frame by about 4 % and saved no measurable GPU time. "Steps barely matter face-on" was wrong; measure the frame's
  sum at both step counts before cutting steps.
- [viewer] A black-blob look was traced to the model's inputs twice: an unsourced cloud layer height (0.5 of the thin
  disc's, |z| to 1.95 kpc) and one fixed Σ_GMC (clouds to 270 pc). Measure the model's published inputs to the drawing
  (heights, sizes, columns) before changing the renderer.
- [viewer] A draft-and-shown design is not whole until the swap is (S68): the loaders, each keyed on the shown query,
  swapped one by one and drew the new galaxy's stars over the old one's light for six seconds under the stale mark.
  Hold every answer until the last loader has answered and publish them in one tick; measure the swap by resource
  timings or a frame sum, never by the mark alone.
- [viewer] A slider's position is not its value (S68): `fromSlider(toSlider(v))` rounds to four figures, so a control
  moved and put back read dirty. A position equal to the shown value's position snaps to the shown value exactly.
- [close] A detached `verify_clone` dies with the session that started it (S67 → S68: the log was empty). Read the log
  before the session ends, or the next BRIEF says in words that the check is owed.
- [close] The register's count is pinned twice in `tests/test_audit.py` (the tuple and the carried row's literal), not in
  `test_progress` alone: S68's close re-ran the wrong tests and its `verify_clone` failed six hours later on that line.
  Re-pin both in the commit that opens the debts and re-run `tests/test_audit.py -k register`.
- [audit] A declared bound is a bound only if it was measured over the population (S69, Audit V): three of the layer's
  "at most" numbers came from ten sampled feet, cells or clouds and were exceeded by a quarter to tenfold on the whole
  set. Write "measured over N" (D117) and let the test that cites the number hold the population.
- [audit] A reader blind to the decisions finds what the decisions hide (S69): the register's drift (a closer whose
  session had passed, a deleted test file still cited, a trigger that had fired) was invisible to the sessions that
  wrote the entries and plain to one that read only the code. Keep the audit's readers blind, and give the register
  pass to one of them every build.
- [catalogue] The measurement that finds a defect is the one the build never made (S70): the clouds' drawn ring
  against their binned ring disagreed for 4.3 % of them because `invert_cdf`'s table began one grid point outside the
  ring, and no on/off test could see it - both paths agreed with each other. When a declaration states a bound, the
  test that cites it holds the population, not a sample, and compares the two sides of every "ring" it names.
- [audit] A reviewer who breaks the test is worth the builder who writes it (S70): the per-object invariant passed its
  author's own break and still let a reversed cluster index through until a reviewer tried a different column. Every
  invariant test gets an independent break before it is trusted.
- [close] A builder's "measured" number is re-measured by the next builder who touches it (S70: the arm pieces' power
  share 0.47 could not be reproduced; 0.569 stands). A number two agents disagree on is the lead's to settle before it
  is pinned, with both measurements in the record.

## From S72 (the template bundles; a Fable lead on the owner's word, an Opus probe, a builder, a reviewer)

- [api] A body that records what the server happened to do is not a function of the request: every binary header
  wrote `"stages": list(ran)`, so a cold answer and its warm repeat differed in bytes and no cache could hold the
  answer. The record of what ran belongs on the transport (`X-Galaxy-Stages`); the body says what the answer needs
  (the stage closure). Before adding a field to a published body, ask whether two requests with the same meaning
  could write it differently.
- [api] A key over a request's spelling is the viewer's spelling: the browser sends its full input vector in
  JavaScript's number form, in its own parameter order, with `layer` omitted when on. Key a cache on what the server
  parses (the resolved inputs, the layer's bool, the route's own parameters) and reproduce the viewer's strings only
  where a body echoes them - and measure which parameters a body echoes before writing the reason down (the reviewer
  found the headers echo parsed floats, not the raw strings the docstring claimed).
- [close] A gate's instrument is tested by the gate: the first picture run with a bundle mounted failed on the
  instrument (the e2e runner emptied the directory the source log was in), the second on a stale count in the
  pytest wrapper that no close since S66 had run through pytest. Run the whole file the gate will run, not the one
  test, before calling the mechanism at fault.
- [infra] Every byte under `model/galaxy` is in the bundle's hash, including the server's own entry point: a one-line
  comment in `__main__.py` invalidated 285 MB of bundles twice in one session. That is D3 as written and the right
  default; it means the export is part of every image build, never a cached artefact, and a close that touches
  `model/` re-exports before it re-runs the picture opt-in.

## From S73 (the bundles' three debts; a Fable lead on the owner's word, two Opus builders, a walker, a reviewer)

- [api] A galaxy-wide table on a per-window answer is paid once per window: the layer's three tables rode on every
  windowed render (125 KB over 280 B of payload) because V7 put them where the first reader looked. Publish what is
  a function of the galaxy alone on a route of its own, keyed as every input route is, and let the per-window answer
  name it; measure the residue (the abouts and the per-ring tables, 26 KB here) and record it rather than chase it.
- [viewer] Two loaders for one picture need a pairing rule, not a null: the first `/api/layer` build drew nothing
  between the two answers (4-5 s cold) where S68's swap had kept the old galaxy on screen. Keep the last matched pair
  drawn until a new pair matches, and pair on everything that names a galaxy (model, template, layer, inputs: pins
  are not inputs, and a template's pins change its tables).
- [api] A fix of a 500 is reviewed as the class, not the shape: #201 named two; the reviewer's sweep of forty shapes
  found a third class (a negative seed, a 500 only on the routes whose stages read it) and a defect in the lead's own
  HEAD guard (the 500's bytes rebound the HEAD/GET switch and broke keep-alive). A guard's test drives the failure
  through the socket it guards.
- [close] A walk is the proof that a plan reproduces a viewer, in both directions: the forward check (every logged
  request planned) passed at S72 with 35 requests; S73's 171 found the plan already right and turned the check round
  (every planned entry logged, but a named list), so a plan that drifts fails loudly instead of missing silently.

## From S71's close (the owner's five answers; a Fable lead, one Opus builder)

- [viewer] A display fix is settled by the audit's own settle test, run, not by the fix's success: F-4-1's circle at
  4.72 kpc survived the clouds' extinction switch (15.5 % -> 15.8 %), which separated the display half (fixed) from
  the model half (the diffuse share one number per level-0 ring, #202). Run the settle test the audit wrote before
  calling a finding closed, and open the half it leaves.
- [close] A branch merged "as built" on the owner's word is still built and tested before the merge (dotnet build
  and test: 69 passed), and what was NOT done is written in the row (not run against the live model, not read against
  the plan) with the review scheduled as its own row - the merge records the state, the review earns the tick.

## From S74 (the gateway's review; a Fable lead, an Opus reviewer blind to the README, a runner, a builder)

- [infra] A cache keyed on "the content hash" is keyed on whichever hash the builder found first: the gateway took
  `api` and `viewer` from `/api/version` because those were the keys when it was built, and S72's `model` - the one
  every answer depends on - never reached it. A key-builder test that asserts "a hash is in the key" proves nothing;
  it asserts WHICH hash, and that the others do not move it. When a hash's meaning changes (D235), grep every reader.
- [infra] A rule enforced on a route the client never calls is not enforced: the one-generate-at-a-time limiter sat
  behind `POST /jobs` while the unchanged viewer sent its generates through the proxy. Measure the client's real path
  before crediting a limit, and put the limit where the traffic is.
- [close] Review a merged-as-built branch in three readings: the code blind to its README (what it does), the runner
  against the live model (what it does under load and across a redeploy), then the README against both (what it
  claims). The README's seven false claims were invisible to any one reading alone.
- [infra] A resilience handler's defaults retry what must never be retried: a model route that times out keeps
  computing on the server, so the retry doubles the work. Expensive, idempotent-looking computations get one attempt
  and a total timeout equal to the attempt's.

## From S75 (W4, the deployment prepared; a Fable lead, an Opus builder in two passes, an Opus reviewer)

- [infra] The CLI's cached account is not the subscription's state: `az account show` said Enabled while a live read
  (`az rest` on the subscription) said Disabled with a free trial's spending limit on, and `deployment group validate`
  named it (ReadOnlyDisabledSubscription). Read the live state before planning anything that writes to a cloud, and
  make the deploy script do the same first.
- [infra] A gate the machine cannot run moves to where it can: with no Docker here, the image checks (the bundles' hash
  against the live model's, the landing from the bundles, the pin's hit and its 503) run in the workflow before the
  push, and what is pushed is the tested image itself (tag and push), never a rebuild that a cache miss could change.
- [infra] A cache that lives in a replica dies with it: a scale-to-zero gateway's output cache is empty at every cold
  start, so "the landing from the bundles with the model at zero" holds only while a gateway replica is warm. A pin
  saves the hash read, not the answers; say which a mechanism saves before crediting it with a gate.
- [infra] A recreate rule in a deploy script is read twice: once for the case it is meant for (the suspended
  environment) and once for every later run (a bad image leaving an app Failed would have deleted the environment and
  changed the public URL). Automatic deletion only for a state the template cannot change; everything else a switch.
- [close] An infrastructure review with neither Docker nor Azure still earned its turn by reading: a recreate test that
  could never fire, a probe comment with the wrong reason, a vacuous "the log did not grow" check, a push that was a
  second build. Review the files against the plan and the gateway's own account, not against the builder's report.

## From S76 (W5, smoothness measured locally; a Fable lead, one Opus builder in two passes, an Opus reader)

- [viewer] An instrument's own delay is not the user's wait: the picture test's "ready" is a 1.5 s network quiet plus
  three still probes, so a probe that reports settle's completion time reads every step ~2 s long. Decide THAT the
  view is ready by the instrument's criteria and report WHEN it became ready by the first probe of the final still
  run, and state the probe's resolution.
- [viewer] "Warm" is a property of the browser as much as of the servers: Chromium's GPU process keeps compiled
  programs across contexts of one browser, so the first paint in a fresh browser read 10.3 s against 4.2 s in the
  same browser's later runs, in every server state. A cold measurement needs a fresh browser per run; a returning
  visitor's number is the warm row, a new visitor's the cold one.
- [viewer] A split before a fix: the probe recorded, per step, the union of `/api` in-flight time against the client's
  own work after the last answer, and the main thread's long tasks. The table said the client owned every warm step
  and the model owned one cold step, and a CPU profile then named the functions; the fixes were ordered by those
  numbers, not by where the plan expected the cost to be.
- [api] A 400's wording can be the machine's: the deep-JSON case says "nested too deeply" here because Python 3.14
  overflows a 2 MB main-thread stack inside `json.loads`, and "curve 0 is not an object" on an 8 MB stack that parses
  all 100 000 levels. The deployed image is Linux and answers as the runner does. Cap the depth at the parse so the
  answer is the code's, not the stack's.
- [close] A red CI is a finding whoever finds it: the `ci` workflow had failed on every push for four weeks, taking
  four hours each, and the specs had not run on the runner in that time, with nothing in the record saying so. At
  every open read the workflow's last conclusion beside the branch's; a machine check nobody reads is none.
- [viewer] An instrument loads what it measures: a frame-sum readback every 50 ms took 20–60 % of the page's
  main thread, so every "after" was late by a share of the probe's own cost and a fix's gain blurred by it.
  Probe at the coarsest interval the question allows, report the ready instant as a bracket, and print the
  instrument's duty cycle beside the table; a number taken beside a running suite is a different machine's.

## From S77 (#206, the `ci` workflow green again; a Fable lead, one Opus builder in a worktree beside S76's suite)

- [infra] A pin is this machine's, and a tolerance is not the answer to another machine's ulp: mark the bit-exact
  tests as what they are (`machine_pinned`) and skip them where the machine differs, so B5 holds here and CI stays a
  check of everything else. Mark the parameter that fails, not the test, so the legs that pass keep running.
- [api] Read a request's depth before the parser does: a cap counted without a stack answers the same on a 2 MB and
  an 8 MB stack. The platform's limit was the answer's wording until the code owned it.
- [close] A suite that takes four hours on the runner does not belong on every push: run it where the record changes
  (`main`, nightly, on dispatch) and a fast subset of the contracts everywhere else, so the green is read, not waited
  for. A red workflow nobody reads is the same as none (S76's finding, the lesson's other half).
- [infra] Count what you claim: #206 said "eighteen" and listed seventeen; the collection under the mark (19 cases,
  one of them #207's) is the number of record, not the prose's.

## From S78 (T29, the landing inside ruling 10's bound; a Fable lead, three Opus builders in worktrees and an Opus profiler)

- [viewer] A constant loop bound is an invitation to unroll: ANGLE marks no loop `[loop]`, so Direct3D's compiler unrolled
  the march's 96 steps (each with 8 sub-samples and 20 pieces) and the program took 6.8 s to link — the whole of a first
  visit's landing. A uniform bound compiled in 0.8 s at every step count, marched at the same speed per frame (0.985–1.001
  of the old, nine captures) and drew the same bytes. Measure the compile per variant of the text before pinning a
  shader, and keep the instrument (`npm run compile`).
- [viewer] A memo keyed on a value that arrives later is built twice: the clouds' raster keyed on the drawn render's
  layer height, null until `/api/layer` answered, so every landing rasterised the census once at the wrong shape and once
  at its own — and the first build's long task held the render's body unread, which D240 read as "1.5 s of transfer".
  Gate a derived value on every input being of one run, and attribute a wait to the main thread before the wire.
- [viewer] Hoist what depends on the inner index out of the outer loop: 71 % of the raster's time was `cos` and `sin` of a
  value that changed only with the inner loop, recomputed per outer iteration. The hoist is the same expression, so the
  bits are the same — prove it with the old loop kept verbatim in the test as the reference.
- [viewer] A settle is for the user's moves; a loader's first key has none before it: three loaders in a chain each
  waited the whole 350 ms on mount. But a loader keyed on the view can mount while the view moves, and asked at once its
  first key is a frame of the drag: the picture walk's request log (every request, before and after) found two keys
  no settled view makes, and the rule was narrowed to loaders not keyed on the view. Log the requests of a fixed walk
  before and after any change to when a loader asks.
- [viewer] A single GPU timer sample after a pause reads the clock state, not the shader: the same march read 5 and 50 ms
  on one thumbnail across pages, and a one-sample "regression" of 227 → 259 ms vanished when the GPU was kept busy
  (a nudge every animation frame, the first readings dropped: ±1 %). `frames.json`'s `gpu_ms` is a first march after a
  settle; the march probe (`npm run march`) is the per-frame cost.
- [close] Two sessions open on one day both take "the next number": write the claim into the shared notes at the open,
  and let the later merge renumber (the #207 session's note and this one's settled D242 / #208 for S78 by that rule).

## From S79 (#207, the arm count's continuity test read on the runner's draw; a side session beside S78)

- [infra] Two floats that agree to the bit on one machine are two on another: a test that reads "one point" off the
  equality of two computed values (a kink's two ends, a probe that must not cross a break) is a machine pin in disguise,
  and so is the midpoint between two breaks that another machine splits. Read identity — which chain, which column,
  which row of the pin — and compare a float only with the bits it was made from.
- [field] A fixed threshold on a continuous quantity is a slope nobody derived: "a part in 1e10 moves the count by
  under 1e-6" assumed a rate under 1e4 per unit ln R, and a piece of 0.01 degrees runs 5 600 of arc per unit ln R, so
  its taper enters a ring within parsecs. Derive the bound from the mechanism's own rate — it was a hundred times
  tighter where the assumption held and right where it did not — and record what the rate itself implies (#209).
- [audit] A failing assert names its constant: the runner's log said `< 1e-05`, the midpoint's bound, and the entry
  said "the first assert". Read the message's number before writing which claim failed; the two readings point at
  different mechanisms.

## From S80 (#208's remedies a and c; a Fable lead, one Opus builder in a worktree)

- [viewer] A head start pays where the answers take time, not where they are already in before the work that waits on
  them: on localhost the field's loads asked 0.6 s earlier moved the warm landing by nothing (the compile and the mesh
  are the path) and the cold first paints by ~0.6 s quiet (0.14–0.29 s beside the suite). Measure the mechanism on the wire it is for — the deployed probe,
  #204 — and say in the entry which wire the estimate was made for (D242's "~0.3 s" was the chain's, not the landing's).
- [viewer] A request count on a walk is the walk's: the 39 "extra" requests R3 seemed to add were the default landing's
  own loads, sent because the specs press the next template inside the settle R3 removed. Read the keys (which loader,
  which galaxy) before building a deferral for them; the number closed by measurement, not by code.
- [close] A probe run beside the suite is attributed by its own instrument — n = 10 medians, the critical path's
  timeline — never by run 1: the single fresh-browser readings went 1.58 → 2.08 s on a change the medians put within
  30 ms.
- [close] A gate costs what it costs only where it can see the change: two full-suite runs, nine to eleven hours in
  series, on a frontend change the model's 1 700 tests cannot reach, with CI running the same suite on `main` in
  parallel for nothing. The owner asked whether it was necessary; it was not, and the rule is now C7's (D245): the
  close's gate is the change's.

## From S81 (the viewer batch; a Fable lead, one Opus builder in a worktree)

- [viewer] Time the premise on the build the users get before building the remedy: D242's 0.35 s for the mesh was a
  profiled, unminified build's, and the production build's memo is 60 ms. A brief that carries a number from an entry
  should say which build measured it; the builder's marks on the production build are the first act, and a remedy
  whose premise shrinks is reported as such, not built silently.
- [viewer] An instrument measures what the viewer does, so a change the instrument is for may need the instrument
  changed: the march probe nudges the camera every frame and so reads the moving cap by default once T14 is in;
  `GALAXYGEN_MARCH_TUNING` makes the full cap and any panel value measurable from the probe. Record both caps in the
  entry, with which one the probe read.
- [close] Under D245 / D246 the viewer batch closed in minutes after the builder: cherry-pick, the four gates (~15
  min), the docs tests, the merge. The suite's hours belong to the model's batches, where the owner starts them.

## From S82 (BUILD_V row 82, S68's viewer debts and the zoom's seams; a Fable lead, two Opus builders in worktrees)

- [close] **`git status` clean is not "byte for byte".** The picture test compares within a tolerance and rewrites nothing on a
  pass, so a clean tree after it says only that no capture was rewritten. The spec prints a verdict per capture; the
  lead's `-q` run swallowed it, and builder B's full log showed `ngc_4414-zoom` has not been the committed bytes since
  some session after S70 (#210). From now the close's picture gate reads the verdict lines (run the spec's output into
  the log, grep "byte for byte" and "not the committed") and the decision says which captures were which.
- [close] **Read the brief's premise against the captures before promising a frame change.** The brief told builder B the zoom
  frames would change under #178 (i); they are taken in RGB, where the instrument's image is not drawn, so none moved.
  The builder checked and said so; the lead should have read `captures.json` first.
- [viewer] **A follow-up to a builder goes to the same agent, with the files it may touch named again.** Builder A's tuning
  split (#188's follow-up) and builder B's PSF hook both edit `GalaxyTab.tsx`'s `physical` line; the cherry-pick
  conflicted once and was resolved by hand (`usePhysicalPsf(…, look.spikes)`). When two builders are told to stay out of
  a file's logic, the lead still merges that file: expect one conflict per shared line and resolve it before the gates.
- [close] **A builder's branch cut before a sibling's commits is reset onto the session branch for its next item**, not
  rebased: its commits are already cherry-picked, so `git checkout -B <new> session-NN` in its worktree is the whole
  move, and the brief says where it starts.
- [infra] **The picture test's port is one builder's at a time.** Builder A's picture server held 8019 (`reuseExistingServer`)
  when builder B first checked; B waited and checked the port before each run. Two builders with picture gates in the
  same hour need the lead to say who runs when, or a second port in the spec.
- [viewer] **A ruling that arrives mid-session goes to the builder with the files, as a third item on a new branch** (#172 to
  builder B after its two), with the owner's words quoted in the brief — "keep the current modes around" became a
  per-template switch with the ruled behaviour as its default, the viewer's direction (display choices as sliders).
- [infra] **The Bash tool's heredoc rewrites a doubled backslash**: a Python patch script written through `cat <<'EOF'` with
  `"\\n"` in it reached the disk as `"\n"` and its anchor never matched. Scripts with backslashes go through the Write
  tool (galaxygen-machine-environment, again).

## From S83 (BUILD_V row 83, robustness and comparison; a Fable lead, two Opus builders in worktrees)

- [close] **A viewer item can reach the model's tests through data the tests read.** The JWST set is viewer data
  (`instruments.json`), but `tests/test_render.py` holds the model's response tables to every set it finds there, so
  the new set fails two of them and needs a pin in a third. Under D246 a pin is the owner's: the item is built and
  held on its branch, not merged, and the register names what the owner decides (#211). Before briefing a new filter
  set, grep the tests for the file they read.
- [viewer] **Read what three.js already rebuilds before writing a rebuild.** On a context restore three re-uploads
  every texture that keeps its pixels and remakes every framebuffer when bound; the viewer owes only what three cannot
  know - its once-drawn targets, its raw GL queries, its own extensions. The builder pinned three's behaviour in a
  vitest case against r186's source, so the division is a fact of the record, not an assumption.
- [viewer] **The black picture had a cause the test found by removal.** Without the re-march the frame after a restore
  sums to a few hundred - the march's target made again, empty - which is the owner's "black stars regime". A test that
  fails when the remedy is taken out is the proof that the remedy is the cause's.
- [infra] **A builder's frame-time measurement while the other builder is on the GPU is a bound, not a number.** Builder B
  timed the two-pane view while builder A ran its PSF builds; the medians held at the display rate, which says enough
  for a comparison switch that is off in every capture, and no more.
- [close] **A brief's physical premise is the builder's to correct from the source, and the correction goes in the
  record.** The brief said 6.5 m flat to flat; the builder read Feinberg et al. 2023 and derived 6.628 m from the
  segments and gaps, stating the paper's own 6.575 / 6.64 m beside it. The decision carries the correction, not the brief.
- [infra] **Two builders' picture gates share one port in turn.** Builder A owned 8019 for the session; builder B ran
  its vitest and typechecks as it went and the picture gate last after checking the port was free. No collision this time.

## From S85 (BUILD_V row 85, the register pass; a Fable lead alone)

- [close] **A register pass reads the code before it reads the entry.** Five entries said "carried; S70 enters it" and
  S70 had entered them; Audit V's own pass struck #137 only. A grep per entry (the constant's about, the test's name)
  costs a minute and turns a carried item into a discharged one with its evidence line. Do it for every entry that
  names a session as its closer.
- [close] **"Permanent" has two meanings and the entry must say which.** A property of the model's scope is permanent
  as the model is; the frozen history's items are permanent while the owner's ruling 7 stands and re-open on their word.
  The pass writes "the owner's word re-opens it" into each of the second kind, so a later reader does not take a
  ruling for a law.
- [close] **Extract before you rule.** A script that lists each carried item with its origin and its "what closes it"
  (120 items in 64 KB) is what makes a one-session pass possible; the entries whose marker was missing were read in full
  from the file. The dispositions went into one table first, the counts checked against the register's own row, and the
  edits applied by one script - so the pins moved once, as BUILD_V's gate for the row says.
- [close] **A plan's order bends for a ruling only where nothing depends on the bent step.** S84 waited on BUILD_V's
  ruling 2; S85 depended on nothing S84 does, so it ran first and the decision says so. A step the next one builds on
  would have waited.

## From S84 (BUILD_V row 84, T17 the design system ported; an Opus lead, a Fable close)

- [viewer] **A chrome change is not capture-neutral if it changes a bar's height.** The picture spec sizes the window
  so the canvas is 1024 px square, so the top and bottom bars' heights are inside every capture's viewport — a
  fraction of a pixel in either one moves the canvas's aspect and every point in every frame, the phone layout the
  256 px thumbnails run at included. Keep the bars' heights exactly as they were, or treat the change as a re-capture
  with the reason for the owner.
- [viewer] **Bisect one capture against a build of the base before touching anything.** Every capture failing at
  once after a chrome commit looked like a renderer fault; one frame taken from an export of the base commit and of
  HEAD, served by Playwright's own web server, named the footer in about ten minutes and the fix was one kept
  button. Re-capturing on the first failure would have written the fault into the committed pictures.
- [viewer] **A component tested in node is a markup function plus pure behaviour.** The vitest environment is node, so
  a ported component renders to markup by react-dom/server and its keyboard behaviour is a pure function the test
  calls (`trappedFocus`, `tabKeyTarget`, `selectsRow`, `meterPercent`); the stylesheet is read as text and held to
  the tokens by a no-colour-literal check. No browser in the unit tests, and every component still has one.
- [close] **Rulings first, as the first commit.** The owner's five rulings went onto `session-84` as D252 before any
  code, with the register's one discharge and its pins in the same commit, so the row's builder started from a tree
  whose records already said what was ruled; S44's pattern, kept.

## From S86 (BUILD_V row 86, M1's first session: the arms and the bar; an Opus lead)

- [advanced] **Read the decision that superseded an entry before building its closer.** Two of M1's entries had been
  met at S60 and never struck: #139's mode phases were retired by D219 item 7 and #142's thickness factor was built by
  D219 item 5; both read as open work until D219's text was set beside them. Several more carried S57-S58 numbers
  the pieces had moved (#129's width, #138's spectrum). Measure today's model first; the register's numbers are a
  history.
- [advanced] **A table published beside a point function is the function's cell mean, or it is a second law.** The
  star formation table was the law at a cell's mean contrast while the census read the law at a point (#154); building
  it as the point reader's own sector means (renormalised round the ring) closed the gap from 0.6 to 3e-4 in a cell at
  0.8 s. The statistic that compared the reader at a cell's *centre* with the table then measured the function's own
  spread inside a cell - re-read what a test compares when the thing it compared changes.
- [close] **Stage a hunk on HEAD's text, never with a zero-context patch.** `git apply --cached --unidiff-zero` placed a
  register line by the new file's line number while an earlier hunk stayed unstaged, and it landed inside the next
  entry (df8767a, moved by f53987b). Building the index blob from `git show HEAD:` plus the block, anchored on the two
  lines before it, staged every later block where it belonged.
- [close] **Read an Edit's result before the commit that depends on it.** A script had rewritten GALAXY_INPUTS.md, the
  next Edit was refused ("modified since read"), and the commit went without the register line (7363de0, then
  0dc50e6). A replace that drops the line it anchors on is the same trap: count a marker (the S85 lines) before and
  after a batch of edits.
- [close] **The stage subset is hours, not minutes.** `tests/test_pieces.py` holds the 88-minute gate test, and a
  `timeout 3000` around the whole subset killed it at 50 minutes with no verdict. Run the subset's files as parallel
  processes, each with its own log and EXIT line, and the targeted tests per commit.
- [close] **The gate rules on the report's numbers, and moves the rows the same day.** Four of the lead's "proposed
  permanent" entries carried a measurement each (a crossing time in arm lifetimes, a forcing ratio with its parts, a
  realised power at three quantiles, a length no reader prints); ruling them at the close, with the summary rows and
  their pins moved in one script, kept the register and DECISIONS saying the same thing - a proposal left standing in
  the register is a ruling the next session has to find again.

## From S87 (BUILD_V row 87, M1's second session; an Opus lead)

- [audit] **"No constant was fitted on it" is not "no constant was derived on it".** S86 cleared #148's clock of B10
  by checking for constants fitted to rows; `MERGER_HEATING` was derived from the model's own secular heating (D128),
  which is a function of the stars' ages, so the clock moved its derivation 88.8 -> 90.62 (#212). Before a whole-model
  change, search for every constant whose derivation reads the model's output, not only those fitted to a row.
- [all] **A prediction that names one row misses the others: read the whole table on both sides first.** S86
  predicted row 2 leaving its window and it did, to the digit; row 6 entered its window (355.70 -> 345.09 pc) and a
  recorded miss went stale, which only the spec run showed. A two-clock probe that prints every acceptance row and
  flags each flip costs one minute and belongs before the prediction is written.
- [infra] **Measure every moved pin in one run, then judge in another.** A pytest plugin that records each failing
  `pytest.approx` (file:line, expected, obtained, tolerance) and lets the test go on lists every number a change
  moved, where a strict run stops at the first assert in each test; a script then re-pins the plain numbers with the
  reason. Never a verdict: the strict run after it is the gate, and plain asserts (verdicts, windows) still fail first.
- [close] **A test that states a verdict is re-stated, not re-numbered.** "Row 6 lands at 74, not 78", "row 2 is
  inside and the KS_NORM band straddles it", "the churn loses row 3", "the constant is its derivation": each became
  false on the new clock, and each was rewritten to what is true now with the old statement kept in its comment —
  the number-only re-pin cannot see them.
- [advanced] **A reading without the web is still a reading.** Set what the repository's readers already hold beside
  today's model before writing "the owner's reading": the pitch law's recalled 13 deg intercept sits 5-7 deg under
  every sample mean the readers hold (NGC 4414's "2.65 sigma" is 1.3-1.4 sigma against the samples), and DG16b's own
  flat profile moves the bar body's m = 2 peak 0.41 -> 0.68 a. Both are findings for the gate, not builds.
- [close] **The scratchpad outlives the session: name a session's files with its own prefix.** S87 wrote its #154
  commit message to `msg154.txt`, a name S86 had used in the same scratchpad; the Write was refused ("not read
  yet") and the `git commit -F` beside it in the same turn took S86's message (amended at once, d27c810). A refused
  Write is the sign of a stale file; `s87_`-prefixed names after that.
- [infra] **A test's record that is a plain assert is measured by a probe, not by the test.** The soft plugin sees
  only `pytest.approx`; the `EXPECTED_*` records of tests/test_pieces.py and the sweep's numbers in
  tests/test_gas_pattern.py stop at their first changed value, and the sweep alone is 42 minutes a pass. A script
  that imports the test module and calls its own helpers (`suite_gate`, `gate`, the disclosed check's lines) prints
  every reading at once; the strict run after it confirms. Splitting a file's node ids over six processes cut the
  pieces file from two hours to its longest test (83 min).
- [close] **Three model items committed one by one leave the heavy files red between them.** #148, #209 and #80 each
  moved test_gas_pattern, test_pieces and test_render; each item's commit re-pinned the files it ran and said which
  it left for the joint re-pin on the final model. That is honest but the branch is red at two commits: name the
  files left red in every such commit's message, and run the joint re-pin before anything is reported green.
- [close] **A bound read over on a changed model is the gate's to rule, not the builder's to loosen and not the owner's
  to be asked.** S87's lead held six as strict expected failures with the measurement in each mark; the close ruled
  them in one list on those numbers (a tolerance re-measured, a bound re-declared with its cause, a mechanism mended or
  held), as D234 did at S70, and kept for the owner only what moves a constant's value or a rule (rows 15-17's referent,
  #212). The owner's questions are the ones whose answer no measurement gives.

## From S88 (BUILD_V row 88, M1's close; an Opus lead)

- [infra] **pytest's `pythonpath` beats PYTHONPATH.** `pyproject.toml` sets `pythonpath = ["model"]`, which pytest puts
  first on `sys.path`, so a bisection that points PYTHONPATH at an older model tree and runs pytest runs today's model
  - two "pre-existing on main" verdicts were false until `-o pythonpath=<tree>` was passed too. A plain script honours
  PYTHONPATH; print `galaxy.__file__` in any probe that compares model states.
- [infra] **Measure every pin, plain asserts included, with a soft-assert plugin.** S87's softapprox sees only
  `pytest.approx`; a test whose first changed number is an `int ==` stops there, and each strict run then shows one
  more. Wrapping every rewritten `assert` in a try that records pytest's own explanation and goes on (its pyc cached
  under its own tag, never mixed with a normal run's) listed every moved number in one run; the strict run judges.
- [infra] **A re-pin by value must skip docstrings and the records it already applied.** A second pass that looked
  for each old literal anywhere in the file found it again in a docstring after the first pass had re-pinned the
  assert, and rewrote the prose. Tokenize and replace NUMBER tokens of code only, and skip every site the first pass
  handled; a tuple holding one literal twice needs the records' order.
- [advanced] **A content-keyed cache makes a quadrature's breaks history-dependent.** `sfr_modulation` read 8.4e-13
  apart cold and warm: its Gauss pieces were cut at the anchors of both rings the store brackets a grid radius with,
  and the ring above is a grid ring or a mid-gap one depending on whether an earlier reader had completed the store.
  At a solved ring's radius read the ring's own anchors alone. `galaxy.specs.determinism`'s two-run check found it;
  the bundles' reversed-order `--check` (202 of 202) confirms it end to end.
- [audit] **Bisect a bound read over across the batch's commits before naming its cause.** Extracting each S87 item's
  `model/` tree (`git archive`) and running the same probe on each named the step at once: the walk's 0.48 -> 0.57 at the
  clock, the share's 0.63 -> 0.93 and the dust column's 2.93 -> 3.37 at the pinned bar, the L1 gate's slope at the
  defaults' re-drawn census - where "the composition" alone would have been a guess.
- [close] **Any byte under `model/galaxy` moves the hash, the misses' prose included.** The acceptance rows' text was
  written after the pin's commit and the bundles' key moved with it: pin, export and picture test ran twice. Write
  every `spec.py` note before the hash moves.
- [close] **The batch's unrun files carry the batch's findings.** The layer, API and frames files and the files no S87
  commit ran held half the re-pins and five readings over their bounds (the S55 reference, the L1 gate, the dust
  column, a star outside its cell, spurs past the arms' budget) besides a determinism defect: run every model file
  once on the final model before the bounds are ruled, not after.
- [close] **A bit-for-bit reference is a ledger of what moved since its anchor, and a ledger cannot take a new
  anchor by rewriting the file.** The S55 layer-off reference's two tests assert every named movement since S55
  against it; M1 moved 1 038 entries by design, and rewriting the reference made every asserted difference vanish, so
  the tests failed on their history. The lead's strict hold was right; the gate's rewrite was reverted and the
  re-anchoring made a register item for the next batch (#214): a reference that must follow the model per batch needs
  its ledger re-based with it, by decision, or retiring to the hash pin that already holds the model bit for bit.

## From S89 (BUILD_V row 89, M2's first session: the clouds and the dust; an Opus lead)

- [advanced] **A closer written before the separation may now need a rule's change: read A10 and I1/I4 before
  building it.** #128(a)'s "a seeded extension of the dust stage" was written at S52; since S55 the contrasts it would
  read are composed fields (1 with the layer off), so a heating that reads them is a composing stage whose radial
  outputs differ on and off - A10 ("the layer changes no ring total of any field") and I1 forbid it, and a non-linear
  quantity has no neutral. The graph's `may_place` and the I1 test say so in one read; the measurement went in and the
  rule went to the owner.
- [advanced] **A second law nobody reads is retired, not mended.** #167's closer asked the clouds stage to read the
  dust-to-gas ratio; the drawings had read the API's own per-cloud column since S67, so the census's scalar was a
  duplicate on another law (A9). Removing it closed the debt with no drawn change; find what still reads a field before
  writing its fix.
- [field] **A share published on one grid and drawn on another needs a conservative reconstruction, not a lookup.**
  #202's step was a per-ring number read at every grid ring; linear between the rings' centres with the nodes solved
  so each ring's own quadrature keeps its share (a diagonally dominant system) removed the step and kept the closure to
  1e-16 - and overshot 1 by a thousandth where the share is 1 and the dust falls, which a per-ring correction inside
  the ring's own grid values takes back. Check the bounds a test already holds before choosing a reconstruction.
- [advanced] **A probe that takes a check apart can kill the reading the check was carried on.** #136's "the dust
  reddens too little" assumed the dust reddens: the three terms read separately show NGC 4414's extinction making its
  frame *bluer* (the dust in the red inner disc), so the stars' colour carries the miss. #82's B4 prediction (the two
  readings separate on the colour) failed the same way - attenuation reddens the galaxy by 0.009.
- [infra] **A field's name inside a function's name breaks a substring guard.** A script asserted `'share' not in sig`
  on `layered_removed_share(...)` and refused; guard on the token you add (`'share:'`), not on a word the name holds.
- [close] **A model edit lands in the next item's commit unless its tests run whole.** #167's retired scalar moved two
  counts in `tests/test_layer.py` (the fields, the held set) that #167's targeted run did not reach; they were re-pinned
  in #168's commit with the reason. Run a heavy file whole once per item that removes or adds a field.
- [close] **A closer written before the layer existed is re-read against A10 before it is built.** #128's "seeded
  extension" (D211, S52) asked the heating to read the composed contrasts; since S55 those are 1 with the layer off,
  and a stage that reads them publishes totals the layer changes, which A10 forbids. The lead measured the effect (under
  3 % of the absorbed power) and put the rule to the owner instead of building a composing stage - the batch's rule:
  a closer that needs a rule's change is a ruling, however old the closer. The gate reads every M-batch closer's date.

## From S90 (BUILD_V row 90, M2's close: the gas, the censuses and the batch's close; an Opus lead)

- [infra] **An empty argument file runs the whole suite.** The close runner split test_pieces and test_gas_pattern by
  node id into `@file` arguments; the collection was read with `-q` on top of `addopts = "-q"`, which prints counts
  per file, not node ids, so every part file was empty and each of nine processes ran every test. Collect without
  `-q`, refuse a part with no node ids, and look at the first lines of a part's log before leaving it to run.
- [infra] **Kill a run by its own process tree, never by name.** A blanket kill of every pytest process is refused
  (other workloads share the machine); the runner's own PID with `taskkill /T` stopped exactly its children.
- [close] **A re-base can be tried without writing the reference.** #214's prepared tests were run against the final
  model's digest dumped to the scratchpad, through a one-line pytest plugin that points `layer_reference.REFERENCE`
  at it - and that run found three faults in the rewrite that reading had not (the Milky Way template is not the
  default galaxy since #80's pin, the template pins the Sun's azimuth, a header carries the molecular ring's pin).
- [close] **A wall-clock bound fails under a ten-process close and passes alone - read it alone before calling it.**
  Four timing tests (the bright whole disc, 1e5 objects, the fresh-interpreter row, a million stars) read 1.4-2.3x
  over under load and green alone; only #67's pricing flake stayed red, beside one other process.
- [field] **When a mend changes what a test conserves, the test is re-stated, not re-pinned.** #161 made the ring the
  unit of the clouds' conservation; Audit V's "keeps every cell's clouds" then failed by design, and its builder's
  file list had missed it. The test now holds the ring's count and mass against the field-off control and asserts the
  cells move - the conserves text and the test read the same rule.
- [field] **Choose between closers by what each moves inside the region that was right.** #213's two closers both
  made the sector means past the budget exact (every foot there read 1.0); ending the walk kept the 40 spurs inside
  the budget bit for bit, the excess over 1 would have changed every one of them and needed a rule for feet below 1.
- [advanced] **A closer that names a width the model never declared is a ruling.** #164/#165's "downstream
  half-width" has four readings in the repository's own rules and each breaks on many feet; the builder stopped,
  measured all four and handed back options instead of picking a threshold.

## From S90a (the nightly's fourteen CI-only failures read and marked; a side session beside S90, one Opus builder)

- [infra] **A red nightly nobody records is a batch merged unchecked.** M1's re-pins were taken here and never run on
  the runner (a branch push runs only the fast job), so `main` went red the first night after the merge and stayed red
  five nights unwritten. A batch's close that moves pins wants a dispatched `ci` run on the batch branch before the
  merge into `main`, read like the owner's suite.
- [audit] **Emulate the other machine's last bits before calling a divergence.** A probe that moves a quarter of the
  transcendental functions' results by one ulp (patched before the package is imported, so `from math import exp`
  binds the patched one too) reproduced the runner's census of one galaxy and the lowest cell of another in seconds, and the first parting
  row named the comparison - no Linux needed. Two runner nights disagreeing in the twelfth digit had already said
  the cause was CPU-dispatched floating point, not a platform API.
- [field] **A threshold that a law can sit on exactly is decided by rounding.** The arm census's design count sits on
  its plateau of 6 and reads 6.000000000000001 on alternate rings; "crossing < wanted" then births a chain by one
  ulp, and a second birth on a ring always meets the two exact halves of the gap the first split. Where a rule
  compares a continuous quantity with an integer or picks the widest of symmetric gaps, state the tie or the
  tolerance, or a seed names one galaxy per machine (#216).
- [api] **Two paths to one published number must be one path.** The tile's `l_min_used` (a scalar power) and the
  table's threshold (an array power) agree here to the bit and an ulp apart on one runner; numpy's array loops
  dispatch by CPU, its scalar power does not. A contract that says "the value read back is the grid's" needs one
  function that both answers call (#217).

## From S91 (BUILD_V row 91, M3's first session: #216 first, T2, #160; an Opus lead, Opus builders)

- [audit] **Run the one-ulp probe over the whole sweep, not only the named cases.** S90a's probe named two galaxies;
  over test_bar's 300-galaxy sweep 289 censuses parted under one ulp before #216's mend, and 0 after - the plateau
  of the design count and the symmetric gaps are everywhere, not two seeds' accident. A probe whose result is "it
  moves nothing" must be run where the tests read, galaxy for galaxy.
- [field] **A tie rule changes exact ties too.** Taking near-ties by identity (the earliest-laid piece) also re-chose
  the gaps that were equal to the bit, which the old rule gave the lesser azimuth: the flocculent `ngc_4414`'s
  census moved though no rounding ever decided it. Measure the exact ties' moves beside the rounding ones before
  calling a mend "only the fragile cases".
- [close] **A sample-size guard that fails after a redraw is a test's window, not a bound.** test_bright's "more
  than 1 000 field stars" read 964 on #216's census (1 234 before); the window widened to 0-1.5 rad (2 184) keeps every
  assert. Find what a failing count guards before re-pinning or loosening it.
- [infra] **A lead's flag file outlives the run it guards unless the run removes it.** The T2 builder waited three
  hours on a "pytest running" flag the lead had created by hand and never removed; create and remove the flag in the
  same script that runs pytest.
- [infra] **A builder killed by the network leaves its pytest alive.** The re-pin builder died on ENOTFOUND with a
  90-minute pytest still running in its worktree; resuming the builder by message (its transcript intact) let it
  finish rather than repeat the run - check the process tree before starting another.
- [close] **A re-pinned test is run green to its end before it is committed.** A failing assert hides every later one
  in its chain: after 3f16d0f the re-pin builder found test_gas_pattern's 12.0375 row still read the old number
  (1.0944 -> 1.0884) behind the first assert it had re-pinned. Re-run the whole test after each re-pin, not the line.
- [audit] **A plain script's reading of the reference is not the reference test.** The lead's script read bb25415 off
  `tests/layer_reference_s90.json` on 10 routes where no S91 commit before 995a007 could move a layer-off output; run
  the test's own nodes (its environment, its digests) before reporting a drift.
- [infra] **A network drop kills an agent mid-step: commit each whole item as it is done.** One commit per whole item
  means a resumed agent reads its state from the log and never guesses which half of an edit landed.
- [close] **A census change is read over EVERY file that draws layer-on, not the stage's own files.** #216 re-laid
  every arm census; S91 re-pinned the stage's files, and the clustering gate's squares and judged slope and
  `tests/test_audit.py`'s #154 records were found red only at the gate (green on `main`, red at 3f16d0f).

## From S92 (BUILD_V row 92, M3: #164 / #165, #217, #211, #218's cause, #219 read; a partial session, S93 carries the row)

- [infra] **`gh run watch` dies on a network blip; read a run with `gh run view`.** The lead's watch on run
  42796166390 ended with the connection, not the run; `gh run view <id>` (and `--log-failed` into a file) reads the
  state at any time and survives the drop.
- [audit] **Read a reference in the environment it was written in, and write the environment down.** The layer-off
  reference was written multi-threaded at S90; S91's gate read it with the runner script's single thread, and a BLAS
  product's summation order (`systems.Churn`'s arrival law) moved the star sample's last bits: red on `main` with no
  bad commit (#218). A reference names its thread settings, or the model's bits stop depending on them.
- [infra] **Uncommitted work does not survive a kill: the next agent reads the disk, not the plan.** The S92 lead
  died with fifteen files of re-pins, two placeholders (`PROBE_S92`) and three queued runs on disk; the close builder
  rebuilt the state from `git diff`, the run logs and the notes. Commit each green item at once; a placeholder assert
  is a run's question, written down in the notes with the log it waits on.
- [close] **A census change is read over EVERY layer-on file - S91 left eleven nodes unrun.** #216's re-lay was
  read on the stage's files; the runner (42796166390) then failed eleven nodes in five other files, every one a
  census record, none a lifted mark. Before a census-moving commit closes, list the files that draw layer-on and run
  each; a node unrun is a re-pin owed, and its reason must separate the two moves (old -> the first move -> now).
- [infra] **A lead that queues runs and waits spends its context on the waiting.** The S92 lead queued three runs
  one behind another and re-read their state until its context ran out. Queue, then do the work that does not
  depend on the run (the register's text, the docs, the decision's draft), and read a run's summary only when its
  number is needed.
- [infra] **`cmd //c` parses a node id: an `&` in a parametrised id splits the command.** The bd0 queue ran none of
  its eleven nodes (cmd: "not recognized as ... a command"; one id holds `r_min=4.0&r_max=...`); pass node ids
  through pytest's `@argsfile`, which no shell parses.

## From S93 (BUILD_V row 92 continued, M3's close: five parallel lanes - ION, T3, #218, REST, s83 - each reviewed, the Fable gate)

- [close] **Dispatch the runner's suite once, on the final head.** The gate dispatched the full suite before the last
  lane's mends had landed on `session-93`, then cancelled it and dispatched again: two and a half hours of a runner
  spent on a head that was never the batch's. The suite reads what is merged; wait for the last merge, then dispatch.
- [audit] **When a model path is unified, grep the tests for the old path.** #217 made both thresholds
  `grid_threshold`'s scalar power; `test_v6_bright`'s table oracle still built `10.0 ** LOG_L_GRID`, an array power,
  and asked equality - green here, red only on the runner's libm (fcec70d). A test's oracle is a second copy of the
  computation it checks: unify it with the model, or ask a closeness the two paths both meet.
- [close] **With the long tests on GitHub nobody reads a `machine_pinned` node: name them and read them by name.**
  The runner skips them under `CI`; the local full suite is the owner's (D246); so the three-legs gate
  (`test_gate_on_the_three_legs_of_the_suite_s_galaxies`, #206) went unread through S92. A change lists the
  machine-pinned nodes it touches and the close runs each by name on this machine.
- [audit] **A lane that runs only its own files can turn another file's node red.** #166's skip of the age parts on a
  whole-grid `l_min=` render passed every file the REST lane ran and failed `test_layer`'s `test_i5` in both
  parameters; only the independent review ran it. A lane that changes an answer greps the tests for every request of
  that shape before it hands back.
- [api] **A bundle keys on the raw query: a parameter the viewer adds must reach the export plan.** #175's `kept=1`
  was sent by `api.ts` and missing from `tools/export_template.py`, so every bundled remainder would have missed; a
  test now reads the loader's literal beside the plan (`test_bundle`).
- [audit] **A gate kept green by making the new payload opt-in guards a request nobody sends.** #175's arrays were made
  `kept=1` so the 32 kB gate stayed green, while the viewer asks `kept=1` every time; the gate was re-read on the
  request the viewer sends and its WFC3 half held strict (#222). Read a size or cost gate on the request the client
  actually makes.
- [audit] **"Equal at 1 and 20 threads here" is not "machine-independent".** #218's products left to BLAS summed in
  the order the CPU's kernel picks; the ordered sums (`core/special.ordered_product`) and an AST scan of `model/galaxy`
  with an allow-list (`tests/test_ordered_products.py`) guard the property on any machine; a thread sweep on one
  machine only shows it there.
- [catalogue] **A rule two stages need is one function both call.** The sample's cluster membership first restated the
  census's bound / unbound / dissolved rule, and its test hard-coded the rule rather than calling the census; the
  review's mend made `systems.cluster_state` the one rule, so a change to the census moves both.
- [field] **A closure number names the sample size it was read at, and which ratio it is.** T3's records were quoted
  at 10^6 while the test ran 500 000, and "0.9916 per unit of the census's light" was a different ratio from (kept +
  points) / census; the review re-measured both. Write the size and the formula beside the number.
- [infra] **An agent gone from the list cannot be resumed: the notes on disk are the handover.** A lane whose agent
  dropped was continued from its `*_notes.md`, its commits and its logs, not from a resumed conversation. Every
  builder writes its notes as it goes, with the commit, the measurement and what is left.
- [infra] **Re-read before deleting by line number.** An edit by line number after an earlier edit in the same file
  shifted the lines and deleted the wrong one. After any edit, line numbers are stale: re-read, or edit by content.
- [close] **The local fast gate is the fast job's file list, and the push runs are read.** The gate ran the five docs
  files at each merge; ci's fast job also runs `test_api` and `test_bundle`, and it was red on every push to
  `session-93` from the lanes' merge (the request fixture named 20 fields where the Science tab sends 23; a filter
  set shipped after the walks) until the gate listed the runs. Run the job's own list; read `gh run list` after a push.
- [close] **A lane names the records it expects to move; the merge greps for them.** T3's and ION's notes listed
  `test_layer`'s field counts and `test_sfh_azimuthal`'s moved set; the gate left them for the runner, which spent a
  1:45 run to say so. A count of fields and a list of names move with every new field: read those nodes by name at
  the merge, before the dispatch.
- [audit] **A discharge names a test that fails when the defect returns.** A probe script, one cell, or a bit-equality
  that survives the feature's removal is not a closer: #216's one-ulp probe ran only as a script, #197 was checked on
  one cell, #166's cache had no test that could fail; S95 writes each test. (S94, Audit VI, D263)
- [audit] **A bound re-declared from the reading that failed it is a record of that draw.** Four of M1's six ruled
  bounds were the failing reading plus a margin; declare a bound from a population the test does not judge (D117),
  and write the population beside it. (S94, Audit VI, D263)
- [audit] **When a test's estimator changes, its bound is re-derived in the same commit.** At S92 the spurs' walk was
  re-read at the crest, and 0.27 and 0.58 went on judging a statistic they were not measured on; re-derive the bound,
  or the decision says it was carried by ruling. (S94, Audit VI, D263)
- [close] **Before striking an entry, grep the tests for its number and for every hold it names.** A strict xfail
  carried by a struck entry is a red nobody owns: `BRIGHT_GATE_READ_OVER` lost its entry when #161 was discharged,
  and the audit opened #223 for it. (S94, Audit VI, D263)
- [close] **A mark goes on the record's own test; a judged clause never rides under `machine_pinned`.** A node the
  runner skips is read by name here before the batch merges: the three-legs gate went into `main` re-pinned and
  unread. (S94, Audit VI, D263)
- [close] **A ruling taken in the owner's place enters `BRIEF.md`'s list in the commit that takes it.** #219's
  discharge, the layer-off reference's re-base and the guard ruling were taken at S92 and S93 and found missing from
  the list by the audit. (S94, Audit VI, D263)

## From S95 (Audit VI's fixes: the weak-test class's tests, the walker and a walked fixture, the readings, the register's two passes; Opus lanes, the Fable gate)

- [close] **A recording that tests are held to is re-recorded by the tool that made it, and the tool is committed
  with the recording.** S73's walker was not, and 22 of the fixture's records were then written by hand; S95's
  `tools/walk_requests.py` re-records only where the walk confirms every string. (S95, D264)
- [viewer] **A walk of the real viewer finds what a string comparison cannot.** F-W-1 was two requests no plan held -
  the tiles and the remainder at the previous galaxy's threshold after a switch - visible only as computed answers in
  a walk with the bundles mounted. (S95, D264)
- [audit] **A population table on seeds the tests do not use is run BEFORE a bound is declared.** Twelve unpinned
  pairs showed one bound exceeded on five (the walk's 0.27) and another on one (the power share's 0.98 on the audit's
  mesh, #224), where the tests' own seeds all passed. (S95, D264)

## From S96 (the reading session: eighteen register entries' sources read by two Opus readers, the register re-ruled; the Fable gate)

- [audit] **A closer that names "a reading" is ordered the session it is written.** Eighteen entries waited up to nine
  sessions on readings that took two readers an hour (S96): a reading needs no model batch and no owner's word, so
  nothing but an order stands between the closer and its answer. (S96, D265)
- [audit] **A closer is checked against what the sources can give before it is entered.** #136's asked for the
  catalogues' face-on A_B − A_V, which no catalogue carries (they correct to face-on by a formula that is zero there),
  and #181's for a size–luminosity relation of HII complexes, where the published sizes are the telescopes'
  resolution; both closers had to be rewritten once read. (S96, D265)

## From S97 (the pictures, first part: the display pass's two controls, the diagnosis's experiments finished, the model gaps traced; Opus builder and runner, a Fable analyst, the Fable gate)

- [audit] **An experiment that changes two settings at once credits the pair; one change against the control each.**
  S96's E1 turned NGC 4414's colour step with the tone curve and the bloom together and named both; S97 ran them apart
  and the bloom alone turns the sign (+0.185 → −0.142), the curve alone only brings it to about zero. (S97, D266)
- [audit] **A statistic's convention is read before two numbers are set side by side.** The tool's A_m is half the
  cosine's amplitude the bar stage publishes, and "2.4 times under" was the goal's bar against a seeded draw below the
  source's median, both read by the same tool - not a loss inside the model. (S97, D266)
- [field] **A scalar read "at the Sun" is a Milky Way quantity.** On another template it is read at an arbitrary
  radius: the stellar height at 8.2 kpc is 4.9 scale lengths out in NGC 4414 and 2.7 times the Milky Way's (#227);
  #192 was the same class. A template other than the Milky Way is checked for every `R_SUN`. (S97, D266)
- [audit] **A ratio is written with its denominator.** "a = 0.29 of the half-side" was a share of the width (0.59 of
  the half-side against the goal's 0.72), and a comparison stood on it for a session. (S97, D266)

## From S98 (the readings for what the model lacks: two Opus readers, an Opus measurer in two passes; the Fable gate)

- [audit] **Two numbers are set side by side only component for component.** "0.64 of Portail's mass" compared a
  classical bulge plus the bar's body (1.21 × 10¹⁰ M☉) with a box/peanut bulge plus the long bar (1.88 × 10¹⁰): component
  for component the body (0.44) stands against the long bar (0.54 ± 0.04), and the two bulges are not one kind
  (F-98A-1). (S98, D267)
- [audit] **A quoted range carries its statistic's definition.** Kim & Ostriker 2002's width W/L_x 0.05–0.16 is taken
  half way between peak and trough and its peak is over the mean; it stood for two sessions beside the model's FWHM and
  a crest over the median (F-98B-1). The range was right; the comparison was not of one statistic. (S98, D267)
- [field] **A template of a measured object is checked against that object's own measurements before a population's
  distribution is drawn for it.** The Milky Way template's bar amplitude was a draw from 587 other galaxies, while
  Portail et al. 2017 print the Galaxy's own bar: 1.60 against "about 4" at 2 kpc, 0.23 against 0.46 × 10¹⁰ M☉ (#146).
  (S98, D267)

## From S99 (batch P's first session: an Opus scout, reader, three builders, a measurer and a runner; the Fable gate)

- [audit] **A recommendation put to the owner is checked against the code before it is put.** BUILD_VI and D267 named
  #227's length "the one the pattern stage already uses", but the pattern stage reads `disc_scale_length_spin` (357 /
  240 pc) while the numbers beside the phrase were the stellar fit's (334 / 229 pc): the owner ruled on both at once,
  and the scout found it after the owner's word, before anything was built. (S99, D269)
- [audit] **A build whose test cannot tell it from no build is measured before it is built.** The knots' merge (#181)
  was to be tested by Santoro et al. 2022's slope; the measurer showed that no merge moves the slope by more than 0.07
  at a fixed floor while the floor alone moves it by 0.9, and that a merged region stays a few parsecs — one
  measurer's half hour instead of a lane. (S99, D269)
- [audit] **A cut is quoted from the page that defines it, or marked as the reader's.** "Outside the bulge" was read
  as R ≥ 2 kpc from one sentence about "the edge of the bulge" and stood for a session as Portail et al.'s; the
  paper's only printed bulge region is Sect. 3's 2.2 × 1.4 kpc ellipse (F-99R-1). (S99, D269)
- [close] **Lanes that move the same records re-pin nothing outside their own files.** Three builders moved the layer
  reference, the censuses and the seed sweeps at once; each listed what it moved, and the records are re-pinned once:
  one run of the whole suite on the merged head, one re-pin pass. (S99, D269)

## From S100 (batch P's close: three Opus builders, four re-pin builders in turn, a close builder and a docs builder; the Fable gate)

- [field] **A law that lets a fit's NaN through takes the layer with it.** Since #227 the layer's height was a fitted
  length over 7.3; on `helpers.TINY` the fit had two rings where it needs three, the length was NaN, the gas had no
  height and the fluctuation field raised, so the run machinery's tests could not run. When a stage's input changes
  from a computed number to a fitted one, the coarsest grid the suite runs is read before the merge, not found by
  the re-pin pass. (S100, D270)
- [close] **A re-pin pass over two heads is briefed in thirds from the start.** Two builders in turn ran out of
  context on 142 failed nodes; the split on disjoint files in two worktrees is what finished it. (S100, D270)
- [close] **A lane that pins digests "as at the untouched head" pins them to its own base.** The next lane's merge
  moves them by design (#80's template digests, moved by #130's blend): pin such identities on the merged head, or
  name the base they hold on. (S100, D270)
- [audit] **An identity of a composition is re-stated when the composition changes, term by term at the same
  tightness** — never re-pinned as a record and never loosened. The published gas, once the molecular cell means, is
  now the blend: its hand check holds the blend to the bit, and the cell's mean against its centre is read on the
  molecular term, holding NGC 4414's 1.931 × 10⁻³ as before. (S100, D270)

## From S101 (the register's destinations: an Opus surveyor, scout, two readers, a tracer and a runner, a docs builder; the Fable gate)

- [field] **A target named in a stage that nothing aims at is a number nobody checks.** `gas_arm_contrast` 2.73 stood
  in the gas pattern since S57 (D216) as the arms' target while the steady response read 1.43; nothing in the model
  aimed at it, and the frames' missing lanes were read for a shock's profile before anyone set the two side by side. A
  named target gets a check beside it, disclosed or judged, or it goes. (S101, D271)
- [audit] **Measure the chain from forcing to picture before choosing what to read.** S98 read the sources for a
  shock's profile across an arm; S101's scout measured the model's own chain first - the stars' ratio, the forcing's
  gain, the thickness factor, the response's linearity, the gas's ratio - and found the gap was the gain (about one),
  which named the law to read (a measured gas-against-stars relation) in one pass. (S101, D271)

## From S103 (the reading row: four Opus readers and a second reader, a tracer, a docs builder; the Fable gate)

- [field] **Set a law's inputs beside the model's own tables before ruling on what the law leaves.** S102 built the
  HII region's D-type growth with its source's constant ionizing rate, and #235 read the flat slope as the law's; S103's
  reader set the law's input beside `population_light().ionizing_per_mass` and found the model already holds a rate
  that falls a hundredfold by 8 Myr - the region was grown at today's rate, not at the rate it had while the front ran.
  A source's simplifying assumption ("constant Q") is checked against what the model already computes before the
  assumption is built in. (S103, D273)
- [audit] **A gate's ruling on a cause is read against the code before it is written down.** S103's first ruling on
  #226 sent the mend to a softer star-formation threshold; a second reader read `sfh.py` and found the switch already a
  tanh and the cliff in the gas itself (the infall tail's hard end), so the first mend could not work under any law of
  index one or more. The ruling was corrected and the correction said in D273. (S103, D273)

## From S105 (BUILD_VIII, the illustrative look: an Opus mapper, six Opus builders and tuners, two Fable builders, an Opus reviewer; the Fable lead and gate)

- [viewer] **Every lane's own gate can pass while the merge is broken: capture the merged head.** The lanes and the arms
  each added one sampler to the march; alone each was the sixteenth and drew, together they were seventeen and the
  field's program failed to link without a word - a black disc under the sprites, every builder's gates green (the
  picture test holds the physical look only). The lead's capture of the merged head found it. What was moved where it
  cannot be forgotten (B13): one shared map for the whole layer, a test that counts the march's samplers, and a
  capture tool that fails on a program error or a black frame. A resource shared by parallel lanes (texture units,
  uniform slots, a storage key) is counted in a test before the lanes are cut. (S105, D276)
- [viewer] **A second look is proved honest by bytes, not by neutral values.** The illustrative layer is absent under
  the physical look - the pinned fragment unpatched, no grade pass, no storage key shared - and the proof is the nine
  committed frames byte for byte at every builder's hand-back plus the reviewer's seven states captured on `main`'s
  build and on the branch's. "Every new control defaults to neutral" would have been neither. (S105, D276)
- [viewer] **Each feature tuned alone on an older grade is untuned together.** The pink regions were set on the first
  grade and tripled in weight on the second; the lanes read blue-black until the saturation fell. One pass over all the
  sliders per template, after the last feature merges, by an agent given the lead's list of what is wrong in the
  combined frame, moved each picture further than any feature's own tuning. (S105, D276)
- [infra] **A scratch directory shared by parallel agents needs a subdirectory each.** Two builders' first commits took
  another agent's `msg1.txt` as their message and one overwrote a log; both amended before pushing. Every brief now
  names a directory of the agent's own and unique file names. (S105, D276)
- [close] **Run the full-load review against `main`'s own build.** The reviewer extracted `main`'s frontend with
  `git archive`, built it beside the branch's and compared seven states' PNGs and request lists: stronger than any
  reading of the diff, and it took twenty minutes. (S105, D276)

## From S106 (BUILD_VIII rows 111-114: eleven Opus builders and investigators, an Opus reviewer; two Fable builders cut by HTTP 529; the Fable lead and gate)

- [viewer] **Trace a look's defect by capture, one term off at a time, before designing its cure.** The streaks were
  the gas fluctuation map's shear (S105 had guessed "the model's light"), the dashes floc's own clump strings, the blue
  nucleus a float32 underflow two layers down (#238): three guesses in the briefs were wrong, three captures were
  right. (S106, D277)
- [viewer] **Marks that must coincide need ONE locus.** Glow, grain, lanes and regions each placed from a different
  published field never lined up; one drawn arm skeleton that all of them read did it in a pass. (S106, D277)
- [viewer] **A gate by eye with a written defect list per pass is what moves a picture.** Each builder reported
  "better" and listed honestly what was still wrong, and the next brief was that list plus the lead's: five passes on
  the Milky Way, three on NGC 4414. (S106, D277)
- [infra] **A builder cut by an API error (HTTP 529) leaves nothing if it has not committed.** Say "commit early" in
  the brief, and restart on another model rather than resuming twice into the same overload. (S106, D277)
- [infra] **A lead's default changed in one lane's file breaks that lane's pinned test in another branch.** Run the
  whole vitest before committing a default, and tell the running builder. (S106, D277)
- [infra] **Three builders building and capturing at once make 5-second unit tests time out.** Use `--maxWorkers=4`,
  and run the final gates with no builder running. (S106, D277)
- [close] **Per-template defaults in files another builder owns go through a combination and come back as a list.**
  The lead applies them at the merge: no conflict in four merges per template. (S106, D277)

## From S107 (BUILD_VIII rows 115-118: ten Opus builders, investigators, a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **A trace that switches a term off must check the term is not merely the ground others act on.** "The
  fringe vanishes with the old light off" blamed the starlight for strokes that floc drew ON the starlight. The lead
  built a brief on it; the next builder tested the cure before using it and found it did nothing. (S107, D278)
- [viewer] **An intermittent warning with no bad call in JS is a clue about lifetimes, not calls.** Polling every
  context's error flag showed WHICH canvas, and that canvas should not have existed. (S107, D278)
- [viewer] **Asynchronous drawing needs an identity on what is drawn.** "Keep the previous map until the new one
  arrives" is right for a slider and wrong for a switch of galaxy; a per-frame probe that names what each drawn thing
  was built for caught a one-frame slip no capture would. (S107, D278)
- [viewer] **Measure colour by patches against the goal, not by an overall step.** The arms' cyan came from a term no
  colour slider named; and an overall measure can move the wrong way while every patch moves the right way. (S107, D278)
- [infra] **Do not chain a script after `git merge` with a semicolon.** A conflicted merge ran the lead's value-setting
  script over conflict markers; abort, merge again, resolve, then edit. (S107, D278)
- [close] **Two passes that each fix one range (full frame, close range) can undo each other.** The brief for the third
  named both earlier states as references and asked for both ranges at once. (S107, D278)

## From S108 (BUILD_VIII rows 119-122: six Opus agents - an investigator, three builders, a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **A look tuned at two stands has been judged at two stands.** Three sessions of gates never tilted the
  camera past the goals' views, and a tour of 222 captures found a blocker in the first control it tried. Tour the
  controls before calling a look the default. (S108, D279)
- [viewer] **Thin-screen drawing (a 2-D map read where a ray crosses the midplane) is a face-on device.** Near edge-on
  the crossing is degenerate. Hand over by ray angle to what has real depth, and make the handover bit-exact below its
  start so the tuned frames cannot move. (S108, D279)
- [viewer] **A camera that drifts by round-off never settles.** The Milky Way's stand had been rendering at the
  march's "moving" quality since the roll went in, and no gate looked at the sub-sample count. (S108, D279)
- [viewer] **A cause read from the code is a guess until a capture moves.** The 0.25 floor "explained" the rerolled
  arcs, and lowering it moved no pixel: S107's lesson met again one session later, this time a builder's reading that
  the lead passed on in the next brief. (S108, D279)
- [viewer] **`world_seed` does not make a new galaxy on screen; `pattern_seed` and `texture_seed` do.** A probe and a
  brief had assumed otherwise. (S108, D279)
- [viewer] **A probe that never touches a slider cannot see what a slider does under a suspended mode.** The reviewer
  found the stored look thrown away by the first slider moved under physics only. (S108, D279)
- [close] **A defect behind a rarely used control (physics only, star-first, reroll) costs the owner's trust at the
  first click.** The cheap cure may be to suspend the look there and say so. (S108, D279)

## From S109 (BUILD_VIII rows 123-126: ten Opus agents - eight builders in two lanes, a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **When the defect is "it does not look like the picture", make sheets and let one reader pick.** Three
  judged passes on the Milky Way each fixed the list and broke something else; forty labelled variants on named axes,
  the goal the first tile of every sheet, reached the goal's kind of picture in two rounds. Keep judged passes for
  mechanisms. (S109, D280)
- [viewer] **Merge on both ranges or not at all.** The first NGC 4414 pass bought its full frame with the close-up,
  and the fourth bought its dust with both. (S109, D280)
- [viewer] **A streak that survives every feature switch is in the reading, not the feature.** The arm map read along
  rings what belongs to the arm's nearest point. Dumping the map plane as an image found two more marks no frame
  showed. (S109, D280)
- [viewer] **"0 on the main thread" in the worker's own summary was true and the page still froze.** The fallback
  path was not counted. Count what the main thread builds, by name, in the probe. (S109, D280)
- [viewer] **A uniform declared after its use blanked the field and the look capture passed**, because the stars kept
  the frame lit: the dark-frame check cannot see a missing layer; a declared-before-use test can. (S109, D280)
- [viewer] **A contact sheet of small tiles hides tone.** The lead picked a near-black inter-arm disc from 440-px
  tiles; the builder's full-frame numbers (a dark fraction 18 times the goal's) caught it. Pick composition on small
  tiles, tone on full-size pairs, and read the numbers before setting a default. (S109, D280)
- [close] **A question asked in the next-step box at three closes was answered at the fourth in three words.** Keep
  asking, and keep the answer's cost small (a prepared two-line change). (S109, D280)

## From S110 (BUILD_VIII rows 127-129: six Opus agents - four builders in two lanes and two passes, a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **A variant outside a control's range is silently drawn at the range's end.** The lead named
  `dustArmWander` 0.9 as a default where the range ends at 0.5; the picked frames had drawn 0.5, and three unit tests
  caught the difference on the merged head. Check a pick against the control's range before naming it. (S110, D281)
- [viewer] **A builder steered by one number bends the picture to it.** The first Milky Way pass pushed the bar to
  egg-yolk yellow to move the colour step. A number is a guard on the eye's pick, not the target; and when the lead's
  own pick then moves that number away, say so in the table rather than hide it. (S110, D281)
- [viewer] **Find what draws a defect by switching terms off before curing it.** It paid three times in one session:
  the edge-on band was the edge taper and the halo, not the fall-off; the broad core was the bloom, not the glow terms;
  the glitter was one grain term. Each guess in a brief was wrong or half right. (S110, D281)
- [viewer] **Anything a face-on stand leaves on screen edge-on must take the edge-on handover.** A veil hook fades
  under it; the edge taper, the sky's halo and the star-first points did not, and each drew a band or a smear to the
  corners until it did. (S110, D281)
- [viewer] **A hard threshold on a noise field reads as torn paper at any size.** A lump needs a soft edge and a
  texture inside, or it is a flake (the first lumps: `lumpSoft` 0.08). (S110, D281)
- [viewer] **Removing a term that carried light means replacing its light.** The glitter's grain held the close-up's
  brightness (78.2 -> 65.1 without it) and its bright peaks were most of the bright points the tool counts (13 -> 5). A
  texture swap is also a tone and a point-count change. (S110, D281)
- [viewer] **The eye and the yardstick can part.** NGC 4414's second-pass pick read nearer on the pair sheets and
  further by the tool on five rows, the darker pixels between lumps rather than in lanes. When they part, write both
  down and let the owner rule; re-measure on the previous frame's ellipse to rule out the outline. (S110, D281)
- [viewer] **"A gain at both ranges" means the close stand's own frame beside the last session's, at full size** - not
  a crop of the full frame and not a mean brightness. NGC 4414's close-up passed on its mean luminance (79.4 against
  79.0) while it showed a crackle and flat flakes where S109's had a warm grain; the lead checked a number, the second
  reader looked. (S110, D281)
- [close] **A second reader who built nothing finds what the lead passed.** At S109 a regression edge-on, at S110 a
  loss at the close stand and three faults in the Milky Way, one of which the lead's own words had named the other way
  (the bar "paler" while yellower than the last session's). Have the documents' writer read every frame beside the
  last session's before the close, and leave time to act on it. (S110, D281)
- [close] **Two passes, two ranges.** A first pass with a list written from the full frame found composition and tone;
  a second pass on the merged head with a list written from the central 45 % found the texture defects the full frame
  hides. (S110, D281)
- [close] **Tone picked by the lead from its own sheets converged in one round per question** (six sheets a template
  in all, two to three minutes a round); no judged pass was sent back this session. (S110, D281)

## From S111 (BUILD_VIII rows 130-132, a lean session: four Opus agents - two builders, a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **A timing taken while another capture runs is not a measurement.** A builder reported the worker's cost
  doubled (the arms map 1.25 to 1.9 s, main-thread tasks of 54 to 83 ms); on a quiet machine the lead measured S110's
  cost. Time the worker alone. (S111, D282)
- [viewer] **Switch-off captures found a cause again and disproved two guesses in one session.** The grooves were the
  narrow lanes' gate and veil, not the dust bands; the seam is not an azimuth wrap (the field is Cartesian); the outer
  blue is not the fall-off driving `outerBlue`. Write a guess down as a guess. (S111, D282)
- [viewer] **Look for the control before building one.** The largest step in the Milky Way's drawing since S109 was
  sixteen default values of existing controls and no code. (S111, D282)
- [viewer] **A slider that turns a colour the wrong way is the wrong tool.** A redder pink by `magenta` went
  orange-salmon at the close stand; the builder said so and left it rather than ship the nearest wrong colour. (S111,
  D282)
- [viewer] **Replacing a texture that read wrong does not make the new one right.** The record grooves went, and the
  blotches in their place read as rust streaks brushed along the spiral; at the close stand they smeared the fine grain
  S110 had won back. Read the replacement at both ranges beside the last session's, not only the defect's absence; the
  cure was to keep the new texture only where the old defect was (the blotches inside 2 kpc). (S111, D282)
- [close] **When the quota is short, keep the review and the second reader and cut the passes.** One pass a lane with
  both kept was better than two passes with neither - and the lean session's rule held only because the second reader
  looked. (S111, D282)
- [close] **A close stand is judged at full size beside the last session's, by someone, every time.** The lead checked
  the merged head's frames by hash and number only and had accepted NGC 4414's close-up as "no worse" from a builder's
  small side-by-side; the documents' writer, the first to look, found it a loss, and the lead, putting S110's close-up
  beside variants at full size, agreed and mended it. It is the second time in two sessions that the lead misjudged the
  close stand (S110 on a mean brightness, S111 on a builder's sheet). A sheet the builder made is the builder's
  reading. (S111, D282)

## From S112 (BUILD_VIII rows 133-137: four lanes and six builder passes - Opus and Fable - a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **"Carved, not painted": when two attempts to add a texture fail, switch every additive term off and look.**
  NGC 4414's cloud look had failed twice as something added (flakes at S110, cotton puffs at S111); with every
  sprinkle term at 0 the frame was already a smooth disc carved by its drawn dust, and each term had been washing the
  dust out. The structure wanted may already be there, hidden under the terms. (S112, D283)
- [viewer] **A shape that no slider moves may be a product, not a term.** The Milky Way's round yellow ball was the bar's
  light multiplying the model's round inner starlight; no bar control could make it long. Drawing the bar in ADDED
  light (a new hook kind) did it. When every control of a feature leaves a form unchanged, ask what it is multiplied
  by. (S112, D283)
- [viewer] **A lane's frames are judged against a moving head when another lane works on the same picture.** Lane B's
  thin lanes nearly vanished under lane A's brighter grain and fans on the merged head; the lead captured the merged
  head and re-picked the tone there. Re-pick the tone on the merged head, not on any lane's. (S112, D283)
- [viewer] **A gain at the full frame can hide a loss at the close stand.** The second reader agreed with the lead at
  both full frames and found at the close stands darker lanes (one bare, off its arm), fainter outer arcs and NGC 4414's
  blue-white outer clouds gone to grey murk - none named in the lead's reading. Read each close stand beside the last
  session's at full size, and say what it LOST as well as what it gained. (S112, D283)
- [viewer] **Timing tests fail under load; rerun them alone before believing them, and never loosen a bound for
  load.** `skeleton.test.ts`'s budget test read 899 ms against 600 beside the reviewer's build, and 964 ms on the
  unchanged head under three builders; alone it passed twice. `test_audit.py`'s per-cell pricing test failed the same
  way beside the capture and passed alone. (S112, D283)
- [close] **A resumed builder has no room left.** A first pass uses most of a builder's context (lane A's about 270k
  tokens); send a second pass to a fresh builder with the first one's findings in its brief. (S112, D283)
- [close] **Nothing a later session needs may live only in a temp directory.** The old lead's scripts and the exported
  bundles had been wiped by the system; they were rebuilt in a durable folder outside the repository. (S112, D283)
- [close] **The 5-hour window, not the weekly quota, paces a many-agent session.** With the week nearly unused, a
  builder pass cost about 8 points of the window; read it before every spawn. (S112, D283)
- [viewer] **A mend is judged at both ranges too.** The last pick that took the bare lane off the Milky Way's close
  stand (`lightPow` 4.5, `depth` 1.6) took most of its lanes off the full frame as well; the variants had been read for
  the close stand's finding. Read every mend at the range it was not made for. (S112, D283)

## From S113 (BUILD_VIII rows 138-142: four lanes and five builder passes - Opus and Fable - a reviewer and a documents' writer; the Fable lead and gate)

- [infra] **The GPU is a shared resource.** Four builders capturing beside the owner's own use stalled every capture
  (3.4 to 5 minutes a frame, past the look tool's 180 s limit), and one lane handed back unfinished. Three builders at
  most, a warm-up capture first, the limits raisable from the environment. (S113, D284)
- [infra] **Under load the first capture of a run can be taken before the view has settled.** The merged head's first
  `milky_way-physical` differed from the baseline and its re-capture matched it exactly: re-capture once before
  calling a physical frame different. (S113, D284)
- [viewer] **Build the fast capture path early in a tuning session.** A tool that keeps one page open and lays each
  variant over the defaults through the paste box took about 3 s a frame against minutes for a page load per frame; it
  reproduced the look capture's bytes. It ignores variants of `framing.*` (the home view is taken at load). (S113,
  D284)
- [viewer] **What will not light as a multiplier on a faint ground must be added.** NGC 4414's star clouds multiplied
  on the model's faint outskirts gave grey; light added through the `glow` hook lit the outer third (S112's bar was the
  same lesson). (S113, D284)
- [viewer] **Light added evenly to the rim flattens a picture.** NGC 4414 lit to its rim lost its fall of light
  outward and, with its dust softened, its contrast: the close stand read flatter and milkier than S112's though each
  pass was a gain on its own sheet. Read the contrast against the last session's, not only the brightness against the
  goal. (S113, D284; the documents' writer's reading)
- [close] **An agent denied an action by the permission check does not get it done by another agent.** Lane D could
  not stop its own server; the lead did not stop it for it, and the owner was told. (S113, D284)
- [close] **A test that pins a default moves in the same commit as the default.** The lead committed `base.core` 2 with
  `base.test.ts` still pinning 0.6 and mended it one commit later. (S113, D284)

## From S114 (BUILD_VIII rows 143-147: four lanes - Opus and Fable - a reviewer and a documents' writer; the Fable lead and gate; a week lost to a cut-off)

- [close] **A cut-off must not end the work.** Three lanes launched a minute after the 5-hour window's stated reset
  died at once on the limit; the lead's turn ended on the failure notices with nothing set to bring it back, and the
  session sat dead for a week with a whole weekly quota unused. Set a watchdog (a recurring prompt that resumes any
  agent cut off once its limit has reset) before any long agent run; never end a turn on a failed-agent notice without
  one; a stated reset time is not exact - launch a few minutes after it. (S114, D285)
- [viewer] **What a map cannot tell apart, the shader can.** A Milky Way lane's ridge was strong where its arm's drawn
  light was faint, so two map-side attempts (the ridge's strength, a cut to the arm's band) left a lane on bare haze;
  scaling the ink by the arms' drawn light at the point, in the shader, removed the bare lanes. (S114, D285)
- [viewer] **A colour that goes wrong along one slider may want another axis.** Pushing `lavender` turned the Milky
  Way's ground mauve; the goal's ground measured as blue over green with red held, and a tint on that axis gave the
  periwinkle. (S114, D285)
- [viewer] **A cut through a volume shows its shape; redraw the thing itself on a profile.** S113's edge-on bulge,
  raised inside a cylinder, read as a soft rectangle; the model's bulge redrawn on a flattened profile reads as a
  bulge. (S114, D285)
- [viewer] **Darker bands need lighter gaps.** NGC 4414's new dust bands brought its arm contrast near the
  photograph's, but the light between them went greyer than the clouds they replaced and the dark fraction moved
  further from the photograph's: judge the gaps as well as the bands. (S114, D285; the documents' writer's reading)

## From S115 (BUILD_VIII rows 148-151: three Fable lanes, an early second reader, a reviewer and a documents' writer; the Fable lead and gate)

- [close] **Write a builder's list from FORM before tone.** Nine sessions tuned what the Milky Way's arms were made of;
  one list that said "three times too wide" changed the picture more than any of them. (S115, D286)
- [close] **A lane that depends on another can be re-fitted mid-run.** Merge the first hand-back and message the second
  builder to merge the session's head and judge its remaining rounds on it: it worked and saved a second pass. (S115,
  D286)
- [close] **A brief must say what must NOT be lost.** Lane A's tidy moves (a faster fall with radius, a softer outer
  fade) undid S114's outer arms winding round the disc, and a shorter, pointed bar undid "bright to its ends" - gains
  nobody restated in its brief. List the last session's gains in every brief. (S115, D286)
- [close] **An independent reader of the merged head costs two minutes and finds what the lead passes**: put it before
  the picks, not after. (S115, D286)
- [close] **When two readers disagree about which frame is nearer the goal** (NGC 4414's rim: a bright crisp fringe or
  a soft haze), the answer is a variant row beside the goal's own crop, not a third opinion. (S115, D286)
- [all] **Never chain a commit after an edit in one command**: the edit can fail and the commit still run - a pinned
  default went in unmoved, twice now (S113, S115). (S115, D286)
- [infra] **Fable builders are dear**: three at once burned a fifth of the week's Fable quota in an hour. Measure the
  quota after the first twenty minutes of any new mix of agents. (S115, D286)
- [viewer] **Putting a value back restores what it drew, not always what it looked like.** The lead put the Milky Way's
  bar's edge and flanks back to S114's values, and the bar came back as wide; its outline did not - on the new ribbons
  and the darker hollow round it, it reads as a pointed spindle where S114's was a soft ellipse. Read the restored thing
  beside the old frame, not the restored numbers. (S115, D286; the documents' writer's reading)
- [viewer] **A regular texture in a new medium is the old defect again.** The lanes broken into pieces of one size at
  one spacing read, on a faint arm, as a chain of dark lozenges - the "necklace" the pink was cured of, now in brown.
  Vary the size and the spacing of anything strung along a line. (S115, D286; the documents' writer's reading)
- [infra] **Pause before the 5-hour window runs out, not when it does.** At about 85 % start nothing; pause a running
  agent by message (it writes its notes, commits nothing and stops), swap the recurring watchdog for a one-shot resume
  after the reset, and run only token-free scripts meanwhile. S115 paused at 84 % and resumed cleanly about two and a
  half hours later. (S115, D286, ruling 134)

## From S116 (BUILD_VIII rows 152-156: three Opus lanes and one Fable, two early readers, a second pass, a reviewer and a documents' writer; the Fable lead and gate)

- [close] **A pick that answers one reader's finding must be read against the reader's WHOLE list.** The lead's fatter
  bar answered "slim and pale" and re-created "a plug in a lens", which the second pass had just removed. (S116, D287)
- [viewer] **Ask for the cause before the cure.** Three causes this session were found by switching terms off in
  captures, and none was where the briefs guessed: the pale plate round the bar was the bloom, the cut-out puffs the
  crest mask read through a coarse grid, the exposure wash the bloom's fixed threshold. (S116, D287)
- [viewer] **A camera-level fix overshoots where a per-point one is wanted.** The sparkle's edge-on fade, one weight on
  the camera's sight line, took out the gold clump and every star clump in the lane with it; 0.4 is a compromise, not
  a cure. (S116, D287)
- [close] **A statistic's name is not its meaning.** The tool's "slope" is the power-spectrum slope of the unsharp
  texture; it was read for a session as the light falling too fast outward, and a builder was briefed on it. Read what
  the tool computes before writing a defect from its number. (S116, D287, ruling 144)
- [viewer] **A texture that fails as a drawn thing may work as the complement of the light.** NGC 4414's heaps worked
  on the fifth attempt, built as light with the dust as what is left between, prototyped offline first - and were then
  nearly lost to colour and rim changes made in the same pass. One pass, one change of kind. (S116, D287)
- [close] **Run the independent reader after EVERY merge of substance, not once.** It costs minutes; S116 ran it twice,
  and the documents' writer still found the lens unanswered and a new emptiness edge-on. (S116, D287, ruling 145)
- [infra] **vitest's worker-recovery tests time out when two builders load the machine.** Commit a values pick on the
  touched files' tests and let the gates rerun everything on a quiet machine. (S116, D287)
- [viewer] **A gain in one form can read as a new form of the old defect.** The first arm now wraps the bar as the goal's
  does, but with the wrap the inner windings close as three or four nested near-circles - a target, where S111 had
  taken an oval away. Look at the whole centre, not the one arm the brief named. (S116, D287; the documents' writer's reading)

## From S117 (BUILD_VIII rows 157-161: four Opus lanes, two early readers, a reviewer and a documents' writer; the Fable lead and gate)

- [close] **Start the dependent lane AFTER the lane it depends on.** Lane B began on lane A's merged arms and never
  judged on the old pattern; S116 re-fitted a lane mid-run, and this is cheaper still. (S117, D288)
- [viewer] **A test that moves a slider to a fixed number breaks the day that number becomes the default.** The lanes'
  width pick (70) was the number `illMapJob.test.ts` moved to, so nothing rebuilt and the test failed on a state name.
  Move by a step from the default. Found by stashing the picks and rerunning: "a flake under load" was the wrong first
  guess. (S117, D288)
- [viewer] **Removing a flaw can leave its opposite.** The bloom's lens gone, the bar sat in a dark hole. After a
  removal, look for what the removed thing was hiding or supplying. (S117, D288, ruling 152)
- [close] **When readers name a defect in new words each time, look for the property the words share.** Three sessions
  of the Milky Way's dust read thread, vine, branches; each fix answered the last word and no more. The dust was always
  a smooth opaque STROKE; flecks came from mottle and gaps, not from shape. (S117, D288)
- [viewer] **More points is not more stars.** 600 even sparks scored 53 by the tool and read as salt; the count the tool
  wants needs clumping and a brightness law, not a number. (S117, D288)
- [close] **A builder's reading of its own new drawing is the least reliable reading in the session.** NGC 4414's
  broken bands were "nearer at both ranges" to their builder and "camouflage", then "mud", to two readers. (S117, D288)
- [infra] **Write the fact sheet at each hand-back, not at the end.** The lead's context was near its limit through the
  session; the sheet written as the lanes returned is what the close was made from. (S117, D288)
- [viewer] **A value moved back for one reason undoes what another lane set it for.** Lane B raised the Milky Way's
  `lanes.outerRadius` to 14 so the close stand's third arc got its lane; the lead's 12.5, picked for the full frame,
  left an arc at the close stand bare (the writer's guess from the values). Before a pick moves a value another lane
  set, read that lane's reason for it. (S117, D288; the documents' writer's reading)
- [close] **Thinning a defect can thin the thing itself.** The dust stopped reading as a vine or branches by becoming
  much less dust: at the full frame only the inner windings carry flecks, where the goal has a lane along every arm.
  Read the amount beside the goal, not only the kind beside the last reader's word. (S117, D288; the documents'
  writer's reading)

## From S118 (BUILD_VIII rows 162-166: four Opus lanes, three early readers, a reviewer and a documents' writer; the Fable lead and gate)

- [close] **Four lanes each "nearer at both ranges" made a head further on four of six stands.** Each lane judged its
  change against a baseline the other lanes were also changing, and each pushed its own item hard to see it (4000
  stars, a full-strength tatter, a 21 kpc haze, 900 sparks, a 0.12 halo). A lane hands back at the LEAST strength that
  shows its change, the strength named as the lead's to raise; the first thing done with a merged head is a reading,
  not a pick. (S118, D289)
- [close] **"Softer", "more", "wider" in a brief are directions without an end.** Three of the first reading's losses
  were a lane doing exactly what its brief said past the point where it helped (the softer pink "nearly lost"; the
  disc filling its frame became a fog). A brief gives the end to stop at: a picture, or "no further than X". (S118,
  D289)
- [close] **A reader's words are relative to what is beside the frame.** S117's reader called its dust "small twigs";
  S118's reader, beside the new dust, called the same strokes "smoky wisps". Keep the last close's frames as the
  baseline every reader sees, and read a complaint about the baseline as "not yet the goal", not "anything else is
  better". (S118, D289)
- [close] **Taking a change back is a pick like any other, and it works.** Each reading named its losses, the lead moved
  only the values behind them toward the last close's, and the next reading was better (four stands further, then two,
  then none). What survives three readings is small and real. (S118, D289, ruling 178)
- [viewer] **A statistic can move toward the goal while the picture moves away.** The outer colour under the grey tint;
  the points count under 900 sparks. The tool's numbers rank nothing by themselves: read them beside a reader's words.
  (S118, D289, ruling 168)
- [infra] **Take the time from the machine when writing it down.** The lead's own notes ran two hours out for half the
  session (times carried in memory across a context summary). (S118, D289)
- [viewer] **Re-placing what sits on a curve changes its kind, not only its place.** Longer arms re-drew the random
  sequence that places the pink: the same amount of pink (2921 px against 2935) came back as small dots and even beads,
  the largest blot 342 px -> 99 px. After a change to the ridges, read the things placed on them as new drawing.
  (S118, D289; the third reader's and the documents' writer's readings)
- [viewer] **A smooth fall turned into bands is a loss even when each band is faint.** The outer haze of the Milky
  Way's full frame, smooth at S117, shows a soft darker arc and a lighter one beyond the outermost arm since the arms
  were lengthened; three readers named it three ways ("secondary ring", "radial streaks") and none at a glance. Crop
  the outer third at every change of the arms' reach. (S118, D289; the documents' writer's reading)

## From S119 (BUILD_VIII rows 167-170: three Opus lanes, two early readers, a reviewer and a documents' writer; the Fable lead and gate)

- [close] **A brief with an END works.** Two lanes stopped and said "not reached" instead of turning things up, one
  left every default off, and the first reading found nothing to take out of the dust or to undo wholesale - against
  S118, where four "nearer" hand-backs merged into four stands further. The cost of a failed attempt fell from a
  session's picks to a paragraph of findings. (S119, D290, ruling 184)
- [viewer] **A builder's own measure can agree with the goal while the picture does not.** Lane A's dust matched the
  goal's darkness ratio (0.81 against 0.83) and a reader measured its colour as lighter and BLUER, not browner. Ask
  for the colour of the thing itself in the frame (the pixels' RGB), not only a ratio. (S119, D290)
- [viewer] **An offline prototype finds the kind; the viewer's own compositing can still undo it.** A tint that was
  brown over a captured frame turned blue-grey inside the march. Carry ONE prototype candidate into the viewer early
  and compare the two images before building the rest. (S119, D290, ruling 182)
- [viewer] **Two features that read one map are one feature for the purpose of tuning.** The dust's width moved the
  pink and the stars along every arm (and explains S118's pink re-placing itself at every dust round). Before tuning
  a map key, list who reads the map. (S119, D290)
- [close] **The lead's first pick overshot again.** Too few stars became salt: between a reading that says "too
  little" and the pick, the step should be HALF of what the variants make look right on a sheet - a sheet of small
  tiles flatters brightness and density. (S119, D290)
- [infra] **A background capture that hangs leaves a builder waiting for a notification that never comes.** Lane A
  lost 80 minutes (a rebuild while the fast capture tool was loading: its chunks 404). The lead's hourly check must
  look at each agent's last file time, not only at whether it is "running". (S119, D290)
- [viewer] **Two complaints about one thing may need two controls.** The step back answered the "salt" between the
  Milky Way's arms (the field stars, `sparklefield`) and eased the "frosting" of its inner arms only a little: the
  frosting is the arms' own sparkle packed on the brightest ribbons, which the field-star controls do not reach. Name
  the control behind each word before picking. (S119, D290; the documents' writer's reading - the cause a guess from
  the values, not tested)
- [viewer] [close] **A timing is compared only between runs that start from the same state.** NGC 4414's first frame
  read "ten times slower" (3.1 min against 19 s in two gate logs; 2.7 to 4 min against 57 s in the review) and was
  taken for a new shader's compile cost. It was the ORDER of work in one browser: at S118 the Milky Way's first frame
  had already linked the programs NGC 4414 shares, and at S119 one of them (the sharp points', dropped from the
  Milky Way with its bright-stars layer) was linked on NGC 4414's side instead. `main`'s own build, timed from a
  fresh browser, was as slow. Run the baseline again from the same start; do not quote it from an old log. (S119,
  D290, ruling 186)

## From S120 (BUILD_VIII rows 171-174: three Opus lanes, a second pass, three early readers, a reviewer and a documents' writer; the Fable lead and gate)

- [viewer] **"Where does it come from" before "how big should it be".** The Milky Way's large stars wore a milky
  skirt that was the BLOOM spreading their bright cores, found in one capture with the stars drawn after the bloom.
  Two rounds of sizes and gains on the wrong cause gave lamps, then puffs. (S120, D291, ruling 192)
- [close] **A reader can choose among variants captured on one build in the same reading.** The third reader was
  given three sizes of the large stars beside the merged head and chose one; the pick was then already read, and the
  session saved a round. (S120, D291)
- [viewer] **A prototype that paints on the finished picture skips every stage after the one it imitates.** S119's
  dust tint was brown on the graded image and blue-grey before the grade. Prototype at the stage where the thing will
  be drawn, or measure the stages' effect first (the grade neutral, the bloom off) - one capture each. (S120, D291,
  ruling 189)
- [viewer] **The link time of a shader is the call tree its compiler inlines, not its length or its loops.** The same
  function called three times cost three times; a function never called cost nothing. Measure by stubbing, one program
  per fresh browser. (S120, D291, ruling 190)
- [infra] **An app restart loses nothing if every builder commits at each step and keeps its notes current** - both
  cut-off builders did, and both were resumed by a message that told them where they stood. What it does lose is every
  local server: say so in the resume message. (S120, D291)
- [close] **A builder that hands back early by mistake has still handed back findings**: read them, answer what was
  asked, and send it on. (S120, D291)
- [viewer] **A gain made by removing the old fault can take the old fault's good side with it.** The lavender-white
  points that frosted the inner arms were also their sparkle: made blue-white and dimmer, the arms read a step bluer and
  a step flatter against their haze at the close stand, still frosted. When a reader says "still X, and a step less Y",
  the two are one control. (S120, D291; the documents' writer's reading)

