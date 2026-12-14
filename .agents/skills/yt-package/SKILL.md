---
name: yt-package
description: >-
  Write and test a video's title and thumbnail together, linted for truncation,
  repetition and vague words before it goes live. Use for "title ideas", "what
  should I call this", "thumbnail text", "my click-through is low", packaging,
  or renaming a video that already exists.
---

# yt-package

A viewer sees the title and the thumbnail in the same glance, so write them as one thing. The
commonest waste is a thumbnail that repeats the title: two surfaces, one message.

```bash
python .agents/skills/yt-package/title.py --title "..." --thumb "THREE WORDS"
python .agents/skills/yt-package/title.py titles.txt --thumb "THREE WORDS"    # one per line, ranked
```


## Before you start

1. Read AGENTS.md, the video script and its publish Markdown. For Shorts, match the title and
   thumbnail promise to the opening demonstration.
2. Never make up a number. "Doubled" needs the before and after.

## What the linter checks, and why

- **Length.** About 60 characters survives desktop search and about 40 a phone feed. YouTube does
  not publish either number - truncation is by pixel width - so treat them as the safe side, not a
  law. A desktop cut loses the end; a phone cut can lose the subject. The hard limit is 100, and
  `<` `>` are not allowed.
- **Repetition.** The thumbnail says what the title does not.
- **Thumbnail words.** Three at most. A fourth turns to mush at feed size.
- **Something concrete.** A number, a name or a date beats any adjective.
- **Capitals.** Two all-caps words is the limit before it reads as shouting.

## The method

1. Write ten titles. Lint them all. Show the best three with their scores and the one issue each has.
2. For the winner, write the thumbnail: the single image, the expression, at most three words, and
   how the background keeps contrast at feed size.
3. Use the score to spot wording issues. Choose the title that makes the clearest promise for
   the intended viewer. Verify current Studio test eligibility before suggesting an A/B test.

## Delivery

Follow AGENTS.md and the user's request for where to save the result and whether to publish.
