# Intermediate and Advanced lessons: second phase

## Why
Beginner and Normal now have hands-on lessons: guess, match, build, why, memory, plus Earthquake waves inside the lesson.
Intermediate and Advanced still use the old format. Their lesson is read-and-click-Next text steps with one ordering activity, and Earthquake waves is a separate step 3.
The two halves of the app feel like different products, and the upper levels, which have the richest data, ask the least of the learner.
This is the second phase that the active lesson spec (2026-12-02-active-lesson-design.md) set out.

## Goals
- Every level has the same shape: 1. Watch the tour, 2. Take the lesson (tasks), with Earthquake waves inside the lesson. The separate step 3 goes away at every level.
- Intermediate and Advanced tasks make the learner use evidence: the data views (density, S-wave speed) and observations from the papers the level already cites.
- Citations stay visible at these two levels and show after each attempt, under the explanation.
- The old step lesson code can be deleted once no level uses it.

## Non-goals
- New science claims. Every question and explanation restates text that is already in `lessons.js`, `undergrad.js`, `postgrad.js` or `propertyView.js`, with the same references.
- Changes to Beginner and Normal, the tour, Study this part or the playground.
- Scores, grades or accounts.

## Anti-goals
- A quiz that can be passed by reading the option text, with no look at the model or the data.
- Any card or option that names its own answer.

## Approaches
- **A, chosen: content plus two small modules.** Reuse guess, why, build, memory and quake as they are. Add `evidence` (switch the model to a data view, then pick the boundary where the value jumps) and `claim` (pair each observation with the claim it supports). This is the plan the first spec set out, and it keeps one lesson runner.
- B: content only, using choice questions for evidence. Fastest, but the data views would not be used, so it fails the main goal.
- C: a separate research-style workspace for the upper levels. Too large, and it would split the app again.

## The lessons
**Intermediate** (about 10 minutes)
1. guess: where inside the Earth does density jump the most? Answer: the core–mantle boundary (5.57 to 9.90 g/cm³, PREM).
2. evidence: the model switches to S-wave speed. Pick where S waves stop (core–mantle boundary), then where they come back (inner core boundary, 3.50 km/s). It then switches to Density: pick the biggest jump (core–mantle boundary).
3. build: the Intermediate layers from the centre out (inner core, outer core, lower mantle, transition zone, upper mantle, asthenosphere, lithospheric mantle, continental crust). Oceanic crust is left out because it sits beside continental crust, not over it.
4. Earthquake waves (the existing quake task).
5. why: why do we think the inner core is solid? Shear waves travel through it again.
6. memory over boundaries: Moho, base of the plates, 410, 660, core–mantle boundary, inner core boundary.

**Advanced** (about 10 minutes)
1. claim: pair four observations with the claims they support.
   - Water in a ringwoodite inclusion from a diamond: the transition zone holds water.
   - P-wave travel times show slabs stalled above 660 km: sinking plates often stall near 660 km.
   - Broad slow-shear-wave conduits rising from near the core: wide plumes rise from the lowermost mantle.
   - Post-perovskite forms at about 2,700 km and 125 GPa: the D″ discontinuity may be a phase change.
2. evidence: in the S-wave speed view, pick where S waves stop, and where the 410 and 660 discontinuities sit.
3. Earthquake waves.
4. why: why might post-perovskite explain the D″ discontinuity? It forms at the pressure and temperature found at that depth.
5. memory over boundaries, including the 520 km discontinuity.

The text of the current steps becomes the explanations shown after each attempt, with their references.

## How it fits the code
- `LESSONS.undergrad` and `LESSONS.postgrad` become `{ tasks }`. `taskLevel()` is then true at every level, so the step lesson path, the old `order` activity, the "Start the lesson here" option and step 3 go.
- Tasks may carry `where` and `refs`. The lesson view shows them under the explanation, only at these two levels.
- `evidence` task: `{ type: 'evidence', items: [{ view, q, answer: boundaryId, explain }] }`. The learner picks a boundary on the model (click, point-and-hold) or from buttons in the panel (keyboard). It uses the same two-try rule (`Attempts`) as the other tasks.
- `claim` task: `{ type: 'claim', pairs: [{ id, observation, claim, focus }] }`. The learner picks an observation and then a claim, using buttons only, so it works with keyboard, hands and on a phone. A right pair focuses that part on the model.
- Memory over boundaries: the memory module puts pins on parts, so boundaries need a pin position on their shell. If the module cannot do this, that is the one change it needs.
- Saved progress from the old step lessons at these levels is ignored.

## Left to the builder
- Exact wording of hints, within the copy rules (short plain labels, no "mission", no colons or semicolons in labels).
- Layout of the claim module at 402 px wide.

## Checks
- Content checks: every new task's text comes from the level's existing text, and every reference id exists.
- Unit tests for `evidence` and `claim` answer handling, the same way the other modules are tested.
- Browser check at 402 px and desktop, with the mouse and the keyboard, at both levels.
