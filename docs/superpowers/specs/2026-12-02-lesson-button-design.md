# Lesson button instead of the Explore / Lesson switch

## Why
Step 2 in the panel is headed "Lesson" but shows a switch set to "Explore". Explore is not something you choose; it is what the app does when nothing guided is running. Next to "Learn about this part" and "Start the lesson here", learners cannot tell the paths apart.

## Goals
- Three guided things, each one button with a clear verb: watch the tour, take the lesson, study one part.
- Exploring needs no button: it is the state when none of those is running.
- No content changes; lesson steps, questions and progress saving stay as they are.

Non-goals: merging the tour and lesson, a Learn tab, progress ticks (approach B, later if wanted).

## Approaches
- **A, chosen:** replace the switch with a button, rename the per-part drill.
- B: Explore and Learn tabs with a course list. Bigger panel rework.
- C: merge tour and lesson into one path. Changes the content structure.

## Design
- Step 2 becomes a button styled like steps 1 and 3: **Take the lesson**, subtitle "Every layer in order, with questions". It keeps `id="mode-lesson"` so the walkthrough tip still points at it. When a lesson was left part way, the subtitle reads "Carry on from step N".
- While the lesson runs, the step 2 button hides and the lesson box shows a **Leave the lesson** button in its header. Leaving returns to exploring and keeps the saved place, as the Explore button did.
- The `#mode-explore` button and the switch are removed. The focus after "Use the mouse" moves to the layer picker.
- "Learn about this part" becomes **Study this part** (panel and part card), since it is a short activity on one part, not only a quiz. "Start the lesson here" stays.
- Tour text and README alt text that name "Learn about this part" are updated to the new name; `npm run script` regenerates the content script.

## Left to the builder
Exact spacing of the Leave button in the lesson header, within the existing Thin Section styles.
