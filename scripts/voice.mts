/**
 * Generate the voiceover and re-time the whole Short from it.
 *
 *   npm run voice -- url-shortener                 # uses Sarvam if SARVAM_API_KEY is set, else ElevenLabs
 *   npm run voice -- url-shortener --provider=elevenlabs
 *
 * Keys go in .env (never commit it):
 *   SARVAM_API_KEY=...                       SARVAM_SPEAKER=shubh   SARVAM_MODEL=bulbul:v3   SARVAM_PACE=1.05
 *   ELEVENLABS_API_KEY=...  ELEVENLABS_VOICE_ID=...  ELEVENLABS_MODEL=eleven_multilingual_v2
 *   SPEED / STABILITY / SIMILARITY / STYLE   (ElevenLabs tuning)
 *   ONLY=3,7    regenerate only these line numbers (1-based), keep the rest
 *
 * Writes public/<id>/voice/NN.(wav|mp3) and src/data/<id>.timing.json.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import dns from "node:dns";
import { EnvHttpProxyAgent, setGlobalDispatcher } from "undici";
import { defs } from "../src/data";
import type { Timing } from "../src/types";
import { digitLines, speakable } from "./lexicon";

// --- tiny .env loader (no dependency) ---
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

// --- network: prefer IPv4, longer timeouts, and honour HTTPS_PROXY/HTTP_PROXY (office networks) ---
dns.setDefaultResultOrder("ipv4first");
setGlobalDispatcher(new EnvHttpProxyAgent({ connect: { timeout: 30_000 }, headersTimeout: 120_000, bodyTimeout: 120_000 }));

/** fetch with retries + a readable error when the network blocks the API. */
async function call(url: string, init: RequestInit, label: string): Promise<Response> {
  let last: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await fetch(url, init);
    } catch (e) {
      last = e;
      const err = e as { message?: string; cause?: { code?: string; message?: string } };
      const code = err.cause?.code ?? err.cause?.message ?? err.message ?? "";
      console.warn(`  ${label}: network error ${code} (attempt ${attempt}/3)`);
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  const host = new URL(url).host;
  console.error(`\nCan't reach ${host}. Your network is probably blocking it or needs a proxy.
  • Test:  Test-NetConnection ${host} -Port 443
  • Office proxy?  set HTTPS_PROXY in .env, e.g.  HTTPS_PROXY=http://proxy.company.com:8080
  • Or run this one command on a phone hotspot / home Wi-Fi.\n`);
  throw last;
}

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--")) as keyof typeof defs;
const def = defs[id];
if (!def) {
  console.error(`Usage: npm run voice -- <short-id> [--provider=sarvam|elevenlabs]\nKnown: ${Object.keys(defs).join(", ")}`);
  process.exit(1);
}
const flag = args.find((a) => a.startsWith("--provider="))?.split("=")[1];
const speakerFlag = args.find((a) => a.startsWith("--speaker="))?.split("=")[1];
const modelFlag = args.find((a) => a.startsWith("--model="))?.split("=")[1];
const rateArg = args.find((a) => a.startsWith("--rate="))?.split("=")[1];
const rateOverride = rateArg ? Number(rateArg) : undefined;
const paceArg = args.find((a) => a.startsWith("--pace="))?.split("=")[1];
const paceOverride = paceArg ? Number(paceArg) : undefined;
const provider = flag ?? (process.env.SARVAM_API_KEY ? "sarvam" : "elevenlabs");
const cloneActive = provider === "sarvam" && Boolean(process.env.SARVAM_VOICE_ID);
const num = (k: string, d: number) => (process.env[k] ? Number(process.env[k]) : d);
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",").map(Number)) : null;

type Clip = { audio: Buffer; dur: number; ext: "wav" | "mp3" };

/** Duration of a PCM WAV from its header. */
function wavDuration(buf: Buffer): number {
  let byteRate = 0, off = 12;
  while (off + 8 <= buf.length) {
    const idc = buf.toString("ascii", off, off + 4), size = buf.readUInt32LE(off + 4);
    if (idc === "fmt ") byteRate = buf.readUInt32LE(off + 16);
    if (idc === "data") return byteRate ? Math.min(size, buf.length - off - 8) / byteRate : 3;
    off += 8 + size + (size % 2);
  }
  return 3;
}

