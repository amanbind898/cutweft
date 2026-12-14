/**
 * Write an estimated timing file (no voice needed) so a new Short previews in Studio right away.
 *   npm run timing:placeholder -- <short-id>
 * Replace it later with real timings via: npm run voice -- <short-id>
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { defs } from "../src/data";
import type { Timing } from "../src/types";

const id = process.argv[2] as keyof typeof defs;
const def = defs[id];
if (!def) {
  console.error(`Usage: npm run timing:placeholder -- <short-id>\nKnown: ${Object.keys(defs).join(", ")}`);
  process.exit(1);
}
const LEAD_IN = 0.5, LINE_GAP = 0.4, SCENE_GAP = 0.8, TAIL = 0.8;
// ~15 chars/sec of Hinglish speech
const est = (s: string) => Math.max(1.2, s.length / 15);

const timing: Timing = { total: 0, scenes: [] };
let t = LEAD_IN;
def.scenes.forEach((sc, si) => {
  const start = si === 0 ? 0 : t - SCENE_GAP;
  let currentLineGap = LINE_GAP;
  const sentences = sc.sentences.map((s) => {
    const dur = +est(s.say ?? s.text).toFixed(2);
    const out = { start: +t.toFixed(3), dur };
    const isQuestion = (s.say ?? s.text).trim().endsWith("?") || s.text.trim().endsWith("?");
    currentLineGap = s.pause ?? (isQuestion ? 0.8 : LINE_GAP);
    t += dur + currentLineGap;
    return out;
  });
  const sceneEndGap = Math.max(SCENE_GAP, currentLineGap);
  t += sceneEndGap - currentLineGap + 0.15;
  timing.scenes.push({ start: +start.toFixed(3), end: 0, sentences });
});
timing.total = +(t + TAIL).toFixed(3);
timing.scenes.forEach((s, i) => (s.end = i + 1 < timing.scenes.length ? timing.scenes[i + 1].start : timing.total));
const out = path.join("src", "data", `${id}.timing.json`);
await writeFile(out, JSON.stringify(timing, null, 2));
console.log(`Placeholder timing: ${timing.total.toFixed(1)}s → ${out}`);
