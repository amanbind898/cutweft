/**
 * One command per video:  npm run render -- <id> [--no-voice] [--thumb] [--draft]
 *   → out/<id>.mp4 (props generated, no props/<id>.json needed)
 *   --thumb   also renders the Still "Thumb-<id>" → out/thumb-<id>.png (if that composition exists)
 *   --draft   half-res, fast — for a watch-through, never for upload
 *   --no-normalize  keep the raw mix (default: loudness-normalised to -14 LUFS for YouTube)
 * If out/<id>.mp4 is open in a player (Windows locks it), writes out/<id>-2.mp4 instead.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, openSync, closeSync, existsSync, renameSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const [id, ...flags] = process.argv.slice(2);
if (!id || id.startsWith("--")) { console.error("Usage: npm run render -- <id> [--no-voice] [--thumb] [--draft]"); process.exit(1); }
const has = (f) => flags.includes(f);
mkdirSync("out/props", { recursive: true });
const voice = !has("--no-voice");
const props = { short: id, voice, sfx: has("--sfx"), music: true, captions: true, musicVolume: 1, sfxVolume: 1 };
const propsFile = `out/props/${id}.json`; // PowerShell-safe: props always go through a file


const locked = (f) => { if (!existsSync(f)) return false; try { closeSync(openSync(f, "r+")); return false; } catch { return true; } };
let out = `out/${id}${voice ? "" : "-no-voice"}${has("--draft") ? "-draft" : ""}.mp4`;
if (locked(out)) { out = out.replace(/\.mp4$/, "-2.mp4"); console.log(`(file is open in a player — writing ${out})`); }

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const run = (args) => execFileSync(npx, ["remotion", ...args, "--timeout=120000"], { stdio: "inherit", shell: process.platform === "win32" });
const explainer = id === "js-prototypes" ? "JsPrototypesExplainer" : undefined;
if (explainer) {
  const { jsPrototypesScript } = await (await import("tsx/esm/api")).tsImport("../src/explainer-short/scripts/js-prototypes.script.ts", import.meta.url);
  const script = voice ? jsPrototypesScript : {
    ...jsPrototypesScript,
    voiceover: undefined,
    timing: jsPrototypesScript.timing && {
      ...jsPrototypesScript.timing,
      scenes: jsPrototypesScript.timing.scenes.map((scene) => ({
        ...scene,
        sentences: scene.sentences.map(({start, dur}) => ({start, dur})),
      })),
    },
  };
  writeFileSync(propsFile, JSON.stringify({script}));
} else {
  writeFileSync(propsFile, JSON.stringify(props));
}
const glFlags = process.platform === "win32" && !has("--no-gl") ? ["--gl=angle"] : [];
run(["render", explainer ?? "ShortVideo", out, `--props=${propsFile}`, "--concurrency=2", ...glFlags, ...(has("--draft") ? ["--scale=0.5", "--crf=28"] : [])]);

// Resolve ffmpeg binary: Remotion's bundled ffmpeg (most reliable), or system PATH
const findFfmpeg = () => {
  const remotionDir = path.resolve("node_modules/@remotion");
  if (existsSync(remotionDir)) {
    for (const sub of readdirSync(remotionDir)) {
      if (sub.startsWith("compositor-")) {
        const p = path.join(remotionDir, sub, process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
        if (existsSync(p)) return { bin: p, isRemotion: true };
      }
    }
  }

  try {
    const res = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" });
    if (res.status === 0) return { bin: "ffmpeg", isRemotion: false };
  } catch {}

  return null;
};

// loudness: YouTube plays everything at about -14 LUFS — normalise so voice + music + SFX land there (video stream copied
// untouched; limiter stops clipping). Skip with --no-normalize. (Idea from the ai-video-editor skill.)
if (!has("--no-normalize") && !has("--draft")) {
  const ffmpegInfo = findFfmpeg();
  if (ffmpegInfo) {
    try {
      const tmp = out.replace(/\.mp4$/, ".norm.mp4");
      const af = ffmpegInfo.isRemotion
        ? "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000"
        : "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.97:level=false";
      execFileSync(ffmpegInfo.bin, ["-y", "-loglevel", "error", "-i", out, "-c:v", "copy",
        "-af", af, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp]);
      renameSync(tmp, out);
      console.log("✓ loudness normalised to -14 LUFS");
    } catch (err) {
      console.warn("⚠️ Audio normalisation skipped:", err.message);
    }
  } else {
    console.warn("⚠️ ffmpeg not found — skipping loudness normalization.");
  }
}
console.log(`✓ ${out}`);

if (has("--thumb")) {
  try { run(["still", `Thumb-${id}`, `out/thumb-${id}.png`]); console.log(`✓ out/thumb-${id}.png`); }
  catch { console.log(`(no Thumb-${id} composition — add one in src/Root.tsx)`); }
}
