---
name: new-short
description: Create or revise a Remotion Short, including script, visual staging, narration timing, registration and phone-size checks.
---

# New Short (Unified Minimal Engine — No Legacy `ShortVideo`)

All new Shorts use **`ExplainerShort`** (`src/explainer-short/`). Do **not** build new Shorts on the legacy `ShortVideo` / `Chrome` grid / bottom-caption pipeline.

Reference docs & components:
- Pedagogical, Hinglish, thumbnail & accuracy standard: `.agents/skills/educational-video-quality/SKILL.md` (read alongside this skill for every technical video)
- Style & tokens: `DESIGN.md` and `src/explainer-short/theme.ts`
- Primitives & engine: `src/explainer-short/primitives.tsx`, `types.ts`, `ExplainerShort.tsx`
- Worked examples: `src/explainer-short/scripts/js-prototypes.script.ts`, `js-prototypes.script.ts`

## 1. Visual Standard
- **Background:** Minimal plain radial obsidian (`#1a1a1a` → `#0b0b0b` → `#040404`) — **no** grid lines, **no** floating dust/shapes, **no** film grain.
- **Transitions & Camera Sync:** **Zero hard cuts.** One continuous animated stage driven mostly by smooth **camera movement** (`camera[]` pan/zoom) and `spring()` transitions. **Camera movement and explanation must happen together:** push/pan the camera onto the exact element being explained at `timing.scenes[si].sentences[li].start` — never move the camera or trigger highlights/dots ahead of the spoken clause.
- **Strict Opacity Fencing & Card Widths:** Every entity introduced after Scene 0 (including `outro`) **must** have an initial `{ t: -1, ..., opacity: 0 }` key and a `{ t: sc[next].start, opacity: 0 }` exit key so nothing leaks into earlier/later scenes. Always pass an explicit `w` (`410`–`680`) on `stageCard` (default `380` clips subtitles) and visually check stills for overflow.
- **Colors:** Monochrome `#f2f2f2` + **one non-neon accent** per video (default `#7aa7ff`, or a tasteful muted cyan/amber/emerald/violet — never harsh neon).
- **Fonts:** **Space Grotesk** (`500/600/700`) + **JetBrains Mono** (`400/600`) by default (or swap sans font in `theme.ts` if another designer font fits better).
- **Visuals (Dotted + Real Assets):**
  - Prefer domain-native dotted primitives (`editor`, `phone`, `byteStream`, `tokens`, `tree`, `stageCard`, `bytecode`, `chip`, `cylinder`, `lane`, `sphere`, `outro`, `CodeTicker`).
  - **When something cannot be represented in black-and-white dots** (brands, people, hardware, physical objects, UI): use **real SVGs (`logo` / custom SVG), generated images (`python scripts/cutout.py`), or bespoke code-drawn React/Canvas components** inside the same dark stage.
- **Chrome & Captions:**
  - Set `meta: { category: "TOPIC · SUBTOPIC", handle: STUDIO.handle }` for the top header. Set `followChip: true` in the explainer metadata for a vertical Short. See [DESIGN.md](../../../DESIGN.md) for its safe placement.
  - Supply `captions: { source: def }` for burned-in narration captions. Use `CodeTicker` for code or values the viewer needs to follow. Anchor its updates to the spoken cue and clear it between scenes.

## 2. Story & Voice (`src/data/<id>.ts`)
- Trim repeated narration and keep intentional pauses after predictions, code reveals, and dense explanations. Check the pause at phone size to see whether a first-time viewer can read and understand the result before the next beat.
- **Owner script review gate:** Before building visuals, show the complete draft in chat for the owner to read and add their touch. Include the video title, scene-by-scene narration, captions, and any essential on-screen wording. Wait for their review and incorporate their edits before moving on; do not substitute a summary or file link for the script.
1. **Explain WHAT + WHY from zero:** Hook with a concrete code/UI mystery (`sum(100, 200)` / `arr.map()`), define **what** the concept actually is (mental model) before syntax, show **concrete real-world use cases**, and end on a dedicated `OutroCard`.
   Establish the viewer's starting point before asking the question. For developer topics, start from familiar code when it directly sets up the concept. Give visible actions and new technical terms time to land in the narration.
   For a bug involving state, show how the program gets into that state and what it tries next before naming the bug.
   For an adoption story, explain the engineering decision and its trade-off. Use a small code example to demonstrate the benefit and a real adoption case to show where the decision makes sense.
   Resolve the opening question in the closing line, then ask viewers to follow.
   When the owner wants a meme opening, hold it long enough for a first-time viewer to read the image and get the joke before transitioning into the first example.
2. **Original only:** Never copy another creator's example, characters, or shots — adapt the format to an original setting.
3. **Voice (`say`):** Write Hindi in Devanagari + English tech terms in English, **zero digits** (write numbers as words). Add Sarvam mispronunciations to `scripts/lexicon.ts`.
4. **Never auto-run `npm run voice` or `npm run render`** without explicit owner approval. Use `npm run timing:placeholder -- <id>` for previews until the owner approves the script.

## 3. Audio & Sync
- Generate voice with `npm run voice -- <id>` (Sarvam → `public/<id>/voice/NN.wav` + `src/data/<id>.timing.json`), or for ElevenLabs Web UI use `npm run voice:web -- <id>` (CDP over `localhost:9222`) / `npm run voice:import -- <id> print|sync` (`your Downloads folder` → `public/<id>/voice/` + `timing.json`).
- Import `timing` directly into `src/explainer-short/scripts/<id>.script.ts`:
  - `const line = (si: number, li: number, offset = 0) => timing.scenes[si].sentences[li].start + offset;`
  - `timing`: plays per-line WAVs.
  - `music: STUDIO.defaultMusic` (loops at **`0.30`** base volume, auto-ducks to `35%` during voice).
  - `autoSfx: true` after installing the matching local SFX (derives sparse `whoosh`, `pop`, `typing`, `ding`/`alert`, `tick` from `public/audio/sfx/`).

## 4. Register, Verify & Render
1. Register `<Composition id="<PascalName>Explainer" component={ExplainerShort} defaultProps={{ script }} {...explainerShortMeta(script)} />` in `src/Root.tsx`.
2. Verify with `npx tsc --noEmit` and render key beat stills (`npx remotion still <Id> out/check/<id>/beat.png --frame=N --scale=0.4`) to check alignment, safe margins (`x 120…960`, `y 140…1490`), and zero overlaps.
3. Fast GPU render on Windows:
   ```powershell
   npx remotion render <Id> out/<id>.mp4 --codec=h264 --crf=18 --concurrency=3 --gl=angle
   ```
