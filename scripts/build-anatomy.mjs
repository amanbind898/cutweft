/**
 * One-off asset build: real human anatomy (BodyParts3D, CC BY-SA 2.1 JP) → one compact binary for the `body3d` element.
 *   node scripts/build-anatomy.mjs <folder with FMA*.stl> <comp.txt>
 * Source meshes: github.com/Kevin-Mattheus-Moerman/BodyParts3D (assets/BodyParts3D_data/stl, composite_parts.txt).
 * Output: public/anatomy/body.bin (float32 positions + uint32 indices) + public/anatomy/body.json (part table).
 * Parts: skin, liver, stomach, brain_frontal, brain_cerebellum, brain_hippocampus, brain_rest.
 * Coordinates out: metres, y up, feet at y = 0, body centred on x/z, facing +z (same frame as the Deep Dive Human).
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { MeshoptSimplifier } from "meshoptimizer";

const [dir, compFile] = process.argv.slice(2);
if (!dir || !compFile) { console.error("usage: node scripts/build-anatomy.mjs <stl dir> <composite_parts.txt>"); process.exit(1); }
await MeshoptSimplifier.ready;

// ---------- composite hierarchy → leaf ids per region ----------
const comp = new Map();
for (const line of readFileSync(compFile, "utf8").split(/\r?\n/).slice(1)) {
  const [c, , p] = line.split("\t");
  if (c && p) (comp.get(c) ?? comp.set(c, new Set()).get(c)).add(p);
}
const leaves = (id) => { const out = new Set(), st = [id]; while (st.length) { const x = st.pop(); const k = comp.get(x); if (k) st.push(...k); else out.add(x); } return out; };
const have = new Set(readdirSync(dir).filter((f) => f.endsWith(".stl")).map((f) => f.slice(0, -4)));
const frontal = leaves("FMA61824"), cerebellum = leaves("FMA67944"), hippo = leaves("FMA62493");
const brainAll = leaves("FMA50801");
const rest = [...brainAll].filter((x) => !frontal.has(x) && !cerebellum.has(x) && !hippo.has(x));
const PARTS = [
  { name: "skin", ids: ["FMA7163"], ratio: 0.02 },
  { name: "liver", ids: ["FMA7197"], ratio: 0.35 },
  { name: "stomach", ids: ["FMA7148"], ratio: 0.35 },
  { name: "brain_frontal", ids: [...frontal], ratio: 0.25 },
  { name: "brain_cerebellum", ids: [...cerebellum], ratio: 0.15 },
  { name: "brain_hippocampus", ids: [...hippo], ratio: 0.5 },
  { name: "brain_rest", ids: rest, ratio: 0.09 },
];

// ---------- STL → welded indexed mesh ----------
function readStl(file) {
  const b = readFileSync(file);
  const n = b.readUInt32LE(80);
  const binary = 84 + n * 50 === b.length;
  const tris = [];
  if (binary) {
    for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12; for (let v = 0; v < 9; v++) tris.push(b.readFloatLE(o + v * 4)); }
  } else {
    for (const m of b.toString("utf8").matchAll(/vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g)) tris.push(+m[1], +m[2], +m[3]);
  }
  return tris;
}
function weld(tris) {
  const map = new Map(), pos = [], idx = new Uint32Array(tris.length / 3);
  for (let i = 0; i < tris.length; i += 3) {
    const key = `${Math.round(tris[i] * 100)},${Math.round(tris[i + 1] * 100)},${Math.round(tris[i + 2] * 100)}`;
    let k = map.get(key);
    if (k === undefined) { k = pos.length / 3; map.set(key, k); pos.push(tris[i], tris[i + 1], tris[i + 2]); }
    idx[i / 3] = k;
  }
  return { pos: new Float32Array(pos), idx };
}
function simplify({ pos, idx }, ratio) {
  const target = Math.max(300, Math.floor((idx.length * ratio) / 3) * 3);
  const [out] = MeshoptSimplifier.simplify(idx, pos, 3, target, 0.02, ["LockBorder"]);
  // compact: keep only used vertices
  const remap = new Map(), p = [], ix = new Uint32Array(out.length);
  for (let i = 0; i < out.length; i++) { let k = remap.get(out[i]); if (k === undefined) { k = p.length / 3; remap.set(out[i], k); p.push(pos[out[i] * 3], pos[out[i] * 3 + 1], pos[out[i] * 3 + 2]); } ix[i] = k; }
  return { pos: new Float32Array(p), idx: ix };
}

// ---------- build ----------
const built = [];
for (const part of PARTS) {
  const tris = [];
  let used = 0;
  for (const id of part.ids) { const f = path.join(dir, id + ".stl"); if (have.has(id) && existsSync(f)) { const t = readStl(f); for (let i = 0; i < t.length; i++) tris.push(t[i]); used++; } }
  if (!tris.length) { console.warn(`! ${part.name}: no meshes found`); continue; }
  const raw = weld(tris);
  const s = simplify(raw, part.ratio);
  built.push({ name: part.name, ...s });
  console.log(`${part.name.padEnd(18)} ${used} mesh(es)  ${(raw.idx.length / 3) | 0} → ${(s.idx.length / 3) | 0} triangles`);
}

// ---------- frame: BodyParts3D is mm, z up → metres, y up; feet at 0; centred ----------
const skin = built.find((b) => b.name === "skin");
let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < skin.pos.length; i += 3) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], skin.pos[i + a]); max[a] = Math.max(max[a], skin.pos[i + a]); }
const up = [0, 1, 2].reduce((a, b) => (max[b] - min[b] > max[a] - min[a] ? b : a)); // tallest axis = up
const cx = (min[0] + max[0]) / 2, cy = (min[1] + max[1]) / 2, cz = (min[2] + max[2]) / 2;
console.log("bbox mm", min.map(Math.round), max.map(Math.round), "up axis", up);
const S = 0.001;
// BodyParts3D: x = right→left, y = back→front?, z = up. Map: X' = x, Y' = z (up), Z' = -y (front = +z after flip; checked visually)
const FLIP = process.env.FLIP_FRONT === "1" ? -1 : 1;
for (const b of built) {
  const p = b.pos;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i] - cx, y = p[i + 1] - cy, z = p[i + 2] - min[2];
    p[i] = x * S; p[i + 1] = z * S; p[i + 2] = -y * S * FLIP;
  }
}

// ---------- write ----------
mkdirSync("public/anatomy", { recursive: true });
let bytes = 0;
const table = built.map((b) => { const t = { name: b.name, posOffset: bytes, posCount: b.pos.length, idxOffset: bytes + b.pos.byteLength, idxCount: b.idx.length }; bytes += b.pos.byteLength + b.idx.byteLength; return t; });
const buf = Buffer.alloc(bytes);
built.forEach((b, i) => { Buffer.from(b.pos.buffer).copy(buf, table[i].posOffset); Buffer.from(b.idx.buffer).copy(buf, table[i].idxOffset); });
writeFileSync("public/anatomy/body.bin", buf);
writeFileSync("public/anatomy/body.json", JSON.stringify({ source: "BodyParts3D, © 2008 Life Science Integrated Database Center, CC BY-SA 2.1 JP", heightM: (max[2] - min[2]) * S, parts: table }, null, 1));
console.log(`✓ public/anatomy/body.bin ${(bytes / 1e6).toFixed(1)} MB, ${table.length} parts`);