async function sarvam(text: string, speaker?: string): Promise<Clip> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("Set SARVAM_API_KEY in .env");

  const cloneId = speaker || speakerFlag ? undefined : process.env.SARVAM_VOICE_ID;

  if (cloneId) {
    const form = new FormData();
    form.append("voice_id", cloneId);
    form.append("text", text);
    form.append("language_code", process.env.SARVAM_LANGUAGE ?? "hi-IN");

    const res = await call("https://api.sarvam.ai/voices/clone", {
      method: "POST",
      headers: { "api-subscription-key": key },
      body: form,
    }, "Sarvam Clone");
    if (!res.ok) throw new Error(`Sarvam Clone ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as { audio?: string; audio_b64?: string; audio_duration?: number };
    const b64 = json.audio ?? json.audio_b64 ?? "";
    const audio = Buffer.from(b64, "base64");
    const dur = json.audio_duration ?? wavDuration(audio);
    return { audio, dur, ext: "wav" };
  }

  const res = await call("https://api.sarvam.ai/text-to-speech", {
    method: "POST",
    headers: { "api-subscription-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      target_language_code: process.env.SARVAM_LANGUAGE ?? "hi-IN",
      model: modelFlag ?? process.env.SARVAM_MODEL ?? "bulbul:v3",
      speaker: speakerFlag ?? speaker ?? process.env.SARVAM_SPEAKER ?? "shubh",
      pace: paceOverride ?? num("SARVAM_PACE", 1.0),
      speech_sample_rate: rateOverride ?? num("SARVAM_RATE", 44100),
    }),
  }, "Sarvam");
  if (!res.ok) throw new Error(`Sarvam ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { audios: string[] };
  const audio = Buffer.concat(json.audios.map((a) => Buffer.from(a, "base64")));
  return { audio, dur: wavDuration(audio), ext: "wav" };
}

async function elevenlabs(text: string, prev?: string, next?: string): Promise<Clip> {
  const key = process.env.ELEVENLABS_API_KEY, voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!key || !voiceId) throw new Error("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env");
  const res = await call(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      text, model_id: process.env.ELEVENLABS_MODEL ?? "eleven_multilingual_v2", previous_text: prev, next_text: next,
      voice_settings: { stability: num("STABILITY", 0.45), similarity_boost: num("SIMILARITY", 0.8), style: num("STYLE", 0.25), use_speaker_boost: true, speed: num("SPEED", 1.0) },
    }),
  }, "ElevenLabs");
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { audio_base64: string; alignment?: { character_end_times_seconds: number[] } };
  const ends = json.alignment?.character_end_times_seconds ?? [];
  return { audio: Buffer.from(json.audio_base64, "base64"), dur: ends.length ? ends[ends.length - 1] : 3, ext: "mp3" };
}

// `voice` on a line = another Sarvam speaker for that line only (ElevenLabs ignores it)
const tts = (text: string, prev?: string, next?: string, speaker?: string) => (provider === "sarvam" ? sarvam(text, speaker) : elevenlabs(text, prev, next));

// pacing (seconds)
const LEAD_IN = 0.5, LINE_GAP = 0.4, SCENE_GAP = 0.8, TAIL = 0.8;
const outDir = path.join("public", id, "voice");
const timingPath = path.join("src", "data", `${id}.timing.json`);
await mkdir(outDir, { recursive: true });
const oldTiming: Timing | null = existsSync(timingPath) ? JSON.parse(await readFile(timingPath, "utf8")) : null;
const lines = def.scenes.flatMap((sc) => sc.sentences.map((s) => speakable(s.say ?? s.text)));
const digits = digitLines(lines);
if (digits.length) {
  console.error(`Lines ${digits.join(", ")} still contain digits — write numbers as words in \`say\` (e.g. "Two thousand nine", "दस दिन").`);
  process.exit(1);
}

console.log(`Voice: ${provider}${cloneActive ? " (custom voice)" : ` (${process.env.SARVAM_SPEAKER ?? "shubh"})`}  (${lines.length} lines)\n`);
const timing: Timing = { total: 0, scenes: [] };
let t = LEAD_IN, n = 0;
for (const [si, sc] of def.scenes.entries()) {
  const sceneStart = si === 0 ? 0 : t - SCENE_GAP;
  const sentences: Timing["scenes"][number]["sentences"] = [];
  let currentLineGap = LINE_GAP;
  for (const [li] of sc.sentences.entries()) {
    n++;
    const old = oldTiming?.scenes[si]?.sentences[li];
    let file: string, dur: number;
    if (only && !only.has(n) && old?.file && existsSync(path.join("public", old.file))) {
      file = old.file; dur = old.dur;
      console.log(`  ${n}. kept (${dur.toFixed(2)}s)`);
    } else {
      const r = await tts(lines[n - 1], lines[n - 2], lines[n], sc.sentences[li].voice);
      file = `${id}/voice/${String(n).padStart(2, "0")}.${r.ext}`;
      await writeFile(path.join("public", file), r.audio);
      dur = r.dur;
      console.log(`  ${n}. ${dur.toFixed(2)}s  ${lines[n - 1]}`);
    }
    const isQuestion = lines[n - 1].trim().endsWith("?") || sc.sentences[li].text.trim().endsWith("?");
    currentLineGap = sc.sentences[li].pause ?? (isQuestion ? 0.8 : LINE_GAP);
    sentences.push({ start: +t.toFixed(3), dur: +dur.toFixed(3), file });
    t += dur + currentLineGap;
  }
  const sceneEndGap = Math.max(SCENE_GAP, currentLineGap);
  t += sceneEndGap - currentLineGap + 0.15;
  timing.scenes.push({ start: +sceneStart.toFixed(3), end: 0, sentences });
}
timing.total = +(t + TAIL).toFixed(3);
timing.scenes.forEach((s, i) => (s.end = i + 1 < timing.scenes.length ? timing.scenes[i + 1].start : timing.total));
await writeFile(timingPath, JSON.stringify(timing, null, 2));
console.log(`\nDone: ${n} lines, ${timing.total.toFixed(1)}s total → ${timingPath}\nPreview with: npm run dev`);
