// The blank frame at a look switch (S117 lane D, BUILD_VIII section 6): the Milky Way landed and still, then the look
// toggled several times; round each toggle every frame the browser COMPOSITES (the DevTools screencast, not the scene's
// own probe) is written to GALAXYGEN_BLANK_DIR as <switch>-<ms after the click>.jpg, with the canvas's box in
// canvas.json, for a reader of each frame's mean light over the canvas (S117 lane D's: the lead's s117/d/blank_read.py). A probe, not a test: it
// fails only on a page error.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { type Page, expect, test } from "@playwright/test";

import { LOOK_STORAGE_KEY } from "../../src/galaxy/tuning";
import { MODE_BUTTON, READY } from "../settings";

declare const window: Window & { __galaxygenFrameSum?: () => { sum: number[] } };

async function press(page: Page, label: string, siblingOf?: string) {
  const exact = (name: string) => page.getByRole("button", { name, exact: true });
  const button = siblingOf ? exact(siblingOf).locator("xpath=..").getByRole("button", { name: label, exact: true }) : exact(label);
  if ((await button.getAttribute("aria-pressed")) !== "true") await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
}

async function still(page: Page) {
  let last = -1;
  let n = 0;
  const deadline = Date.now() + READY.timeoutMs;
  while (n < 4) {
    if (Date.now() > deadline) throw new Error("not still");
    await page.waitForTimeout(500);
    const s = await page.evaluate(() => window.__galaxygenFrameSum?.().sum ?? null);
    const v = s ? s[0] + s[1] + s[2] : -1;
    n = v > 0 && v === last ? n + 1 : 0;
    last = v;
  }
}

test("the look toggled: every composited frame round each switch", async ({ page }) => {
  const out = process.env.GALAXYGEN_BLANK_DIR ?? "e2e/.output/blank";
  const switches = Number(process.env.GALAXYGEN_BLANK_SWITCHES ?? "6");
  const window_ms = Number(process.env.GALAXYGEN_BLANK_MS ?? "3000");
  mkdirSync(out, { recursive: true });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") console.log(`console ${m.type()}: ${m.text().slice(0, 300)}`);
  });
  await page.addInitScript(([key]) => localStorage.setItem(key, "illustrative"), [LOOK_STORAGE_KEY] as const);
  await page.goto("/");
  await page.waitForFunction(() => !!window.__galaxygenFrameSum, null, { timeout: READY.timeoutMs });
  await press(page, "Milky Way");
  await press(page, MODE_BUTTON.field, MODE_BUTTON.stars);
  await still(page);
  const cdp = await page.context().newCDPSession(page);
  const boxes: Record<string, unknown> = {};
  for (let s = 0; s < switches; s += 1) {
    const box = await page.evaluate(() => {
      const r = document.querySelector("canvas")!.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, vw: window.innerWidth, vh: window.innerHeight };
    });
    boxes[String(s)] = box;
    const t0 = Date.now();
    let click = 0;
    const frames: { t: number; data: string }[] = [];
    const onFrame = (f: { data: string; sessionId: number }) => {
      frames.push({ t: Date.now() - t0, data: f.data });
      void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => undefined);
    };
    cdp.on("Page.screencastFrame", onFrame);
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 80, everyNthFrame: 1 });
    await page.waitForTimeout(300);
    click = Date.now() - t0;
    await page.getByRole("button", { name: "illustrative", exact: true }).click();
    await page.waitForTimeout(window_ms);
    await cdp.send("Page.stopScreencast");
    cdp.off("Page.screencastFrame", onFrame);
    for (const f of frames) writeFileSync(join(out, `${s}-${String(f.t - click + 1000).padStart(6, "0")}.jpg`), Buffer.from(f.data, "base64"));
    console.log(`switch ${s}: ${frames.length} frames`);
    await still(page);
    await page.waitForTimeout(1000);
  }
  writeFileSync(join(out, "canvas.json"), JSON.stringify(boxes));
  expect(errors).toEqual([]);
});
