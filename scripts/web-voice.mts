/**
 * Zero-LLM-token browser automation for ElevenLabs Web UI over Chrome DevTools (CDP).
 * Connects to your already-logged-in Chrome window, generates each line in order,
 * waits for each MP3 to land in <downloads-folder>, and syncs public/<id>/voice/ + timing.json.
 *
 * Prereq (once): launch Chrome with `--remote-debugging-port=9222` and log in to elevenlabs.io.
 * Usage:
 *   npm run voice:web -- <id> [--dir=<downloads-folder>] [--cdp=http://127.0.0.1:9222] [--from=1]
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { chromium } from "playwright-core";
import { defs } from "../src/data";
import { speakable } from "./lexicon";

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--")) as keyof typeof defs;
const def = defs[id];
if (!def) {
  console.error(`Usage: npm run voice:web -- <short-id> [--dir=<downloads-folder>] [--cdp=http://127.0.0.1:9222] [--from=1]`);
  process.exit(1);
}

const cdpUrl = args.find((a) => a.startsWith("--cdp="))?.split("=")[1] ?? "http://127.0.0.1:9222";
const dlDir = path.resolve(args.find((a) => a.startsWith("--dir="))?.slice(6) || path.join(homedir(), "Downloads"));
const fromIdx = Math.max(1, Number(args.find((a) => a.startsWith("--from="))?.split("=")[1] ?? "1"));

const lines = def.scenes.flatMap((sc) =>
  sc.sentences.map((s) => speakable(s.say ?? s.text)),
);

function listMp3s(): Set<string> {
  if (!existsSync(dlDir)) return new Set();
  return new Set(
    readdirSync(dlDir).filter((f) => f.startsWith("ElevenLabs_") && f.endsWith(".mp3")),
  );
}

async function waitForNewMp3(before: Set<string>, timeoutMs = 45_000): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    for (const f of listMp3s()) {
      if (!before.has(f)) {
        const full = path.join(dlDir, f);
        const s1 = statSync(full).size;
        await new Promise((r) => setTimeout(r, 350));
        const s2 = statSync(full).size;
        if (s2 > 0 && s1 === s2) return f;
      }
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for new ElevenLabs_*.mp3 in ${dlDir}`);
}

async function main() {
  let browser;
  try {
    browser = await chromium.connectOverCDP(cdpUrl);
  } catch {
    console.error(
      `\nCould not connect to Chrome at ${cdpUrl}.\nStart Chrome with:  chrome.exe --remote-debugging-port=9222\nThen log in to https://elevenlabs.io/app/speech-synthesis/text-to-speech and re-run.\n`,
    );
    process.exit(1);
  }

  const context = browser.contexts()[0];
  let page = context.pages().find((p) => p.url().includes("elevenlabs.io/app/speech-synthesis"));
  if (!page) {
    page = await context.newPage();
    await page.goto("https://elevenlabs.io/app/speech-synthesis/text-to-speech", { waitUntil: "domcontentloaded" });
  }
  await page.bringToFront();

  // Check for login or verification gates — never bypass, stop and notify user
  if (page.url().includes("sign-in") || page.url().includes("login")) {
    console.error("ElevenLabs requires sign-in. Please log in in the open Chrome window and re-run.");
    process.exit(1);
  }
  const challenge = await page.locator("iframe[src*='turnstile'], iframe[src*='captcha']").count();
  if (challenge > 0) {
    console.error("Verification challenge detected. Please complete it in Chrome and re-run.");
    process.exit(1);
  }

  const input = page.locator("textarea, [contenteditable='true']").first();
  await input.waitFor({ state: "visible", timeout: 15_000 });

  for (let i = fromIdx - 1; i < lines.length; i++) {
    const text = lines[i];
    console.log(`[${i + 1}/${lines.length}] ${text}`);

    await input.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
    await input.fill(text);

    const genBtn = page.locator("button:has-text('Generate speech'), button:has-text('Generate')").first();
    await genBtn.waitFor({ state: "visible", timeout: 10_000 });
    await genBtn.click();

    // Wait for generation to finish (Generate button re-enables or Download button becomes enabled)
    const dlBtn = page.locator("button[aria-label*='Download' i], a[download], button:has-text('Download')").first();
    await page.waitForTimeout(1500);
    await dlBtn.waitFor({ state: "visible", timeout: 45_000 });

    const before = listMp3s();
    await dlBtn.click();
    const saved = await waitForNewMp3(before);
    console.log(`  -> downloaded ${saved}`);
  }

  console.log("\nAll lines downloaded! Syncing to public/ and timing.json...");
  execFileSync("node", ["--import", "tsx", "scripts/import-voice.mts", id, "sync", `--dir=${dlDir}`], {
    stdio: "inherit",
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
