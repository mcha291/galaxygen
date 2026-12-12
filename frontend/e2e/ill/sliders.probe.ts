// The illustrative sliders' stall (S107, BUILD_VIII section 6, "the cost of the sliders"): the view at a template's own
// stand under the illustrative look, then one slider of the Tuning panel's Illustrative group moved at a time, as the
// owner drags it; for each move the longest gap between two animation frames from the move until the picture is drawn
// again (the panel's "rebuilding" mark gone and a second more), the long tasks, and the layer's own stage measures
// (feature.ts illMeasure: `ill map <feature>`, `ill compose`, `ill upload`, `ill sparkle`, ...), with the WebGL texture
// uploads timed here. A probe, not a test of a picture: it fails only where a move stalls the view past GALAXYGEN_ILL_STALL_MS
// (default: no bound, the numbers only).
//
//   GALAXYGEN_E2E_PORT=8031 npx --prefix frontend playwright test -c frontend/playwright.ill.config.ts
//   GALAXYGEN_ILL_OUT=<file.json> also writes the numbers there.

import { writeFileSync } from "node:fs";

import { type Page, expect, test } from "@playwright/test";

import { LOOK_STORAGE_KEY, storageKeyFor } from "../../src/galaxy/tuning";
import { MODE_BUTTON, READY } from "../settings";

interface Move {
  template: "milky_way" | "ngc_4414";
  label: string;
  filter: string;
  /** Each a move to that value, or a slow drag through the values (a step every DRAG_MS: each settles and is asked of the worker while the last one builds). */
  values: (number | number[])[];
  /** R115: an extra move (R115_EXTRA=1), skipped where the build has no such slider. */
  extra?: boolean;
}

const DRAG_MS = 300;

