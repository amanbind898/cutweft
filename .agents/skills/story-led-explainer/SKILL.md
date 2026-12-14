---
name: story-led-explainer
description: Structure an everyday action into a hidden-process explainer. Choose Trace the Flow or Cutout Worlds for individual shots and return to the opening example for the payoff.
---

# Story-led explainer

Use one recognizable action to carry the viewer through the mechanism. The opening, narration, visuals, and thumbnail should promise the same result. Follow AGENTS.md and the [new-short build workflow](../new-short/SKILL.md) for implementation, language, and output conventions.

## Story and beat map

- Start with an action or visible result and give enough context to understand it. Follow the same payment, request, object, or person through the rest of the Short. Keep its amount, ID, labels, and position consistent across views.
- Find the question that makes the mechanism worth explaining. Resolve it at the end by returning to the opening example. Give dense concepts time to land. Choose the duration and number of scenes after the story works.
- Map each meaningful narration beat to an object, state change, and viewer focus before building. Use a note or table when several people or scenes need to stay aligned.

| Spoken cue | On-screen change | Camera and sound |
|---|---|---|
| The shop's soundbox announces the payment | The same ₹25 appears on the phone and soundbox | Start wide enough to recognize the shop. Push into the soundbox on its chime. |
| The explanation follows a request through two systems | The request moves between named actors. Each actor updates only when it acts. | Track in the direction of the request. Hold when the result becomes readable. |
| The physical process goes inside an object | Transition from the exterior prop to a cutaway in the same orientation | Zoom through the shared point of interest, then let the cutaway settle. |

## Visuals by beat

- [Trace the Flow](../trace-the-flow/SKILL.md) follows the same input across actors and shows how the result changes. Use the UPI worked example for timing and handoffs.
- [Cutout Worlds](../cutout-worlds/SKILL.md) reveals a physical mechanism through original artwork, matched cutaways and comparisons. Use the Sharab worked example for staging.
- Build diagrams and state changes in Remotion so amounts, labels, highlights, and motion can be timed independently. Use genuine screenshots and unaltered logos for identifying a product. Use layered PNG cutouts or a bespoke 3D model when a real object, material, or internal structure carries the explanation. Use the repo's existing components when they fit the domain. Keep adjacent shots consistent in perspective, lighting, and scale.
- Separate the real behavior being explained from an illustrative architecture or mechanism. Show evidence at the relevant claim when the video relies on a source.

## Camera continuity

When a story needs both approaches, match the same object across the switch. For example, follow a tap on a physical phone into the request it sends. Keep the same label or amount visible through the move.

- Establish a readable wide shot once. Push in to reveal a named control or small detail. Pan or track to follow information or an object. Pull back to show how the pieces connect. Use a matched zoom between exterior and cutaway views when it preserves orientation. Let a completed state hold before leaving it.
- With `ExplainerShort`, use `camera[]` with `{t, x, y, zoom}`, where `x` and `y` are stage coordinates. Anchor keys to `timing.scenes[scene].sentences[line].start` plus a measured clause offset when needed. The [prototype implementation](../../../src/explainer-short/scripts/js-prototypes.script.ts) shows the route from wide to detail and back. Use frame-driven camera keys for a bespoke 3D scene.
- Keep the destination, arrow, and resulting state legible through the move. Let reveals carry the motion when they already guide the eye. Keep captions and essential chrome outside the moving stage. Use SFX where the event has a purpose, such as a scan, click, latch, or confirmation.
- When voice timing changes, scrub the spoken cue and its visual together. Check scene transitions, camera settle time, and the closing line and hold.

## Preview and packaging

Preview the actual composition with placeholder timings when voice is pending. Inspect the opening, one important transition, a dense explanation, and the payoff at phone size. Check that the story still reads with sound off and that captions stay clear when the camera pushes in. Follow the repo's verification and authorization rules for voice and final export.

Use [yt-package](../yt-package/SKILL.md) for the title and thumbnail, and [yt-seo](../yt-seo/SKILL.md) for copy-ready metadata. After publication, use [yt-retention](../yt-retention/SKILL.md) when Studio data is available. Compare opening and mechanism beats with similar Shorts from the channel when deciding what to change.
