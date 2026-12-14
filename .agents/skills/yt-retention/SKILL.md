---
name: yt-retention
description: >-
  Read a YouTube Studio audience-retention export, find the moments viewers
  leave, and name the one change to make. Use for "why do people stop
  watching", "my retention is bad", a retention chart or CSV, or "fix my
  pacing".
---

# yt-retention

Use the retention export to identify specific moments to review.

```bash
python .agents/skills/yt-retention/retention.py retention.csv --duration 600
python .agents/skills/yt-retention/retention.py retention.csv --duration 600 --transcript transcript.srt
```

The transcript reader is `../yt-edit/deadair.py`, so install the two together.

**Getting the file:** Studio → the video → Analytics → Engagement → the audience-retention chart →
the download icon → "Audience retention".

**What it reads:** two columns - a position and the share still watching. The position can be
seconds, `m:ss`, a percent of the video, or a 0-1 ratio as the Analytics API gives it. The header
decides when it names the unit; otherwise anything up to 100 is read as percent. **If the position
is a percent, always pass `--duration`** (the length in seconds) - without it the drops have no
timestamps and the transcript cannot tell you what was being said. Ask for the length; do not guess.

The helper prints a fixed 30-second hook label and a generic benchmark. For Shorts, use the timestamped drops and your comparable Shorts; a 30-second window can cover most or all of the video.

## Three different problems

- **Opening loss:** for a Short, inspect the first few seconds and compare with recent Shorts of
  similar length on the channel. Check the visible action, script, and pacing before choosing a fix.
- **Cliffs**: single steep drops, a specific moment - a topic change with no signal, a sponsor
  segment, a long setup. With the transcript, the tool prints what was said there, which is what
  makes the report useful instead of merely interesting.
- **The slide**: the steady loss across the middle. That is pacing, and the fix is cutting, not
  rewriting.

## What to hand back

The biggest problem and one change for it - not five. More only if asked. If viewers stay but reach is low, check traffic sources and Shorts feed metrics before attributing
it to packaging.

## Delivery

Follow AGENTS.md and the user's request for where to save the result and whether to publish.
