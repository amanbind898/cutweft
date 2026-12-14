# Content Studio design system

One look for every video. Tokens live in `src/theme.ts` (the only place for style values); this file is the rules.

## Frame & safe box
- 1080 × 1920. Content lives in the **content box x 120…960, y 140…1490** (`look: { safe: true }`, `src/components/SafeArea.tsx`).
  - Sides 120: tall phones (20:9) fill the screen height and crop ~110px off each side. Top 140; captions bottom-anchored at 1650.
  - Full-bleed worlds (story/x-ray) may reach the edges; keep their key objects and labels inside 120…960.
- **Thumbnails** use **x 100…980, y 140…1370** (`THUMB_SAFE`): YouTube lays the title + views over the bottom of a Shorts card. Background bleeds; text,
  faces and the subject stay inside. Headlines auto-size to one line (`fit()` in `src/Thumbnail.tsx`); check with
  `{"guides": true}` props.
- **No progress bar.** Keep the Follow chip within vertical frames and omit it in landscape.
- **Top header:** `look.category` small mono uppercase at top-left (last segment in accent), the handle at top-right,
  small but bright (`theme.text`). Both inside x 120…960.
- **Counters:** the unit sits to the right of the number ("6 min", "90 %"); the source/context line goes under it.
- **Light palettes** (brand ads only): captions switch to dark text with a white outline automatically.
- Studio: tick `safeGuides` to see covered zones. `npm run check` flags anything outside the box.

## Colour (roles, not decoration)
| Token | Hex | Use |
|---|---|---|
| `bg` | #0B1220 | canvas (dark navy — channel identity) |
| `accent` | #22D3EE | the ONE thing to look at: keyword, active node, tag fill |
| `text` / `sub` / `muted` | #F1F5F9 / #CBD5E1 / #64748B | primary / secondary / de-emphasised |
| `ok` / `danger` / `warn` | #4ADE80 / #F43F5E / #F59E0B | state only (works / broken / careful) — never as decoration |
Brand colours appear only inside logos. One accent per frame; red only means "wrong / danger / VS".

### Palettes (per video: `look.palette`)
`cyan` (default, channel identity) · `violet` (calm "AI" feel, low glow — used by what-is-an-llm) · `amber` (news /
breaking) · `emerald` (security / "it works"). Defined once in `theme.ts` (`PALETTES`, `applyPalette`); components
read tokens only — never hard-code a colour: use `T.accent` / `rgba(${T.accentRgb},a)`. Thumbnails pass the same
palette to `Frame`. Red/green state colours (`danger` / `ok`) stay the same in every palette.

## Typography — three faces, one job each
| Role | Face | Token | Notes |
|---|---|---|---|
| Hooks, headings, captions, tile labels | **Montserrat** 800 (900 for big numbers) | `font` | tight tracking (-2) on headings |
| Code, diagrams, data | **JetBrains Mono** 500/700 | `mono` | real syntax only |
| Tags, badges, chips | **Rajdhani** 700 | `label` | SHORT and UPPERCASE only (condensed, thin in long text) |

Type scale (`type`): hook 112 · heading 84 (72 when > 16 chars) · title 68 · stat 150 · body 44 · caption 52 · small 32 · tag 34 · code 34.
Minimum on-screen size 24px. Max ~8 words per caption line.

## Language
- Voice + captions: Hinglish. **On-screen technical text: English** (`STRUCTURE / STYLE / BEHAVIOR`, `DAYS`, node labels, code).
- Headings may stay Hinglish (they're the channel's voice).

## Space, shape, surface
- Spacing scale (`space`): 8 · 16 · 24 · 40 · 64. Element gap in a column 30.
- Radius (`radius`): 10 tags · 18 cards/rows · 28 panels · pill 999.
- Glow: one standard — `glow` (0 0 20px cyan) on hero/title elements only; **avoid stacked neon glows on nested cards or diagram boxes** (glow clutter lowers mobile readability).
- **Clean Slate Hierarchy & High-Contrast Surfaces (owner, 25 Nov 2026):**
  - For nested boxes, scopes, code cards, and diagram stages, separate depth via stepped neutral dark slates (`theme.slate0` `#0B1220` → `theme.slate1` `#111A2E` → `theme.slate2` `#17223B`) with crisp `2px–3px` borders (`theme.borderDim` inactive, `T.accent` active) — **never** paint whole nested container backgrounds red/green/amber or stack blurry colored `boxShadow` halos.
  - Keep primary labels/code bright white (`#F8FAFC` / `T.text`), secondary labels `#CBD5E1` / `T.sub`, and **keep every readable code line, header, and badge at `≥ 24px` (`24–30px` inside cards)**. Reserve `T.ok`, `T.danger`, and `T.warn` strictly for compact status pills (`✓ FOUND`, `✗ ERROR`, `PAUSE`) rather than whole-card tints.
