/**
 * Download 3D sticker PNGs from Microsoft Fluent Emoji (MIT licence) into public/stickers/<slug>.png.
 *   npm run stickers -- "Mobile phone" "Locked" "Chart decreasing"
 * Names are Fluent Emoji folder names (see https://github.com/microsoft/fluentui-emoji/tree/main/assets).
 * Fetched via the jsDelivr mirror.
 * Keeps public/stickers/LICENSE-fluentui-emoji.txt — the MIT notice must ship with the assets.
 */
import { mkdir, writeFile, access } from "node:fs/promises";

const BASE = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main";
const names = process.argv.slice(2);
if (!names.length) {
  console.error('Usage: npm run stickers -- "Mobile phone" "Locked" ...');
  process.exit(1);
}
await mkdir("public/stickers", { recursive: true });

const licence = "public/stickers/LICENSE-fluentui-emoji.txt";
try { await access(licence); } catch {
  const r = await fetch(`${BASE}/LICENSE`);
  await writeFile(licence, `Microsoft Fluent Emoji — ${BASE.replace("cdn.jsdelivr.net/gh", "github.com")}\n\n${await r.text()}`);
  console.log("saved", licence);
}

for (const name of names) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const url = `${BASE}/assets/${encodeURIComponent(name)}/3D/${slug}_3d.png`;
  const r = await fetch(url);
  if (!r.ok) { console.error(`✗ ${name} (${r.status}) — check the exact folder name in the repo`); continue; }
  const out = `public/stickers/${slug}.png`;
  await writeFile(out, Buffer.from(await r.arrayBuffer()));
  console.log(`✓ ${name} → ${out}`);
}
