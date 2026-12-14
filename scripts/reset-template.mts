/**
 * Forker / Template Reset Script
 * Resets personal channel content (scripts, publish drafts, plans, calendar)
 * while preserving the reusable Remotion studio engine, skills, and shared public/ assets.
 *
 * Usage:
 *   npm run template:reset -- --handle=@YourChannel --author="Your Name"           (dry-run preview)
 *   npm run template:reset -- --handle=@YourChannel --author="Your Name" --confirm (apply changes)
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const hit = args.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : undefined;
};

const confirm = args.includes("--confirm");
const handle = flag("--handle") ?? "@yourChannel";
const author = flag("--author") ?? "Creator Name";
const github = flag("--github") ?? "https://github.com/yourhandle";
const portfolio = flag("--portfolio") ?? "https://your-site.dev";

const KEEP_DATA_IDS = new Set(["motion-demo", "url-shortener", "js-prototypes"]);
const KEEP_EXPLAINER_SCRIPTS = new Set(["js-prototypes.script.ts"]);

const root = process.cwd();
const dataDir = path.join(root, "src/data");
const scriptsDir = path.join(root, "src/explainer-short/scripts");
const publishDir = path.join(root, "publish");
const plansDir = path.join(root, "plans");

const removeList: string[] = [];

if (fs.existsSync(dataDir)) {
  for (const f of fs.readdirSync(dataDir)) {
    if (f === "index.ts" || f === "timing.ts") continue;
    const base = f.replace(/\.(ts|timing\.json)$/, "");
    if (!KEEP_DATA_IDS.has(base)) removeList.push(path.join(dataDir, f));
  }
}

if (fs.existsSync(scriptsDir)) {
  for (const f of fs.readdirSync(scriptsDir)) {
    if (!KEEP_EXPLAINER_SCRIPTS.has(f)) removeList.push(path.join(scriptsDir, f));
  }
}

for (const dir of [publishDir, plansDir]) {
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (f !== "README.md") removeList.push(path.join(dir, f));
  }
}

const oneOffScript = path.join(root, "scripts/retime-event-loop.ts");
if (fs.existsSync(oneOffScript)) removeList.push(oneOffScript);

if (!confirm) {
  console.log("DRY RUN — pass --confirm to apply fork template reset:");
  console.log(`  Brand: handle=${handle}, author=${author}`);
  console.log(`  Would remove ${removeList.length} personal content files (keeping ${KEEP_DATA_IDS.size} starter demos).`);
  console.log("  Would reset src/studio.config.ts, src/data/index.ts, src/Root.tsx, and content-plan.csv.");
  process.exit(0);
}

for (const filePath of removeList) {
  fs.rmSync(filePath, { recursive: true, force: true });
}

fs.writeFileSync(
  path.join(root, "src/studio.config.ts"),
  `export const STUDIO = {
  handle: ${JSON.stringify(handle)},
  author: ${JSON.stringify(author)},
  accent: "#7aa7ff",
  defaultCategory: "TECH · EXPLAINER",
  defaultMusic: undefined as string | undefined,
  links: {
    github: ${JSON.stringify(github)},
    portfolio: ${JSON.stringify(portfolio)},
  },
} as const;
`,
  "utf8",
);

fs.writeFileSync(
  path.join(dataDir, "index.ts"),
  `import { Short, ShortDef } from "../types";
import { withTiming } from "./timing";
import { motionDemo } from "./motion-demo";
import { urlShortener } from "./url-shortener";
import { jsPrototypes } from "./js-prototypes";
import motionDemoTiming from "./motion-demo.timing.json";
import urlShortenerTiming from "./url-shortener.timing.json";

export const shorts: Record<string, Short> = {
  "motion-demo": withTiming(motionDemo, motionDemoTiming),
  "url-shortener": withTiming(urlShortener, urlShortenerTiming),
};

export const defs: Record<string, ShortDef> = {
  "motion-demo": motionDemo,
  "url-shortener": urlShortener,
  "js-prototypes": jsPrototypes,
};
`,
  "utf8",
);

fs.writeFileSync(
  path.join(root, "src/Root.tsx"),
  `import React from "react";
import { Composition, Still } from "remotion";
import { ThumbJsPrototypes, ThumbUrl } from "./Thumbnail";
import { ShortVideo, schema, Props } from "./ShortVideo";
import { ExplainerShort, explainerShortMeta } from "./explainer-short/ExplainerShort";
import { jsPrototypesScript } from "./explainer-short/scripts/js-prototypes.script";
import { shorts } from "./data";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ShortVideo"
      component={ShortVideo}
      schema={schema}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.ceil(shorts["url-shortener"].total * FPS)}
      defaultProps={{
        short: "url-shortener",
        voice: true,
        sfx: false,
        music: true,
        captions: true,
        musicVolume: 1,
        sfxVolume: 1,
      }}
      calculateMetadata={({ props }: { props: Props }) => ({
        durationInFrames: Math.ceil(shorts[props.short].total * FPS),
      })}
    />
    {Object.keys(shorts).map((id) => (
      <Composition
        key={id}
        id={id}
        component={ShortVideo}
        schema={schema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil(shorts[id].total * FPS)}
        defaultProps={{ short: id, voice: true, sfx: false, music: true, captions: true, musicVolume: 1, sfxVolume: 1 }}
        calculateMetadata={({ props }: { props: Props }) => ({
          durationInFrames: Math.ceil(shorts[props.short].total * FPS),
        })}
      />
    ))}
    <Composition
      id="JsPrototypesExplainer"
      component={ExplainerShort}
      defaultProps={{ script: jsPrototypesScript }}
      {...explainerShortMeta(jsPrototypesScript)}
    />
    <Still id="Thumb-js-prototypes" component={ThumbJsPrototypes} width={1080} height={1920} />
    <Still id="Thumb-url-shortener" component={ThumbUrl} width={1080} height={1920} />
  </>
);
`,
  "utf8",
);

fs.writeFileSync(
  path.join(root, "content-plan.csv"),
  `Creator Content Calendar,,,,,,,,,
Week,Publish date,Day,Series,Ep,Type,Title / hook (first 2 sec),Status,Video URL,Views (7 days),Notes
1,,,Tech Explainers,1,Short,Your first AI-narrated Short,Idea,,,Add your id and notes here
`,
  "utf8",
);

fs.mkdirSync(plansDir, { recursive: true });
fs.writeFileSync(path.join(plansDir, "published-videos.json"), "[]\n", "utf8");

console.log(`Template reset complete! Removed ${removeList.length} personal content files and rebranded studio.config.ts.`);