/** The sliders moved, by their panel name (TuningPanel illName: "<feature label>: <control label>"), each a few times. */
const MOVES: Move[] = [
  { template: "milky_way", label: "arms: skeleton pitch", filter: "skeleton pitch", values: [1.05, 0.95, 1, [1.04, 1.08, 1.12, 1.16, 1.1, 1.04, 1]] },
  { template: "milky_way", label: "dust lanes: strand width", filter: "strand width", values: [50, 40, 45] },
  { template: "milky_way", label: "dust lanes: lane depth", filter: "lane depth", values: [1.8, 1.4, 1.6] },
  // S114: S113's new Milky Way controls - the arms' glow band (a map plane), the sparkle's count and its turquoise (a
  // per-point noise read when the tiers are rebuilt), and the lanes kept to their arm's band (ridgeAt per texel).
  { template: "milky_way", label: "arms: glow band width", filter: "glow band width", values: [1.6, 1.2, 1.4] },
  { template: "milky_way", label: "arms: sparkle points", filter: "sparkle points", values: [300000, 340000, 320000] },
  { template: "milky_way", label: "arms: sparkle turquoise", filter: "sparkle turquoise", values: [0.4, 0.8, 0.6] },
  { template: "milky_way", label: "dust lanes: skeleton lanes: kept to the band", filter: "kept to the band", values: [0, 2, 1] },
  // S113: NGC 4414 draws no threads since S107 (the two thread sliders, relabelled at S113, move nothing there): two controls that do.
  { template: "ngc_4414", label: "flocculent network: dust mesh", filter: "dust mesh", values: [1.4, 1.0, 1.2, [1.3, 1.5, 1.7, 1.4, 1.2]] },
  { template: "ngc_4414", label: "flocculent network: star clouds: gain", filter: "star clouds: gain", values: [5, 6, 5.5] },
  // R115 (reviewer, local): S115's new controls - the wing (a map plane), the lane's line (the lanes' plane and the
  // regions strung on it), the paint (a uniform), the third sparkle tier, the heaps (a uniform).
  ...(process.env.R115_EXTRA === "1"
    ? ([
        { template: "milky_way", label: "arms: glow wing's width", filter: "glow wing's width", values: [5, 7, 6] },
        { template: "milky_way", label: "dust lanes: lane offset", filter: "lane offset", values: [40, 20, 0] },
        { template: "milky_way", label: "dust lanes: ink paint", filter: "ink paint", values: [0.2, 0.05, 0.1] },
        { template: "milky_way", label: "arms: brightest sparkle share", filter: "brightest sparkle share", values: [0.02, 0.005, 0.012] },
        { template: "ngc_4414", label: "flocculent network: heaps: contrast", filter: "heaps: contrast", values: [0.6, 0.2, 0.4] },
      ].map((m) => ({ ...m, extra: true })) as Move[])
    : []),
  // R116 (reviewer): S116's new controls - the wrap (the skeleton, so every arm plane), the cloudlets and the rounded
  // bar (uniforms), NGC 4414's heaps (a uniform). Skipped where the build has no such slider.
  ...(process.env.R116_EXTRA === "1"
    ? ([
        { template: "milky_way", label: "arms: arms wrap the bar", filter: "arms wrap the bar", values: [0.4, 0.45, 0.5] },
        { template: "milky_way", label: "arms: arm cloudlets", filter: "arm cloudlets", values: [2, 4, 3] },
        { template: "milky_way", label: "arms: added bar as an ellipse", filter: "added bar as an ellipse", values: [0.5, 0.8, 1] },
        { template: "ngc_4414", label: "flocculent network: heaps: light", filter: "heaps: light", values: [1, 1.6, 1.3] },
      ].map((m) => ({ ...m, extra: true })) as Move[])
    : []),
  // R117 (reviewer): S117's new controls - the wrap's least pitch (the skeleton: every arm plane), the bloom's wide share
  // (the bloom pass), the bands' gaps and the inner whorl (uniforms; the gaps also re-place the sharp sparks, whose band
  // level is read in JavaScript on the main thread), the sparks kept off the bands. Skipped where the build has none.
  ...(process.env.R117_EXTRA === "1"
    ? ([
        { template: "milky_way", label: "arms: wrap's least pitch", filter: "wrap's least pitch", values: [10, 3, 6] },
        { template: "milky_way", label: "grade: bloom wide share", filter: "bloom wide share", values: [0.5, 1, 0] },
        { template: "ngc_4414", label: "flocculent network: dust bands: broken", filter: "dust bands: broken", values: [0.5, 0.1, 0.25] },
        { template: "ngc_4414", label: "flocculent network: inner whorl: depth", filter: "inner whorl: depth", values: [1, 2, 1.6] },
        { template: "ngc_4414", label: "flocculent network: sharp sparks off the dust bands", filter: "sharp sparks off the dust bands", values: [0, 0.5, 1] },
      ].map((m) => ({ ...m, extra: true })) as Move[])
    : []),
  // R118 (reviewer): S118's new controls - the lanes' tatter (a uniform) and spot spacing (the lanes' plane), the outer
  // tint (a uniform) and the arms' reach (the skeleton: every arm plane), the sharp sparks' knots (placed in JavaScript
  // on the main thread, every member tested against the bands' twin) and the inner whorl's texture (a uniform).
  ...(process.env.R118_EXTRA === "1"
    ? ([
        { template: "milky_way", label: "dust lanes: tatter", filter: "tatter", values: [0.5, 0.8, 1] },
        { template: "milky_way", label: "dust lanes: spot spacing", filter: "spot spacing", values: [1.3, 1.7, 1.5] },
        { template: "milky_way", label: "arms: outer disc grey-lavender", filter: "grey-lavender", values: [1, 1.3, 1.5] },
        { template: "milky_way", label: "arms: arms' reach", filter: "arms' reach", values: [15, 16, 15.5] },
        // Lane C: the bright stars re-placed on the main thread (ridgeAt at each of count x 20 ridge samples).
        { template: "milky_way", label: "bright stars: bright stars", filter: "bright stars", values: [3000, 5000, 4000] },
        { template: "milky_way", label: "bright stars: bright stars in the hearts", filter: "in the hearts", values: [1, 3, 2] },
        { template: "ngc_4414", label: "flocculent network: sharp sparks: steepness in a knot", filter: "steepness in a knot", values: [1.5, 2.1, 1.8] },
        { template: "ngc_4414", label: "flocculent network: sharp sparks: band margin", filter: "band margin", values: [1.5, 2.1, 1.8] },
        { template: "ngc_4414", label: "flocculent network: sharp sparks per group", filter: "sharp sparks per group", values: [4, 8, 6] },
        { template: "ngc_4414", label: "flocculent network: inner whorl: texture size", filter: "inner whorl: texture size", values: [0.4, 0.7, 0.55] },
      ].map((m) => ({ ...m, extra: true })) as Move[])
    : []),
  // R119 (reviewer): S119's new controls - the lanes' smudge and the tatter's contrast (uniforms), the regions' pink core
  // (the regions re-placed on the main thread, as coreBlue), the bright stars' white (re-placed; after R118's count
  // moves, which leave stars to whiten) and glow (a uniform), NGC 4414's puffs (uniforms). Skipped where the build has none.
  ...(process.env.R119_EXTRA === "1"
    ? ([
        { template: "milky_way", label: "dust lanes: smudge", filter: "smudge", values: [0.5, 1, 0] },
        { template: "milky_way", label: "dust lanes: tatter: contrast", filter: "tatter: contrast", values: [2, 1, 3] },
        { template: "milky_way", label: "HII regions: core: toward the pink", filter: "toward the pink", values: [0.5, 0.8, 1] },
        { template: "milky_way", label: "bright stars: bright stars white", filter: "bright stars white", values: [0.5, 1, 0] },
        { template: "milky_way", label: "bright stars: bright stars' glow", filter: "bright stars' glow", values: [1, 2, 0] },
        { template: "ngc_4414", label: "flocculent network: dust bands: puffs through", filter: "puffs through", values: [0.5, 1, 0.85] },
        { template: "ngc_4414", label: "flocculent network: dust bands: puffs lit", filter: "puffs lit", values: [0.8, 0, 0.4] },
        { template: "ngc_4414", label: "flocculent network: dust bands: puff size", filter: "puff size", values: [200, 300, 250] },
      ].map((m) => ({ ...m, extra: true })) as Move[])
    : []),
  // R120 (reviewer): S120's new controls - the brightest sparkle tier's steps, size, glow and spacing (re-split / re-placed
  // on the main thread, each step its own points object and sprite), the smudge's width taps and scatter (uniforms), the
  // floc network's depth from 0 on the Milky Way (its feature stops being inert: every large program's text rebuilt and
  // relinked), and NGC 4414's sparks from 0. Skipped where the build has none.
  ...(process.env.R120_EXTRA === "1"
    ? ([
        { template: "milky_way", label: "arms: brightest sparkle steps", filter: "brightest sparkle steps", values: [4, 2, 3] },
        { template: "milky_way", label: "arms: brightest sparkle size", filter: "brightest sparkle size", values: [16, 32, 8] },
        { template: "milky_way", label: "arms: brightest sparkle glow", filter: "brightest sparkle glow", values: [0.6, 0, 0.3] },
        { template: "milky_way", label: "arms: brightest sparkle spacing", filter: "brightest sparkle spacing", values: [0.5, 0, 0.25] },
        { template: "milky_way", label: "dust lanes: smudge: width taps", filter: "smudge: width taps", values: [100, 0] },
        { template: "milky_way", label: "dust lanes: smudge: scatter", filter: "smudge: scatter", values: [100, 0] },
        { template: "milky_way", label: "flocculent network: network depth", filter: "network depth", values: [0.5, 0] },
        { template: "ngc_4414", label: "flocculent network: sparks", filter: "sparks", values: [0, 340] },
      ].map((m) => ({ ...m, extra: true })) as Move[])
    : []),
];

