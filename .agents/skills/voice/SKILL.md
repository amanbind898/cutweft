---
name: voice
description: Prepare, direct, generate or repair Sarvam Bulbul v3, v4 Flash and ElevenLabs narration for Shorts and long videos. Use for Hinglish pronunciation, ElevenLabs audio tags, pacing, timing and voice script troubleshooting.
---

# Voice

Resolve the provider before preparing the take. Only for ElevenLabs (explicit selection, API fallback without a Sarvam key, web or import), read [ElevenLabs delivery and pronunciation](references/elevenlabs.md) before writing cues or reviewing audio. Keep Sarvam scripts free of ElevenLabs markup.

For Sarvam, check the selected model. When evaluating or using `bulbul:v4-flash`, read [Flash personas, Hinglish delivery and migration](references/sarvam-v4-flash.md) first. The short speaker names below apply to v3.

Get explicit owner approval before spending credits, including auditions and pickups. In `scripts/voice.mts`, `ONLY` reuses an unselected line only if its timing entry points to an existing clip. Missing files or placeholder timings can trigger extra paid calls. Verify coverage first. For a single audition on a fresh project, use an isolated one-line sample.

## Generate

```powershell
npm run voice -- <id>                          # Sarvam (default when SARVAM_API_KEY is in .env)
npm run voice -- <id> --provider=elevenlabs    # needs ELEVENLABS_API_KEY + ELEVENLABS_VOICE_ID
```

Writes `public/<id>/voice/NN.wav|mp3` and `src/data/<id>.timing.json`; captions, element reveals, SFX and music ducking re-time automatically. Then `npm run dev` and listen through.

## Tune (`.env`)

- For new Shorts, start at about `0.96×` the narrator's usual conversational pace and audition the opening before generating the remaining lines. Add short pauses around questions and important terms.
- Use the per-line `pause` for the viewer's thinking time, such as a roughly 2.5-second interview pause before the answer. For a pronunciation fix, regenerate the affected line and check the cues that follow it.
- Sarvam: `SARVAM_SPEAKER` (default `shubh`; male alternatives `aditya`, `anand`; female `aparna`, `ishita`), `SARVAM_PACE` (0.5–2, default 1.0), `SARVAM_MODEL` (default `bulbul:v3`).
- ElevenLabs: `SPEED`, `STABILITY` (lower = more expressive), `STYLE`, `ELEVENLABS_MODEL`.
- Never leave digits in `say`: Sarvam reads them in Hindi ("Base 62" → "bahsath"). Write them as English words: `Base sixty-two`, `three-oh-one`, `seven characters`.
- Known respellings for Sarvam: `key` → `keey` (else it says Hindi "ki"), e.g. `keey-value pair`.
- Bad pronunciation → edit that line's `say` (respell the word, spell numbers out, add commas for pauses), then redo only that line:
  `$env:ONLY="7"; npm run voice -- <id>; Remove-Item env:ONLY`.
- Line numbers = order of sentences across all scenes, printed by the script.
- **A different voice for one line** (a soundbox, a character): set `voice` on that sentence, e.g.
  `{ text: "\"₹25 PRAAPT hue!\"", say: "पच्चीस रुपये प्राप्त हुए।", voice: "priya" }` (Sarvam speaker; female `priya` works on bulbul:v3).
- **Fix a word everywhere**, not line by line: add it to `scripts/lexicon.ts` (e.g. `PIN` → `पिन`, else it spells "P-N";
  `Neo4j` → `नियो फ़ोर जे`, product names with digits must be respelled because digits are refused), then re-voice the
  lines that contain it (`ONLY=…`). Check the lexicon edit actually applied before voicing — a failed edit wastes calls.
- **"timing has N scenes but content has M"** when voicing a changed video: `src/data/index.ts` validates timing on import.
  Comment out that video's `shorts` line (`withTiming(...)`), run `npm run voice`, then uncomment it. Match the line by
  name, not line number (the file changes).
- Adding/removing a line shifts every later number, so `ONLY` can't be used — re-voice the whole video.

## Troubleshoot (in this order)

1. `SELF_SIGNED_CERT_IN_CHAIN` → confirm the `voice` npm script has `node --use-system-ca`. Else set `NODE_EXTRA_CA_CERTS` to the company root cert. Never disable TLS verification.
2. `UND_ERR_CONNECT_TIMEOUT` / `ECONNRESET`:
   - `Test-NetConnection api.sarvam.ai -Port 443`
   - `curl.exe -sS -o NUL -w "%{http_code}\n" https://api.sarvam.ai/`
   - `netsh winhttp show proxy`; Windows Settings → Network → Proxy (manual proxy or PAC script); tray apps like Zscaler/Netskope.
   - Proxy found → `HTTPS_PROXY=http://host:port` in `.env` (the script uses undici `EnvHttpProxyAgent`).
   - Blocked entirely → generate on another machine and copy back `public/<id>/voice/` + `src/data/<id>.timing.json`, or ask IT to allow `api.sarvam.ai`.
3. `401/403` → key wrong or missing in `.env` (ask the user to re-copy it; never print it).
4. Scene/line count mismatch error from `withTiming` → re-run voice (or `timing:placeholder`) after editing lines.

## Own recording instead

Put a single file at `public/<id>/voice.mp3`, remove `file` fields from the timing JSON, and adjust `start`/`dur` by scrubbing in Studio.

## Final edit and export gate

**Long-form TTS preflight:** Lock the voice script first and keep a separate provider-ready copy. Dry-read hard Hindi/English switches, names, acronyms and numbers; write pronunciations explicitly in the TTS copy while keeping standard spelling on screen. If tagged ElevenLabs delivery was requested, confirm the selected model supports it and autotag only real delivery beats. Estimate credits from the actual final input and a verified model rate or prior similar take; reserve some for pickups. A budget question is not permission to generate.

**Pace the existing take before spending again.** If speech sounds like one continuous breath but individual words are fine, add short gaps at clean sentence, idea and chapter boundaries. Keep the speaker's pace and word tails intact; don't slow the whole take or leave dead air after each line. Re-time the picture, captions and SFX to the edited narration. Use the approved music quietly when background music is in scope; duck it under speech and check it does not pump. Use light SFX on actual state changes (e.g. Deploy click, cache confirmation, key number reveal), not on every cut. Verify final sync, loudness and peak headroom. Preserve the approved cut and raw take during a polish-only pass.

Apply the corrected KISS edit standard to every voiced video:

- Keep the complete approved narration, including the worked example, interview follow-up, and outro. Never trim words or speed up speech just to hit a runtime target.
- Remove dead air only. Leave a short natural beat between ideas, more time for a deliberate viewer question, and a brief hold after the last line.
- Trigger each visual change when its corresponding words are spoken. Check example values, state changes, and final outcomes against the actual narration.
- Choose licensed music and effects with `python scripts/audio-library.py --list`. Keep music optional and use public-relative paths under `audio/`. Duck it under the voice. A requested silent cut must stay silent.
- Check the newly exported MP4, not just the Remotion preview or an older export. Listen end to end, spot-check the synced visual beats, and verify there are no overlaps or clipped lines before upload.
