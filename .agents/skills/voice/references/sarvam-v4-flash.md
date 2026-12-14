# Sarvam Bulbul v4 Flash for video narration

Adapted from the supplied Sarvam *Best Practices (Bulbul:v4-flash)* guide. Use when evaluating Flash or preparing a Flash take. Keep an approved v3 or custom voice unless the owner requests a switch.

## Check the request before spending credits

- Confirm the standard Sarvam REST path. A custom voice ID can route to a separate cloning endpoint. Check the resolved request and avoid printing secrets.
- For offline edits use WAV via POST `/text-to-speech`. Keep each request within 2,500 characters. The studio defaults to 44.1 kHz, and the guide also lists 48 kHz for REST. Decode the base64 audio before saving. Streaming is for live playback and tops out at 24 kHz.
- **Compatibility check** — the supplied Flash REST examples require `language_code`. Inspect `scripts/voice.mts` first. If it still sends only `target_language_code`, verify the endpoint contract and resolve the mismatch before a paid call. Model and speaker flags alone do not change the field name.
- Pair `--model=bulbul:v4-flash` with an explicit persona. The CLI speaker flag overrides every sentence, including character lines. For multiple speakers check every sentence override and the fallback `SARVAM_SPEAKER`. Restore both model and speakers together when reverting to v3.
- The studio exposes model, speaker, language, pace and sample rate. The guide also describes pitch (−0.5 to 0.5), loudness (0.1 to 2.5), temperature (0.01 to 1), preprocessing and pronunciation dictionaries. Check the actual request body before relying on these extra controls. Invented environment variables have no effect.

## Cast the voice

Choose a style for the whole scene. Use a mixed-language persona for frequent Hindi-English switches. A v3 name alone is invalid for Flash. Treat these as audition candidates.

| Delivery | Candidate personas |
|---|---|
| Hinglish conversation | `simran_enhi_customer`, `ishita_enhi_customer` |
| Energetic Hinglish | `shubh_enhi_ads` |
| Hindi teaching | `ishita_hi_edtech`, `shruti_hi_edtech` |
| Hindi documentary | `anand_hi_documentary`, `ratan_hi_documentary` |
| Indian English teaching | `aparna_en_edtech` |

For an approved comparison, keep the same hook, difficult term and closing sentence. Try another style of the same voice before replacing the narrator. Re-recorded personas may sound different from their v3 namesakes.

## Write and listen

- Write Hindi in Devanagari and English in Latin script. Use `hi-IN` for Hindi conventions or `en-IN` for Indian English. Keep the spoken line distinct from the caption.
- Example caption — `₹500 order. Delivery free?`
- Example speech — `Order पाँच सौ रुपये का है। तो delivery free होगी?`
- Keep numbers written out in speech because the studio rejects digits after lexicon processing. Check acronyms and brand names after `speakable()`. If a dictionary is wired in, verify its substitutions against the local lexicon.
- Split at complete thoughts. Use commas for breaths, a danda or full stop to finish, and a question mark for a real question. Reserve ellipses for hesitation. Use sentence `pause` for thinking time. Skip SSML and ElevenLabs tags.
- Start near conversational pace (1.0, supported range 0.5–2). Try 0.96 for a dense explanation. Change one control at a time. Listen for clipped endings, awkward switches, overemphasis and rushed answers. Check the edit against the actual recorded words.
- For a 400, check the field names, persona, language and ranges before retrying. For a 403, check credentials privately. For a 429, use bounded backoff with jitter within the approved budget. Stop if the previous request's billing or output is uncertain.
