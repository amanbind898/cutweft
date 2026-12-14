/**
 * Helper for importing browser-downloaded voice clips (e.g. ElevenLabs Web UI → <downloads-folder>)
 * and generating src/data/<id>.timing.json with zero LLM token overhead.
 *
 * Usage:
 *   node --import tsx scripts/import-voice.mts <id> --print
 *   node --import tsx scripts/import-voice.mts <id> --sync [--dir=<downloads-folder>] [--filter=ElevenLabs_]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, copyFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { defs } from "../src/data";
import type { Timing } from "../src/types";
import { speakable } from "./lexicon";

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--")) as keyof typeof defs;
const def = defs[id];
if (!def) {
  console.error(`Usage: node --import tsx scripts/import-voice.mts <id> [--print | --sync]`);
  process.exit(1);
}

const isPrint = args.includes("--print") || args.includes("print");
const isSync = args.includes("--sync") || args.includes("sync");
const dlDir = path.resolve(args.find((a) => a.startsWith("--dir="))?.slice(6) || path.join(homedir(), "Downloads"));
const filterPrefix = args.find((a) => a.startsWith("--filter="))?.split("=")[1] ?? "ElevenLabs_";

const lines = def.scenes.flatMap((sc, si) =>
  sc.sentences.map((s, li) => ({
    si,
    li,
    say: speakable(s.say ?? s.text),
    pause: s.pause ?? (li === sc.sentences.length - 1 ? 0.55 : 0.45),
  })),
);

if (isPrint || !isSync) {
  console.log(`\n=== ${id} (${lines.length} lines) ===\n`);
  lines.forEach((l, i) => console.log(`${i + 1}. ${l.say}`));
  if (!isSync) process.exit(0);
}

function findFfprobe(): string {
  const candidates = [
    path.resolve("node_modules/@remotion/compositor-win32-x64/ffprobe.exe"),
    "ffprobe",
  ];
  for (const c of candidates) {
    if (c === "ffprobe" || existsSync(c)) return c;
  }
  throw new Error("ffprobe.exe not found");
}

function mp3Duration(ffprobe: string, file: string): number {
  const out = execFileSync(
    ffprobe,
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file],
    { encoding: "utf8" },
  ).trim();
  return Math.round(Number(out) * 1000) / 1000;
}

const files = readdirSync(dlDir)
  .filter((f) => f.startsWith(filterPrefix) && f.endsWith(".mp3"))
  .map((f) => ({ name: f, full: path.join(dlDir, f), mtime: statSync(path.join(dlDir, f)).mtimeMs }))
  .sort((a, b) => a.mtime - b.mtime);

if (files.length < lines.length) {
  console.error(`Found ${files.length} matching MP3s in ${dlDir}, but ${id} has ${lines.length} lines.`);
  process.exit(1);
}

const picked = files.slice(-lines.length);
const voiceDir = path.resolve("public", id, "voice");
mkdirSync(voiceDir, { recursive: true });
const ffprobe = findFfprobe();

const scenes: Timing["scenes"] = [];
let idx = 0;
let t = 0.25;

for (let si = 0; si < def.scenes.length; si++) {
  const scStart = si === 0 ? 0 : Math.round(t * 1000) / 1000;
  const sents: Timing["scenes"][number]["sentences"] = [];
  for (let li = 0; li < def.scenes[si].sentences.length; li++) {
    const num = String(idx + 1).padStart(2, "0");
    const dest = path.join(voiceDir, `${num}.mp3`);
    copyFileSync(picked[idx].full, dest);
    const dur = mp3Duration(ffprobe, dest);
    const sStart = Math.round(t * 1000) / 1000;
    sents.push({ start: sStart, dur, file: `${id}/voice/${num}.mp3` });
    console.log(`  ${num}. ${dur.toFixed(2)}s  start=${sStart.toFixed(2)}s`);
    t += dur + lines[idx].pause;
    idx++;
  }
  scenes.push({ start: scStart, end: Math.round(t * 1000) / 1000, sentences: sents });
}

const timing: Timing = { total: Math.round(t * 100) / 100, scenes };
const outJson = path.resolve("src/data", `${id}.timing.json`);
writeFileSync(outJson, JSON.stringify(timing, null, 2));
console.log(`\nWrote ${outJson} (${timing.total}s total)`);
