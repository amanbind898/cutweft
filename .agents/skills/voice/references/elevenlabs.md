# ElevenLabs delivery and pronunciation

Use for ElevenLabs takes only. Adapted from the supplied ElevenLabs *Best practices* guide. Keep the approved words, language switches and meaning intact when directing a performance.

## Select the controls for this take

Check the actual model in the web UI or the API's `ELEVENLABS_MODEL`. Keep the chosen model and voice unless the owner requests a change. The repo API defaults to `eleven_multilingual_v2`. A voice name alone does not identify the model.

| Model | Direction |
|---|---|
| Multilingual v2 | Start with plain speech, punctuation and phonetic respelling. Skip bracketed performance cues and phoneme tags. Use aliases if a pronunciation dictionary is configured. |
| Eleven v3 | Use sparse audible delivery tags, punctuation and sentence structure. Skip SSML breaks and v4-specific IPA syntax. |
| Eleven v4 | Use the same delivery approach as v3. For stubborn names, try slash-delimited IPA in an isolated sample and listen in context. Skip SSML breaks. |
| Flash v2 | The supplied guide describes SSML phonemes for this exact model. Test stress and pronunciation before using a phoneme in production. Don't assume v2.5 behaves identically. |

For other models or uncertain settings, use plain speech until support is confirmed. On a compatible model, use SSML breaks sparingly, up to three seconds per break. Prefer the project's sentence `pause` for a measured gap. The API script rejects digits in spoken input, including numeric markup.

## Direct the performance

1. Pick a voice that already sounds convincing in both Hindi and English at the intended energy. Check a natural line, a difficult language switch and the reveal together. For technical explanations keep the baseline conversational so a punchline has room to land.
2. Write complete thoughts. Use a comma for a breath, a question mark for a genuine question and an ellipsis for hesitation. Reserve emphasis for the word that changes the meaning. Avoid stacking punctuation, tags and an edit pause on the same beat.
3. For expressive models, place one clear audible cue immediately before the change in delivery. Leave ordinary lines clean. Keep stage directions, camera moves, speaker labels, music and effects out of spoken input. If asked to enhance existing copy, return only the directed lines in their original order unless notes were requested.
4. Listen for a spoken tag, fake laughter, accent drift, rushed English or a swallowed last syllable. Remove a distracting cue first. Adjust one setting at a time. Start near the narrator's normal speed and use the skill's pacing guidance. The supplied guide gives a speed range of 0.7–1.2 where supported. Avoid extremes. Confirm model support before tuning stability, style or speaker boost.

### Example for a playful AI narrator

| Beat | Clean speech | Optional v3/v4 take |
|---|---|---|
| Setup | और ये video किसने edit की? | और ये video किसने edit की? |
| Reveal | मैंने। | [deadpan] मैंने। |
| Joke | Alex ने बस कहा, थोड़ा और natural बोलो। | [amused] Alex ने बस कहा, थोड़ा और natural बोलो। |

Let the question land before the reveal. Keep the caption clean, e.g. `Maine.` If the short answer sounds disconnected, audition the question and answer together with a natural pause.

## Prepare and check the actual input

- Read the final text after `speakable()` in `scripts/lexicon.ts`. Expand numbers, dates, units, currencies, URLs and abbreviations according to meaning. For example, `₹499` becomes `four hundred and ninety-nine rupees`, `AI` can be `A I`, and `IDs` can be `I D S` when each letter should be heard. Keep normal spelling and digits on screen.
- Try a local phonetic spelling before editing a shared rule. Test recurring aliases in context. Dictionary matches are case-sensitive and the first match wins. The repo API sends no dictionary IDs.
- Keep a separate ElevenLabs performance copy. The API, web and import scripts all read shared `say` or fall back to `text`. They do not automatically inject or strip tags. For a manual web take, paste the directed copy and preserve the line order for import. For automation, use plain shared speech unless a provider-specific input path has been implemented and verified.
- The API uses one `ELEVENLABS_VOICE_ID` and sends neighboring text for context. Sentence `voice` overrides apply to Sarvam. For dialogue, assign voices in a supported dialogue workflow or record separate takes. Check the actual model's compatibility with the request settings before spending credits.
- After an approved take, listen across edits with the music on. Check the question, reply, transitions and outro against the actual audio. Leave word tails intact and retime visuals from the recording. Follow the parent skill's export checks.
