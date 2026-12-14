/**
 * One-shot visual check of a Short — the cheap replacement for rendering stills one by one.
 *   npm run check -- <id>            → out/check/<id>/sheet.png + 0.5s hook check + overlap report
 *   npm run check -- <id> --scenes=2,5   (only those scenes, 1-based; omit for hook + all scenes)
 *
 * By default it captures frame 15 (0.5s hook frame, flagging blank/heading-only hooks) AND every scene
 * where it is fullest with its last caption still showing (70% into the last line), measures body/safe
 * bounds vs caption top, and tiles all frames into ONE contact sheet (`out/check/<id>/sheet.png`).
 */
import path from "node:path";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { execFileSync, spawnSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { shorts } from "../src/data";

const id = process.argv[2];
const onlyArg = process.argv.find((a) => a.startsWith("--scenes="))?.slice(9);
const only = onlyArg ? onlyArg.split(",").map((n) => Number(n) - 1) : undefined;
const checkHook = !only && !process.argv.includes("--no-hook");
const short = id ? shorts[id] : undefined;
if (!short) {
  console.error(`Usage: npm run check -- <id> [--scenes=1,3] [--no-hook]\nKnown: ${Object.keys(shorts).join(", ")}`);
  process.exit(1);
}

const FPS = 30;
const HOOK_FRAME = 15; // 0.5s visual hook check
const MIN_HOOK_BODY_Y = 380; // heading+subhead alone stop ~320px; any card/diagram pushes >= 380px
const safeBox = !!short.look?.safe;
const SAFE = safeBox ? 1490 : 1360;
const GAP = 12;
const dir = path.join("out", "check", id);
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });

const inputProps = { short: id, voice: false, sfx: false, music: false, captions: true, musicVolume: 0, sfxVolume: 0, layoutProbe: true };
const envVariables = process.env.REMOTION_OFFLINE_FONTS
  ? { REMOTION_OFFLINE_FONTS: process.env.REMOTION_OFFLINE_FONTS }
  : undefined;
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || undefined;
const chromiumOptions = process.platform === "win32" ? { gl: "angle" as const } : undefined;

console.log("bundling…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({
  serveUrl,
  id: "ShortVideo",
  inputProps,
  envVariables,
  browserExecutable, chromiumOptions,
  timeoutInMilliseconds: 120000,
});

type ProbeLayout = { body: number; right: number; left: number; top: number; caption: number | null; overflow: string[] };
const scenes = short.scenes.map((sc, i) => ({ sc, i })).filter(({ i }) => !only || only.includes(i));
const checks: { file: string; label: string; frame: number; isHook?: boolean }[] = [];
if (checkHook) {
  checks.push({ file: "00.png", label: "hook (0.5s)", frame: Math.min(HOOK_FRAME, composition.durationInFrames - 1), isHook: true });
}
for (const [n, { sc, i }] of scenes.entries()) {
  const last = sc.sentences[sc.sentences.length - 1];
  const frame = Math.min(Math.round((last.start + last.dur * 0.7) * FPS), composition.durationInFrames - 1);
  const tag = shorts[id]?.scenes[i]?.tag ?? shorts[id]?.scenes[i]?.heading ?? "";
  checks.push({ file: `${String(n + 1).padStart(2, "0")}.png`, label: `scene ${i + 1}${tag ? ` "${tag}"` : ""}`, frame });
}

const report: string[] = [];
let flagged = 0;
for (const entry of checks) {
  let layout: ProbeLayout | undefined;
  const out = path.join(dir, entry.file);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await renderStill({
        composition, serveUrl, output: out, frame: entry.frame, inputProps, envVariables, scale: 0.4, imageFormat: "png",
        browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000,
        onBrowserLog: (log) => { if (log.text.startsWith("LAYOUT ")) layout = JSON.parse(log.text.slice(7)); },
      });
      break;
    } catch (e) {
      if (attempt === 3) throw e;
      console.log(`  ${entry.label}: retry ${attempt} (${(e as Error).message.split("\n")[0].slice(0, 80)})`);
    }
  }
  const limit = layout?.caption != null ? layout.caption - GAP : SAFE;
  const over = layout ? layout.body > limit : false;
  const issues = [
    entry.isHook && layout && layout.body < MIN_HOOK_BODY_Y ? `blank/heading-only hook at 0.5s (body ends at y=${layout.body} < ${MIN_HOOK_BODY_Y})` : "",
    over ? `OVERLAP with caption by ${layout!.body - limit}px` : "",
    safeBox && layout && layout.right > 0 && layout.right > 975 ? `cropped on tall phones: right edge x=${layout.right} > 960` : "",
    safeBox && layout && layout.right > 0 && layout.left < 105 ? `cropped on tall phones: left edge x=${layout.left} < 120` : "",
    safeBox && layout && layout.right > 0 && layout.top < 90 ? `under the phone status bar (y=${layout.top} < 90)` : "",
    layout?.overflow.length ? `text spills out of its box: ${layout.overflow.map((t) => `"${t}"`).join(", ")}` : "",
  ].filter(Boolean);
  const bad = issues.length > 0;
  if (bad) flagged++;
  report.push(`${bad ? "✗" : "✓"} ${entry.label} @${entry.frame}: elements end y=${layout?.body ?? "?"}${safeBox ? ` x=${layout?.right ?? "?"}` : ""}, caption top ${layout?.caption ?? "—"}${bad ? `  ← ${issues.join(" · ")}` : ""}`);
}

const cols = Math.min(4, checks.length);
const rows = Math.ceil(checks.length / cols);
const sheet = path.join(dir, "sheet.png");
let sheetMade = false;
const findFfmpeg = () => {
  if (spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0) return "ffmpeg";
  const dir = path.resolve("node_modules/@remotion");
  if (existsSync(dir)) {
    for (const sub of readdirSync(dir)) {
      if (sub.startsWith("compositor-")) {
        const p = path.join(dir, sub, process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
        if (existsSync(p)) return p;
      }
    }
  }
  return null;
};
const ffmpegBin = findFfmpeg();
if (ffmpegBin) {
  try {
    execFileSync(ffmpegBin, [
      "-y", "-loglevel", "error", "-framerate", "1",
      "-start_number", checkHook ? "0" : "1",
      "-i", path.join(dir, "%02d.png"),
      "-vf", `tile=${cols}x${rows}:padding=10:color=white`,
      "-frames:v", "1", sheet,
    ]);
    sheetMade = true;
  } catch {
    // ffmpeg failed — individual stills in dir are still available
  }
}

console.log(report.join("\n"));
console.log(`\n${flagged ? `${flagged} frame(s) flagged` : "no overlaps"} · ${sheetMade ? `contact sheet: ${sheet}` : `stills in ${dir}`} (hook/scene order left→right, top→bottom)`);
process.exit(flagged ? 2 : 0);