- **Glowing brand gradient text (owner fine-tuning, Nov 2026):** For hero titles, model names, and key insights:
  ```tsx
  background: "linear-gradient(90deg, #4285F4 0%, #EA4335 32%, #FBBC05 65%, #34A853 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  // In Chromium/Remotion, textShadow can clip or fail on gradient text; drop-shadow filter renders cleanly:
  filter: "drop-shadow(0 0 24px rgba(66, 133, 244, 0.85))",
  ```
- **Neon capsule pills:** Frosted glass capsule with dual inner/outer glow:
  ```tsx
  border: `2px solid ${neonColor}`,
  boxShadow: `0 0 25px ${neonColor}66, inset 0 0 12px ${neonColor}33`,
  background: "rgba(10, 18, 32, 0.92)",
  backdropFilter: "blur(14px)",
  borderRadius: 999,
  letterSpacing: "1.5px", // prevent glowing letters from blurring into each other
  ```
- **Hero Metric Cards (no tiny footers):** 1-line footer bars with 12–16px text get ignored on mobile. Use dedicated **Hero Metric Cards** (height 140–180px, width 840px inside safe box):
  - Left: Massive 68–72px number block + uppercase 16px mono unit.
  - Right: Bold 32–36px title headline, readable subtitle, and high-contrast status pill badge.
  - Entrance: Timed spring bounce (`frame - at - 12`, `damping: 11-12`) right when spoken.
- Background: every look carries a faint grid/dot pattern ("blueprint" feel), incl. the soft aurora/mesh gradients.
- Surfaces: `glass` for every dark panel; **light app-icon tile** (white → #E2E8F0) for logos only.
- **Brand asset transparency:** Never place raw logo PNGs/JPGs with solid white rectangular backgrounds on dark canvases. Strip white background to transparent alpha (`scripts/cutout.py` or alpha threshold) and invert dark logo typography to `#FFFFFF`. On thumbnails, prefer a large standalone transparent brandmark over small boxed text badges.
- **No film grain, no floating background icons/shapes — ever** (removed from the code 13 Nov 2026; never re-add). Depth comes from glass, shadows, vignette and parallax.

## Taste (borrowed from two pro editing skills, Nov 2026)
- Graphics only where they communicate (a list, number, comparison, process, definition, before/after) — never decoration.
- No small coloured label/tag above a heading; supporting text below or beside.
- Sound sparse: ≤ 2 at once, no pings/chimes under speech; final mix normalised to −14 LUFS.
- Body/science: "real world → x-ray → inside" and back; no gore (red glow / warning / x-ray instead).

## Imagery
1. **Logos** for every named product — `logos` element, `public/logos/` (Devicon, MIT), unaltered, identification only.
2. **3D objects** for concepts — Fluent Emoji 3D stickers (`public/stickers/`, MIT).
3. **Real artifacts** over icons — `browser`, `otpCard`, `code`, `arch`.
4. Photos only with a checked licence + on-screen credit (see AGENTS.md).

## Motion
- Everything enters on a spring (pop ≈ damping 10–12); one sweep of sheen on big titles.
- Things land **on the word** the voice says (use `{ s, at }` timings), not all at once.
- Earlier elements dim when the next line starts (focus); the stage (browser/arch/logos) stays lit.
- Camera: slow push/pull/drift + small punch-in per line; one big camera move (2.5D zoom) per video max.

## Sound
Whoosh for camera/scene moves, tick for clicks/counters, impact for VS/stamps, alert/ding for state changes. No `pop.mp3` on asset appearances (owner, 18 Nov 2026). Derived from timing in `AudioLayer` — never baked.

## Banger Thumbnails (owner, 22 Nov 2026)
- **0° Camera Perspective Lock:** Never mix camera angles. When compositing multiple 3D assets (e.g. front-view car + toll barrier gantry), every element must share the exact same 0-degree straight-on eye-level elevation.
- **Open-Stage Ground Blending (No Boxed Card Slop):** Never trap vehicles, props, or scenes inside rectangular card frames or overflow-clipped windows. Let the subject silhouettes breathe on an open stage with natural road/floor blending (radial asphalt gradients, dashed center lines).
- **Giant Official Logo Pill:** The product/topic logo must be displayed BIG (`width: 500–650px`) on a high-contrast white card with glowing accent border so it registers instantly on mobile feeds.
- **Direct & To-The-Point English Headlines:** Clean, authoritative English hooks: `HOW [SYSTEM] WORKS` (96–104px White) + `SYSTEM DESIGN EXPLAINED` (60–68px Accent). Avoid confusing transliterated slang on screen.
- **Generous Vertical Clearance:** Maintain at least 100–130px of clear space between the headline text and the tops of any background props/antennas so words never overlap. Keep bottom verdict badges (`0.4s OFFLINE CACHE ⚡`) centered with comfortable margins.