const BOUND = Number(process.env.GALAXYGEN_ILL_STALL_MS ?? "Infinity");

declare const window: Window & {
  __galaxygenFrameSum?: () => { sum: number[] };
  __illProbe?: { frames: number[]; tasks: { start: number; ms: number }[]; on: boolean; busyUntil: number; d1: boolean; samples: number; wrong: string[] };
  __galaxygenIllPending?: () => number;
  __galaxygenIllJobs?: () => {
    posted: number;
    seeded: number;
    skipped: number;
    here: number;
    failed: number;
    times: Record<string, { ms: number; roundTripMs: number }>;
    mainBuilds?: Record<string, number>;
    mainMiss?: string | null;
  };
};

async function press(page: Page, label: string, siblingOf?: string) {
  const exact = (name: string) => page.getByRole("button", { name, exact: true });
  const button = siblingOf ? exact(siblingOf).locator("xpath=..").getByRole("button", { name: label, exact: true }) : exact(label);
  if ((await button.getAttribute("aria-pressed")) !== "true") await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
}

/** The frame's light lit and the same number four probes running. */
async function still(page: Page) {
  let last = "";
  let n = 0;
  const deadline = Date.now() + READY.timeoutMs;
  while (n < 4) {
    if (Date.now() > deadline) throw new Error("the view was not still");
    await page.waitForTimeout(500);
    const s = ((await page.evaluate(() => window.__galaxygenFrameSum?.().sum)) ?? []).join(",");
    n = s !== "" && s !== "0,0,0" && s === last ? n + 1 : 0;
    last = s;
  }
}

