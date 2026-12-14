# Set up Cutweft for a new channel

## 1. Copy the template

For a quick preview use the [README clone instructions](README.md#run-locally). For a separate project, export the template from `main` into a new folder. This gives the new channel its own Git history.

```powershell
git archive --format=zip --output=content-studio-template.zip main
Expand-Archive -LiteralPath .\content-studio-template.zip -DestinationPath ../new-content-studio
Set-Location ../new-content-studio
git init
npm ci
```

Use Node 22.15+ and Git. FFmpeg is useful for local inspection and contact sheets. The check script also tries Remotion’s bundled FFmpeg. Remotion downloads its browser on first use. To reuse a compatible local browser for layout checks, set `REMOTION_BROWSER_EXECUTABLE` to the executable path. Keep Remotion package versions aligned with the lockfile.

## 2. Set the channel identity

In `src/studio.config.ts`, set the channel handle, creator name, links and accent. For an optional licensed music bed, place the file under `public/audio/music/` and set `defaultMusic` to its path relative to that folder. Set the audience, topic, and language in your first plan. Keep a separate content calendar for each channel.

## 3. Verify the silent starter

```powershell
npm run typecheck
npm run check -- url-shortener
npm run dev
```

Studio includes `url-shortener` and `JsPrototypesExplainer` as editable demos. The optional `motion-demo` needs `blood-vessel.png`, `rbc.png`, `neurons.png`, `liver-healthy.png`, and `dna.png` in `public/motion-demo/`.

Keep local media under `public/` and render output in `out/`. Optional asset helpers are `npm run sfx`, `npm run stickers` and `python scripts/cutout.py <destination.png> <source.png>`. For cutouts, install Pillow. The `--rembg` option needs the Python dependencies in `requirements-toolkit.txt`.

## 4. Make the first video

Ask the agent to start with [the video story pipeline](.agents/skills/video-story-pipeline/SKILL.md), and approve the script before spending credits. Copy `.env.example` to `.env` and enter the new channel’s own Sarvam or ElevenLabs credentials when voice is needed.

```powershell
npm run timing:placeholder -- <id>
npm run voice -- <id>
npm run check -- <id>
npm run render -- <id> --thumb
```

Use `--draft` for a smaller review export, `--no-voice` for a silent narration track, and `--sfx` to enable the legacy engine’s local sound effects once installed. Custom Remotion compositions can also be rendered from Studio. Review the export, copy the Markdown from `publish/<id>.md`, and upload manually in the new channel’s YouTube Studio.

## Shared audio and optional skill tools

- Run `python scripts/audio-library.py --init` to create local music, SFX and license folders. List available paths with `python scripts/audio-library.py --list`.
- Set `STUDIO.defaultMusic` to a path such as `"audio/music/bed.mp3"` once you have the rights. Keep proof in `public/audio/licenses/` and voice clips in `public/<id>/voice/`.
- On Windows, `npm run sfx` downloads samples and synthesizes effects into `public/audio/sfx/`. Review the sources in `scripts/build-pro-sfx.mjs` and verify their usage terms first. You can also supply your own licensed files. Enable automatic cues only after the files exist.
- Upgrading an older checkout? Use `python scripts/audio-library.py --link` to hard-link old effects and the legacy demo music on the same disk. Conflicting files stop the migration. Editing a hard link changes both paths, so back up custom sounds before regenerating effects.
- Optional skill discovery needs Python 3.10+ and PyYAML. Run `python -m pip install PyYAML`, then `python scripts/skills.py --check`.

## Import local voice clips

The import and web helpers default to the Downloads folder under your home directory. Override it with `--dir="path/to/clips"`. Use a dedicated folder with one matching MP3 per line in chronological order. Import copies the latest matching takes and replaces the project clips and timings. Back up approved takes first.
