---
name: render-publish
description: Render a Short to MP4, run pre-publish visual/audio checks, and prepare YouTube title, description, and hashtags. Use when the user wants the final video or is ready to upload.
---

# Render & publish

## Render

```powershell
npm run render -- <id> --thumb      # → out/<id>.mp4 + out/thumb-<id>.png (props generated in out/props/)
npm run render -- <id> --no-voice   # no-voice version;  --draft = half-res watch-through
```

Never pass inline JSON in PowerShell. If the font fetch times out, retry with `--timeout=120000`.

**Upload queue:** Keep only one verified final MP4 per approved video still awaiting upload in `out/youtube-approved/`. Render raw files, mix intermediates, previews, and checks elsewhere under `out/`. Copy the finished file into the queue only after the final audio/video checks and matching `publish/<id>.md` are complete. Once the Studio upload is verified, remove that local queue copy only when the owner has authorized cleanup.

## Checks before handing over

- **Accuracy & pedagogy gate:** Verify [educational-video-quality](../educational-video-quality/SKILL.md) before locking voiceover or final render.
- `npx tsc --noEmit` passes.
- `npm run check -- <id>` clean: nothing overlaps the caption (bottom-anchored at 1650), nothing in the outer 120px
  on either side (tall phones crop it), no clipped text. Look at the contact sheet, not just the report.
- Check the beginning, middle and end: vertical Shorts should show the Follow chip below the captions; landscape videos must not show a Follow chip. Check each central teaching transition before the change, during the move, and after it lands.
- Duration fits the chosen format (usually 25–60 s; shorter is fine if complete); last scene holds ≥ 1.5 s after the final line. Check that the follow line finishes cleanly and fade the music during that hold.
- Hook frame (~0.5 s) is visually interesting with sound off; no stretch > 3 s without a new element.
- Audio: voice clearly above music (music ducks automatically); no clipping. Listen to every line once for pronunciation.

## YouTube package (give the user ready-to-paste text)

- Save new publishing copy in `publish/<id>.md` (see [publish/README.md](../../../publish/README.md)). Put the title, description (including verified reference link, creator links block, and hashtags), tags, and **Quiz Post** (`## Quiz Post`) in separate plain-text code blocks so each field can be copied directly into YouTube Studio. Keep file links and scheduling notes outside those blocks.
- **Title** (< 60 chars, English keyword first, series + episode if part of one): e.g. `How to Design a URL Shortener | System Design from Zero #4`
- **Compilation chapters:** run `npm run chapters -- <id1> <id2> <id3>` (or `<id1> <id2> ...`) to generate verified YouTube timestamps from `timing.json`.
- **Description**: 1-line Hinglish/English hook, concise breakdown, verified reference links when used, creator links block (`Follow <channel handle> for <channel topics>.` + `GitHub: <configured URL>` + `Portfolio: <configured URL>`), and hashtags.
- **Hashtags** (3–5): `#shorts #codinginhindi` + series tag (`#systemdesign` / `#javascript` / `#solidprinciples` / `#gamedev` / `#dsa`) + topic tag.
- Add it to the series playlist; schedule per `content-plan.csv` / the content calendar Sheet; mark the row Published with the URL.

## Titles & thumbnails that get clicked (learned from big Hindi explainer channels, Nov 2026)

Reference: "Meanwhile Mayank" — 50K subs from only 25 videos (each video is a hit; quality > volume).
- **Topic = a belief the viewer already holds, then flip it.** Their titles: "Jute se daura nahi rukta!",
  "Tetanus jang se nahi hota?!", "Alcohol ka asli asar!", "Zehar vs antivenom". Ours, same pattern:
  "Incognito SAFE nahi hai!", "Delete karne se data delete NAHI hota?!", "Airplane mode mein OTP kaise?!",
  "Java aur JavaScript bhai NAHI hain!". Only myths that are actually false — verify.
- **Title formula:** 3–5 Hinglish words, the negation or the twist in CAPS, ends with `!` or `?!`; put the English
  search keyword in the YouTube title after it (`… | What is JavaScript`).
- **Title vs Thumbnail rule (never duplicate):** The thumbnail opens the curiosity gap (`212 GB HAI, PHIR BHI LOCK!` + `5 KB KEY?`); the YouTube title adds the twist + search keywords (`PS5 Date Badli, Phir Bhi GTA 6 LOCKED?! 🔒 | System Design`).
- **Thumbnail formula (3 elements max — mobile 0.5-second test):** ONE moody full-bleed backdrop + 2–3 physical focal props (real unaltered poster/object + contrasting curiosity badge, zero glowing UI box slop) + 2 lines of huge condensed bold outlined text (white + hot red/yellow). Keep headline + main subject **visually centered toward the vertical middle** (above YouTube's bottom overlay `y < 1450`), avoiding huge dead gaps at top or bottom. Shrink-test visually: must read cleanly at 120–160 px wide.
- **Directional arrows:** Connect the shaft and head in one continuous shape. Put the tip on the destination and check the direction at phone size.
- **Thumbnail safe box** (`THUMB_SAFE`, DESIGN.md): everything that matters inside x 100…980, y 140…1370 — YouTube
  lays the title + views over the bottom of the card. Build on `Frame` in `src/Thumbnail.tsx` (centres content in
  the box, headlines auto-fit one line); verify with `{"guides": true}` props before rendering the final PNG.
- They use cinematic, photoreal (AI-generated) imagery. If we do: no likeness of real people, tick YouTube's
  "altered or synthetic content" box when it looks realistic, and keep our explanation/diagrams as the substance
  (YouTube demonetises mass-produced AI content with no original input).