const rebuilding = (page: Page) => page.getByRole("status").filter({ hasText: "rebuilding" });

for (const template of ["milky_way", "ngc_4414"] as const) {
  test(`the illustrative sliders' stall on ${template}`, async ({ page }) => {
    // R116: the extra moves lengthen the Milky Way's run past the config's 600 s.
    if (process.env.R115_EXTRA === "1" || process.env.R116_EXTRA === "1" || process.env.R117_EXTRA === "1" || process.env.R118_EXTRA === "1" || process.env.R119_EXTRA === "1" || process.env.R120_EXTRA === "1") test.setTimeout(1_500_000);
    await page.addInitScript(
      ([lookKey, tuningKey]) => {
        localStorage.setItem(lookKey, "illustrative");
        localStorage.setItem(tuningKey, "{}");
        // Every animation frame's time and every long task while `on`; every WebGL texture upload timed as `ill upload`
        // (one of a megabyte or more) - the main thread's share of it, which is what stalls a frame.
        const probe = { frames: [] as number[], tasks: [] as { start: number; ms: number }[], on: false, busyUntil: 0, d1: false, samples: 0, wrong: [] as string[] };
        (window as unknown as { __illProbe: typeof probe }).__illProbe = probe;
        const tick = (t: number) => {
          // Rule D1 (S107): at every frame, the galaxy the map and the sparkle drawn were built for against the field's.
          if (probe.d1) {
            type DrawnFor = { map: string | null; mapDrawn: boolean; field: string | null; sparkle: (string | null)[] };
            const d = (window as unknown as { __galaxygenIllDrawnFor?: () => DrawnFor | null }).__galaxygenIllDrawnFor?.();
            if (d) {
              probe.samples += 1;
              if (d.mapDrawn && d.map !== d.field) probe.wrong.push(`map of ${d.map} on ${d.field}`);
              for (const sp of d.sparkle) if (sp !== d.field) probe.wrong.push(`sparkle of ${sp} on ${d.field}`);
            }
          }
          if (probe.on) {
            probe.frames.push(t);
            // the last frame at which an illustrative build was still owed (the picture not yet the move's)
            const pending = (window as unknown as { __galaxygenIllPending?: () => number }).__galaxygenIllPending?.() ?? 0;
            if (pending > 0) probe.busyUntil = t;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        try {
          new PerformanceObserver((list) => {
            if (!probe.on) return;
            for (const e of list.getEntries()) probe.tasks.push({ start: e.startTime, ms: e.duration });
          }).observe({ type: "longtask", buffered: false });
        } catch {
          // no long-task timing in this browser
        }
        for (const proto of [WebGL2RenderingContext.prototype]) {
          for (const name of ["texImage2D", "texSubImage2D"] as const) {
            const original = proto[name] as (...args: unknown[]) => void;
            (proto as unknown as Record<string, unknown>)[name] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
              const started = performance.now();
              original.apply(this, args);
              const ms = performance.now() - started;
              // texImage2D(target, level, internalformat, width, height, ...); texSubImage2D(target, level, x, y, width, height, ...)
              const at = name === "texImage2D" ? 3 : 4;
              const w = typeof args[at] === "number" ? (args[at] as number) : 0;
              const h = typeof args[at + 1] === "number" ? (args[at + 1] as number) : 0;
              if (w * h >= 250_000) performance.measure(`ill upload ${name} ${w}x${h}`, { start: started, duration: ms });
            };
          }
        }
      },
      [LOOK_STORAGE_KEY, storageKeyFor(template, "illustrative")] as const,
    );
    await page.goto("/");
    await page.waitForFunction(() => !!window.__galaxygenFrameSum, null, { timeout: READY.timeoutMs });
    const served = (await (await page.request.get("/api/templates")).json()) as { templates: { name: string; label: string }[] };
    await press(page, served.templates.find((t) => t.name === template)!.label);
    await press(page, MODE_BUTTON.field, MODE_BUTTON.stars);
    await expect(page.getByRole("button", { name: "illustrative", exact: true })).toHaveAttribute("aria-pressed", "true");
    await still(page);
    await page.getByRole("button", { name: /Tuning — display choices/ }).click();
    const rows: Record<string, unknown>[] = [];
    for (const move of MOVES.filter((m) => m.template === template)) {
      await page.getByRole("searchbox", { name: "Filter the illustrative controls" }).fill(move.filter);
      const slider = page.getByRole("slider", { name: move.label, exact: true });
      // R115: an extra move whose slider this build does not have (an older build) is said and skipped.
      if (move.extra && (await slider.count()) === 0) {
        console.log(`ill-probe ${template} "${move.label}": no such slider on this build, skipped`);
        continue;
      }
      await expect(slider).toBeVisible();
      for (const value of move.values) {
        await page.waitForTimeout(1500);
        await page.evaluate(() => {
          performance.clearMeasures();
          window.__illProbe!.frames.length = 0;
          window.__illProbe!.tasks.length = 0;
          window.__illProbe!.busyUntil = 0;
          window.__illProbe!.on = true;
        });
        const t0 = await page.evaluate(() => performance.now());
        const steps = Array.isArray(value) ? value : [value];
        for (const [i, v] of steps.entries()) {
          if (i > 0) await page.waitForTimeout(DRAG_MS);
          await slider.fill(String(v));
        }
        // The move's effect: the mark comes (a map-shaping slider) and goes; then a second more of frames.
        await page.waitForTimeout(400);
        await expect(rebuilding(page)).toHaveCount(0, { timeout: 30_000 });
        await page.waitForFunction(() => (window.__galaxygenIllPending?.() ?? 0) === 0, null, { timeout: 30_000 });
        await page.waitForTimeout(1000);
        const got = await page.evaluate((from) => {
          const p = window.__illProbe!;
          p.on = false;
          const frames = p.frames.filter((t) => t >= from);
          let gap = 0;
          for (let i = 1; i < frames.length; i += 1) gap = Math.max(gap, frames[i] - frames[i - 1]);
          const stages: Record<string, { n: number; ms: number; max: number }> = {};
          for (const e of performance.getEntriesByType("measure")) {
            if (!e.name.startsWith("ill ") || e.startTime < from) continue;
            const s = (stages[e.name] ??= { n: 0, ms: 0, max: 0 });
            s.n += 1;
            s.ms += e.duration;
            s.max = Math.max(s.max, e.duration);
          }
          const tasks = p.tasks.filter((t) => t.start >= from).map((t) => Math.round(t.ms));
          return { gap, frames: frames.length, stages, tasks, drawnMs: p.busyUntil > from ? p.busyUntil - from : 0 };
        }, t0);
        const jobs = await page.evaluate(() => window.__galaxygenIllJobs?.() ?? null);
        const row = { template, slider: move.label, value, gapMs: Math.round(got.gap), drawnMs: Math.round(got.drawnMs), frames: got.frames, longTasksMs: got.tasks, stages: got.stages, jobs };
        rows.push(row);
        const stageWords = Object.entries(got.stages)
          .sort((a, b) => b[1].max - a[1].max)
          .map(([k, s]) => `${k.slice(4)} ${s.max.toFixed(0)}${s.n > 1 ? `x${s.n}` : ""}`)
          .join(", ");
        console.log(`ill-probe ${template} "${move.label}" -> ${Array.isArray(value) ? `a drag ${value.join(" > ")}` : value}: longest frame gap ${got.gap.toFixed(0)} ms; long tasks [${got.tasks.join(", ")}] ms; stages: ${stageWords}`);
        if (jobs)
          console.log(
            `ill-probe   worker: ${jobs.posted} posted, ${jobs.seeded} seeded, ${jobs.skipped} skipped, ${jobs.here} on the main thread, ${jobs.failed} failed; ` +
              `last map ${jobs.times.map.ms.toFixed(0)} ms in the worker (${jobs.times.map.roundTripMs.toFixed(0)} round trip), ` +
              `last sparkle ${jobs.times.sparkle.ms.toFixed(0)} ms (${jobs.times.sparkle.roundTripMs.toFixed(0)}); the picture the move's ${got.drawnMs.toFixed(0)} ms after it`,
          );
        // S109 (A4): the named memos built on the main thread while the worker builds the map (none, by the map
        // contract), and the last one's inputs against its last seed - a plane built here shows by name.
        if (jobs)
          console.log(
            `ill-probe   main-thread named builds: ${JSON.stringify(jobs.mainBuilds ?? {})}${jobs.mainMiss ? `; last: ${jobs.mainMiss}` : ""}`,
          );
      }
    }
    // Rule D1: the template switched away and back; at no frame is the other galaxy's map or sparkle drawn on a field.
    await page.evaluate(() => {
      window.__illProbe!.d1 = true;
    });
    const other = served.templates.find((t) => t.name !== template && (t.name === "milky_way" || t.name === "ngc_4414"))!;
    for (const to of [other.label, served.templates.find((t) => t.name === template)!.label]) {
      await press(page, to);
      await page.waitForTimeout(500);
      await page.waitForFunction(() => (window.__galaxygenIllPending?.() ?? 0) === 0, null, { timeout: READY.timeoutMs });
      await still(page);
    }
    const d1 = await page.evaluate(() => ({ samples: window.__illProbe!.samples, wrong: window.__illProbe!.wrong }));
    console.log(`ill-probe ${template}: switched to ${other.name} and back, ${d1.samples} frames checked, ${d1.wrong.length} showing another galaxy's map or sparkle${d1.wrong.length ? `: ${[...new Set(d1.wrong)].join("; ")}` : ""}`);
    expect(d1.samples).toBeGreaterThan(0);
    expect(d1.wrong).toEqual([]);
    if (process.env.GALAXYGEN_ILL_OUT) {
      const out = process.env.GALAXYGEN_ILL_OUT.replace(".json", `.${template}.json`);
      writeFileSync(out, JSON.stringify(rows, null, 2));
    }
    for (const r of rows) expect(r.gapMs as number, `${r.slider} -> ${r.value}`).toBeLessThanOrEqual(BOUND);
  });
}
