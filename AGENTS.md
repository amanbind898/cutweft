# AGENTS.md - Cutweft

Set the channel brand in [src/studio.config.ts](src/studio.config.ts). Use [SETUP.md](SETUP.md) for a new machine and [DESIGN.md](DESIGN.md) for the shared look. Each channel chooses its own audience, language, topics, release schedule and assets.

## Production workflow

1. Start every video with the [video story pipeline](.agents/skills/video-story-pipeline/SKILL.md). Research the central claims, verify the worked example, and write an original plan in `plans/<id>.md`. Pair each narration beat with a visible action and a practical shot check.
2. Use [new-short](.agents/skills/new-short/SKILL.md) for Remotion work, [educational-video-quality](.agents/skills/educational-video-quality/SKILL.md) for technical lessons, [story-led-explainer](.agents/skills/story-led-explainer/SKILL.md) for hidden processes, and [shot review](.agents/skills/video-story-pipeline/references/resource-map.md#shot-review) for a muted rough-cut review. Choose a technique from the story pipeline’s resource map when the shot needs specialist help.
3. Keep scripts in `src/data/`. Add an explainer script and register its Remotion composition when needed. Reuse the shared renderer and choose a bespoke visual when it clarifies the mechanism. Verify the hook, the mechanism, and the payoff at phone size. For refactors, visibly move the responsibilities and replay the same input.
4. Generate placeholder timing with `npm run timing:placeholder -- <id>`. Run `npm run typecheck` and `npm run check -- <id>` for registered legacy Shorts. Inspect equivalent stills for separate Remotion compositions. Keep important text in x 120-960 and the main content above the caption band.
5. Before preparing an ElevenLabs take, read the [ElevenLabs delivery guide](.agents/skills/voice/references/elevenlabs.md). Generate voice or render a final video only when the owner asks. Use the [voice workflow](.agents/skills/voice/SKILL.md) and [render checks](.agents/skills/render-publish/SKILL.md). Keep the Follow chip for vertical Shorts and leave it out of landscape explainers. Keep the progress bar off.
6. Use [yt-package](.agents/skills/yt-package/SKILL.md) to review the title, thumbnail and opening together. Use [yt-seo](.agents/skills/yt-seo/SKILL.md) for copy-ready Markdown in `publish/<id>.md`. Upload manually and record confirmed YouTube URLs and dates in the calendar and `plans/published-videos.json`.

## Choose a shot technique

Use the [resource map](.agents/skills/video-story-pipeline/references/resource-map.md) or search with `python scripts/skills.py camera`. Choose [Trace the Flow](.agents/skills/trace-the-flow/SKILL.md) to follow a value, [Cutout Worlds](.agents/skills/cutout-worlds/SKILL.md) for a physical reveal or [Motion Design Studio](.agents/skills/motion-design-studio/SKILL.md) for a continuous transformation. Use the channel’s chosen language and brand across examples.

## Assets and accounts

- Check `python scripts/audio-library.py --list` before sourcing audio. Store reusable tracks in `public/audio/music/`, effects in `public/audio/sfx/`, rights records in `public/audio/licenses/` and narration in `public/<id>/voice/`. Keep starter previews silent by default.

- Keep `.env`, renders, recordings, voice, music, generated art, credits and production assets under `public/` local. Choose sources with verified reuse terms and keep credits with the media. Obtain approval before installing optional tools, connecting accounts, generating paid media, or publishing.
- Use another creator’s work as a reference for editorial technique. Create original examples, dialogue, assets and shots appropriate to this channel.
- For clean cutouts, generate the subject against solid white and run `python scripts/cutout.py <destination.png> <source.png>`. Preserve owner originals. See [SETUP.md](SETUP.md) for optional art and sound dependencies.
- The [Maverick animation references](.agents/skills/maverick-animation.md) are opt-in. The same rule applies to external workflows described by the other vendored skills.
- Never expose API keys or private account identifiers. Push only when the owner asks.

Use one copy of each skill in `.agents/skills/`. Put reusable direction here, style standards in DESIGN.md, and video-specific decisions in the video plan.
