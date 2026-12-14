/**
 * Auto-generate YouTube chapters for 16:9 compilations from measured timing files.
 *
 * Examples:
 *   npm run chapters -- url-shortener js-prototypes --gap=0.5 --out=publish/chapters.md
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { defs } from "../src/data";

function fmtTime(totalSeconds: number, forceHours: boolean): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (forceHours || hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

function readCsvMeta(): Map<string, { title: string; status: string }> {
  const map = new Map<string, { title: string; status: string }>();
  if (!existsSync("content-plan.csv")) return map;
  const lines = readFileSync("content-plan.csv", "utf8").split(/\r?\n/);
  for (const line of lines) {
    const idMatch = line.match(/\bid:\s*([a-z0-9-]+)/i);
    if (!idMatch) continue;
    const id = idMatch[1];
    // Extract title/status crudely via CSV split preserving quoted segments
    const cols: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === "," && !inQuotes) {
        cols.push(cur);
        cur = "";
      } else cur += ch;
    }
    cols.push(cur);
    if (cols.length >= 8) {
      map.set(id, { title: cols[6].trim(), status: cols[7].trim() });
    }
  }
  return map;
}

function resolveEpisode(id: string, csvMeta: Map<string, { title: string; status: string }>) {
  let duration = 0;
  let source = "";
  const timingFile = path.join("src", "data", `${id}.timing.json`);
  if (existsSync(timingFile)) {
    const json = JSON.parse(readFileSync(timingFile, "utf8")) as { total?: number };
    duration = Number(json.total ?? 0);
    source = timingFile;
  } else {
    const scriptFile = path.join("src", "explainer-short", "scripts", `${id}.script.ts`);
    if (existsSync(scriptFile)) {
      const raw = readFileSync(scriptFile, "utf8");
      const totalMatch = raw.match(/duration:\s*([0-9]+(?:\.[0-9]+)?)/);
      if (totalMatch) {
        duration = Number(totalMatch[1]);
        source = scriptFile;
      } else {
        const importMatch = raw.match(/from\s+["']([^"']+\.timing\.json)["']/);
        if (importMatch) {
          const resolved = path.resolve(path.dirname(scriptFile), importMatch[1]);
          if (existsSync(resolved)) {
            const json = JSON.parse(readFileSync(resolved, "utf8")) as { total?: number };
            duration = Number(json.total ?? 0);
            source = path.relative(process.cwd(), resolved);
          }
        }
      }
    }
  }

  const title = (defs[id]?.title ?? csvMeta.get(id)?.title ?? id).replace(/\s+#\S+/g, "").trim();

  const voiceDir = path.join("public", id, "voice");
  const voiced = existsSync(voiceDir) || csvMeta.get(id)?.status === "Published" || csvMeta.get(id)?.status === "Rendered";
  return { id, title, duration, source, voiced };
}

const args = process.argv.slice(2);
const flag = (prefix: string) => args.find((a) => a.startsWith(prefix))?.slice(prefix.length);
const ids = args.filter((a) => !a.startsWith("--"));
const introOffset = Number(flag("--intro=") ?? process.env.INTRO ?? "0");
const gap = Number(flag("--gap=") ?? process.env.GAP ?? "0");
const outPath = flag("--out=") ?? process.env.OUT;

if (!ids.length) {
  console.error("Usage: npm run chapters -- <id1> <id2> ...\nOptional env/flags: --gap=0.5 --intro=0 --out=publish/chapters.md (or GAP/INTRO/OUT env vars for npm v11)");
  process.exit(1);
}

const csvMeta = readCsvMeta();
const items = ids.map((id) => resolveEpisode(id, csvMeta)).filter((ep) => ep.duration > 0);
const missing = ids.filter((id) => !items.some((ep) => ep.id === id));

if (missing.length) {
  console.warn(`Skipped missing/untimed ids: ${missing.join(", ")}`);
}
if (!items.length) {
  console.error("No valid timed episodes found.");
  process.exit(1);
}

const totalRuntime = introOffset + items.reduce((sum, ep, i) => sum + ep.duration + (i > 0 ? gap : 0), 0);
const useHours = totalRuntime >= 3600;

let cursor = 0;
const chapters: { stamp: string; id: string; title: string; dur: number; voiced: boolean }[] = [];
if (introOffset > 0) {
  chapters.push({ stamp: fmtTime(0, useHours), id: "intro", title: "Introduction", dur: introOffset, voiced: true });
  cursor = introOffset;
}
for (const [i, ep] of items.entries()) {
  chapters.push({
    stamp: fmtTime(cursor, useHours),
    id: ep.id,
    title: ep.title,
    dur: ep.duration,
    voiced: ep.voiced,
  });
  cursor += ep.duration + (i + 1 < items.length ? gap : 0);
}

const warnings: string[] = [];
if (chapters.length < 3) warnings.push(`YouTube requires at least 3 chapters (found ${chapters.length}).`);
for (const ch of chapters) {
  if (ch.dur < 10) warnings.push(`Chapter "${ch.title}" is ${ch.dur.toFixed(1)}s (< 10s YouTube minimum).`);
  if (!ch.voiced) warnings.push(`"${ch.id}" still uses placeholder/unvoiced timing.`);
}

const chapterLines = chapters.map((c) => `${c.stamp} ${c.title}`).join("\n");
const markdown = `# YouTube Chapters\n\nTotal runtime: **${fmtTime(totalRuntime, useHours)}** (${items.length} episodes)\n\n\`\`\`text\n${chapterLines}\n\`\`\`\n`;

console.log(chapterLines);
console.log(`\nTotal: ${fmtTime(totalRuntime, useHours)} across ${items.length} episodes`);
if (warnings.length) {
  console.log("\nNotes:");
  for (const w of warnings) console.log(`- ${w}`);
}

if (outPath) {
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, markdown, "utf8");
  console.log(`\nSaved -> ${outPath}`);
}
