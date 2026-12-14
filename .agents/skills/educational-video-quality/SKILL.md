---
name: educational-video-quality
description: Channel-wide pedagogical, visual, and accuracy standard for any technical educational video (System Design, LLD, JavaScript/Runtime internals, AI Engineering, Game Engineering, DSA). Enforces understanding-first explanations, interview-ready depth, natural developer Hinglish, visual hierarchy, conflict-driven thumbnails, and a pre-render accuracy check. Use before drafting scripts, scenes, or thumbnails for any technical video.
---

# Educational Video Quality Standard

For every technical educational video, optimize for **understanding first, retention second, aesthetics third**.

## Teaching Style

- Explain concepts at an **interview-ready level**, even in short-form videos.
- Never oversimplify a concept just to keep runtime tight. A Short can run **60–120 seconds** if the mechanism or trade-off requires it.
- Start with the simplest working mental model, then reveal the exact technical terminology once the viewer already sees the idea in action.
- Never introduce jargon before the viewer understands what problem it describes.
- Use natural **developer-style Hinglish**, keeping technical terms in English.
  - Avoid forced or overly formal Hindi words such as *"anusar"*, *"palan"*, *"sunishchit"*, etc.
  - Avoid dramatic or theatrical phrases (e.g., *"parent ka promise nibhana"*). Speak like one engineer explaining cleanly to another engineer (e.g., *"parent ki jagah child use karne par behavior nahi tootna chahiye"*).
- Every important technical statement should answer **why**, not just state a definition.
- Explicitly separate **syntax / compile / type correctness** from **runtime behavior / design / architectural correctness** whenever a bug or bad design passes checks cleanly.
- When an interview-grade term helps (`precondition`, `postcondition`, `invariant`, `coupling`, `idempotency`, `backpressure`, `race condition`, `quantization error`, etc.), explain the concrete behavior in plain language first, then name the term.

## Script Structure

Prefer this progression across domains:

**Hook → Simple definition → Concrete example → Failure → Why it fails → Fix → Interview insight → Memorable summary**

Verify that a viewer finishing the video can:
1. explain the concept in their own words,
2. spot a violation, failure mode, or bottleneck in real code or architecture,
3. explain *why* it fails,
4. apply a concrete fix (and note its key trade-off when relevant),
5. answer the standard interview follow-up.

Do not insert theory merely to sound advanced. Every spoken sentence must earn its place by improving understanding.

## Practical Examples

Prefer real, recognizable software-engineering scenarios over repetitive textbook toys (`Dog extends Animal`, abstract `Foo/Bar` boxes, generic counters):
- **LLD / Code Design:** billing discount overshoot (`₹80 bill − ₹100 coupon = −₹20`), broken interface contracts, tight provider SDK dependencies.
- **System Design:** double-tap retry causing two payments without idempotency, hot-key cache expiry overloading the database, unbounded queues causing latency spikes.
- **Runtime / JS / Game / AI:** stale closures keeping old state, per-frame allocations triggering GC frame drops, overflowing context windows hiding key tokens.

Every example must:
- be immediately understood within seconds,
- have an obvious expected behavior,
- produce a visually unmistakable failure (`−₹20`, `2× Charge`, `12 ms → 48 ms`),
- map directly to the concept being taught.

Explicitly establish every assumption required by the example before labeling anything a failure or principle violation.

## Visual Storytelling

Do not use on-screen visuals merely to repeat narration word-for-word. Communicate state directly through:
- minimal focused code snippets with highlighted lines,
- live input → output transformations and changing numbers,
- arrows, before/after comparisons, and caller/callee or system boundaries,
- clear pass/fail indicators and concise labels.

Rules:
- Keep **one primary idea per visual state**.
- Let important numbers, deltas, and failures dominate the visual hierarchy (for example, `Bill ₹80 − ₹100` leading into a bold `−₹20` is far stronger than a paragraph explaining negative billing).
- Keep on-screen copy significantly shorter than spoken narration.
- Every animation must serve a teaching goal.

## Visual Design

Maintain one cohesive developer/engineering look across the channel:
- strong typography, high contrast, generous spacing, restrained accent colors, consistent code styling, and unmistakable visual hierarchy.
- zero decorative clutter, crowded layouts, walls of text, or gratuitous motion.

## Thumbnail Standard

A thumbnail must communicate the video's **conflict or curiosity** in ~1 second—never attempt to summarize the entire lesson.

Prefer:
- **one** headline concept name,
- **one** striking concrete example or outcome (`₹80 − ₹100 → −₹20`),
- very little supporting copy,
- clear visual hierarchy.

Avoid unexplained notation or jargon on thumbnails that forces viewers to decode meaning (for example, replace `Contract: [0, total]` with `✓ PARENT: ≥ ₹0` and `✕ CHILD: −₹20`). The thumbnail and video opening must tell the exact same conceptual story.

## Accuracy & Quality Gate (Pre-Render Check)

Before finalizing voiceover or rendering any educational video, verify every item:
- Is the definition technically accurate and defensible?
- Does the example genuinely isolate and demonstrate the concept?
- Have all assumptions needed for the example to hold been stated upfront?
- Could an experienced interviewer challenge any claim or edge case?
- Is any technical term used before it is intuitively explained?
- Does the Hinglish sound completely natural when spoken aloud?
- Does every scene introduce clear, distinct information?
- Can any redundant words, code lines, or visual boxes be cut?
- Does the final takeaway generalize the **principle/mechanism**, not merely restate the example?

If any answer is no, revise the script, visuals, or thumbnail before rendering. The finished piece should read and feel like a strong engineer teaching another engineer clearly.
