// Run against npm run editor. Every run uses an isolated browser context.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
const cached = resolve(
  "node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe",
);
const executablePath = process.env.REMOTION_BROWSER_EXECUTABLE || (existsSync(cached) ? cached : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : { channel: "chrome" });
try {
  const errors = [];
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (err) => errors.push(err.message));
  const click = async (s) => p.locator(s).first().click();
  const ready = () => p.waitForFunction(() => document.querySelector(".saved")?.textContent === "Saved");
  await mkdir("out/editor-test", { recursive: true });
  await p.goto("http://127.0.0.1:" + (process.env.EDITOR_PORT || 4173));
  await ready();
  await p.waitForFunction(() => document.querySelector(".wave path")?.getAttribute("d")?.length > 50);
  await p.screenshot({ path: "out/editor-test/editor.png" });
  const title = p.locator(".inspector textarea");
  await title.fill("Explore");
  await title.blur();
  await click('[title^="Split"]');
  assert.equal(await p.locator(".clip.text").count(), 9);
  await click('[title^="Undo"]');
  assert.equal(await p.locator(".clip.text").count(), 8);
  await click('[title^="Redo"]');
  assert.equal(await p.locator(".clip.text").count(), 9);
  await click('[title^="Undo"]');
  const hit = p.locator(".hit").filter({ hasText: "Explore" }).first();
  const rect = await hit.boundingBox();
  assert(rect);
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await p.mouse.down();
  await p.mouse.move(rect.x + rect.width / 2 + 30, rect.y + rect.height / 2 + 20, { steps: 4 });
  await p.mouse.up();
  assert(Number(await p.getByLabel("X %").inputValue()) > 50);
  await click('[title^="Undo"]');
  assert.equal(await p.getByLabel("X %").inputValue(), "50");
  const clip = p.locator(".clip.text").first(),
    r = await clip.boundingBox();
  await p.mouse.move(r.x + r.width - 5, r.y + 10);
  await p.mouse.down();
  await p.mouse.move(r.x + r.width - 40, r.y + 10, { steps: 4 });
  await p.mouse.up();
  assert((await clip.boundingBox()).width < r.width);
  await p.getByLabel("Aspect ratio").selectOption("9:16");
  await ready();
  await p.reload();
  await ready();
  assert.equal(await title.inputValue(), "Explore");
  assert.equal(await p.getByLabel("Aspect ratio").inputValue(), "9:16");
  await click('[aria-label="Toggle keyframe"]');
  assert.equal(await p.locator(".key").count(), 1);
  await p.keyboard.press("Shift+ArrowRight");
  await p.getByLabel("X %").fill("75");
  await p.getByLabel("X %").blur();
  assert.equal(await p.locator(".key").count(), 2);
  await click(".key");
  await p.waitForTimeout(250);
  assert.equal(await p.getByLabel("X %").inputValue(), "50");
  const down = p.waitForEvent("download");
  await click(".projectMenu>button");
  await click(".dropdown button:nth-of-type(3)");
  const saved = await down;
  await saved.saveAs("out/editor-test/project.json");
  await click(".projectMenu>button");
  await click(".dropdown button");
  await p.waitForTimeout(150);
  assert.equal(await p.locator(".clip").count(), 0);
  await p.locator('input[accept=".json"]').setInputFiles("out/editor-test/project.json");
  await p.waitForTimeout(300);
  assert.equal(await p.locator(".key").count(), 2);
  console.log("PASS keyframe, auto-key, scrub, save, new project, reopen");
  await click("nav button:nth-child(2)");
  await p.locator("input[multiple]").setInputFiles("out/editor-test/editor.png");
  await p.waitForFunction(() => document.body.innerText.includes("editor.png"));
  await click(".shelf .item");
  assert.equal(await p.locator(".clip.image").count(), 5);
  assert.deepEqual(errors, []);
  if (process.argv.includes("--export")) {
    const fixture = JSON.parse(await readFile("out/editor-test/project.json", "utf8"));
    fixture.clips = fixture.clips.filter((c) => !c.start).map((c) => ({ ...c, length: 30 }));
    await p
      .locator('input[accept=".json"]')
      .setInputFiles({
        name: "tiny.studio.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(fixture)),
      });
    await p.waitForFunction(() => document.querySelector(".time")?.textContent.includes("/ 00:01:00"));
    await click("header .primary");
    await p.locator(".dialog select").last().selectOption("half");
    const download = p.waitForEvent("download", { timeout: 120000 });
    await click(".dialog .primary");
    const result = await download;
    await result.saveAs("out/editor-test/proof.mp4");
    const bytes = await readFile("out/editor-test/proof.mp4");
    assert(bytes.includes("avc1") && bytes.includes("mp4a"));
    assert.deepEqual(errors, []);
    console.log("PASS one-second MP4 with video and audio");
  }
  console.log("PASS canvas, trim, split, history, autosave, portrait and media import");
} finally {
  await browser.close();
}
