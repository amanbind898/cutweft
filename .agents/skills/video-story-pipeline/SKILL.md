---
name: video-story-pipeline
description: Lead pre-production for every new Content Studio video. Research the topic on the web, write an original story and script, then route each shot to the best available studio skills, resources, and verification.
---

# Video story pipeline

The lead agent starts here for every new video. Use the strongest available reasoning model for research judgment, story, and shot direction. The lead owns the final brief even when another agent handles a permitted production task.

Develop the brief in `plans/<id>.md`. Read the [resource map](references/resource-map.md) to discover the latest complete skill inventory and available studio materials. Extend an existing plan when present and keep the user's approved premise.

## 1. Research the topic on the web

Before drafting the story, search for the underlying mechanism, a concrete example, and evidence a viewer can recognize. Read the actual source pages. Prefer official docs, papers, filings, dataset owners, and first-party engineering write-ups. For a recent event, verify the event date and latest status separately. Honor any user instruction limiting research or browsing.

Record the audience, what they already understand, and the question they should be able to answer at the end. Keep a short evidence table with claim, source URL, date or version if relevant, what the source actually establishes, and which shot uses it. Flag assumptions and illustrations. Run worked examples before writing the reveal. Revise the premise when the evidence changes it.

## 2. Find the story

Sketch distinct premises when the angle is open. Each should name an action, the object or person it affects, an obstacle or surprising result, and what the viewer will see that explains it. Compare specificity, visual potential, factual strength, and how quickly a new viewer can understand the setup. Record the winning premise and why. Give it a concrete opening, an escalation, and a visual payoff that answers the opening question.

- A mechanism video can follow the same input through a decision and back to the visible outcome.
- An investigation can open on two observations that seem incompatible and resolve them with evidence.
- A design lesson can replay the same input after a requirement or implementation changes.
- A product or tutorial can follow a user trying to finish one task, then show the completed result.

For a reference video, record the editorial moves in functional terms, such as a count that becomes a crowd or a screenshot that pushes into one sentence. Build a new premise, objects, script, and shots for our topic.

## 3. Write the narration and visual beats together

Write conversational narration in the channel’s language. Give each spoken beat a job such as establish, change, explain, or resolve. Put the answer in a visible result and then make the takeaway explicit. Budget the hold around a number, code line, or evidence quote so the viewer can read it.

Name the topic in the opening. Put each headline concept on screen and explain it in plain language when the example first demonstrates it. Use the closing beat to connect concepts the viewer has already met.

**First-use term check, before script lock:** Scan the spoken hook and every chapter in order. Give each new load-bearing term a one-line plain-language meaning before relying on it, even if a related feature is explained later. For example, establish the network edge as locations closer to users before saying “the edge answered.” Then distinguish a CDN cache reusing a stored response from a function executing code, and distinguish a runtime (how code runs) from a region (where it runs). Put the definition beside the visual that proves it; a heading alone does not teach it. Cut repeated setups and filler rather than trimming the definition or the example that makes it clear.

For an approved tutorial-interest CTA, ask one useful question with two or three concrete choices from the lesson. Put it on the outro hold and in the publish-file pinned-comment draft. Do not regenerate approved voice just to add the CTA unless a spoken version is separately requested.

For a refactor or architecture change, give the change its own narrated beat. Establish the original code and the separate reasons to edit it. Name each method or responsibility as it moves to its new owner. Hold the new layout long enough to read. Replay the original requests separately with the same starting input and show which code responds, which output changes, and what stays stable. Keep captions on the current action until the corresponding result lands.

In the SRP checkout example, move `calculateTotal()` from `Invoice` into `Pricing`, then move `formatReceipt()` into `ReceiptFormatter`. Replay the discount request to change the total while the layout holds. Replay the logo request to change the layout while the total holds. Verify that a muted viewer can point to where each method went and that the narration names both owners before moving to the interview question.

Use this as the working shot list. Combine rows when they share one continuous action and add rows where a reveal needs a hold.

| Approx. time | Spoken line or cue | What is on screen and what changes | Camera, cut, or sound | Verification |
| --- | --- | --- | --- | --- |
| Opening | The hook and its immediate context | Show the action, input, or first result | Hold long enough to recognize it | Hook works with sound off |
| Mechanism | Explain the decision in order | Follow the same object or value to its next state | Push toward the named control or carry the same object across a cut | Input, logic, and result agree |
| Payoff | Answer the opening question | Return to the opening object and show the consequence | Hold the result while the narration lands | A viewer can explain what changed and why |

For a shot that has no clear action, decide whether the viewer needs orientation, evidence, or a pause to read. Give it one of those jobs or cut it.

## 4. Direct each scene and select its skills

For a weak or generic shot, run the [muted shot review](references/resource-map.md#shot-review) before polishing. Choose the clearest motion and asset treatment and retain the approved Content Studio template.

Use the inventory and routing cues in the [resource map](references/resource-map.md). Read the actual skill before assigning it to a shot. Pick the technique that best shows the action. Use a UI replay for a state change, a marked-up source for evidence, or 3D when viewpoint, depth, or physical movement explains something. Verify that the title, thumbnail, and opening make the same promise with [yt-package](../yt-package/SKILL.md).

For each scene, name the animation technique and what it helps the viewer see. Consider [Motion Design Studio](../motion-design-studio/SKILL.md) when motion can explain a transformation. For an AI Engineering example, keep one sentence visible as it splits into tokens, then align each token with its ID. Verify the pairs with the named tokenizer. Label illustrative projections or sample data clearly.

Add a scene card under the beat map for each scene. This is the handoff a builder should be able to execute.

- **Purpose and timing** — Scene ID, duration, exact narration cue, and what the viewer should understand when the shot ends.
- **Staging** — Starting frame, focal object, position and scale, visible state change, on-screen copy, and final readable frame.
- **Motion and edit** — Camera start and landing, transition into the next shot, hold, and any sound cue attached to the action.
- **Skill and resource** — Exact skill name and path, what it does in this shot, existing component or asset path, and any original asset or capture needed. Note source and credit where relevant. Give a practical fallback for a dependency that may be unavailable.
- **Check** — A specific frame, action, or outcome to inspect. For example, check that the same cart is still visible after the cut and that the fee changes only when the new rule runs.

## 5. Check the rough cut before polishing

Build inexpensive preview shots with placeholder timing. At phone size, review the opening, the hardest explanation, and the payoff. Play the preview muted and check whether the action, outcome, and link between them are still clear. Then read or listen to the narration on its own to check the logic and delivery. Fix missing context, rushed lines, and unreadable shots before spending time on assets, transitions, or rendering. Use the repository's existing voice and export rules.

The brief is ready for handoff when it contains the source table, selected premise, complete narration, beat map, scene cards, and asset list. For a request limited to a plan, deliver that brief. For a production request, carry the approved scope through the build and verification.
