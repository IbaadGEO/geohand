# Lesson Button Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Explore / Lesson switch with a Take the lesson button and a Leave the lesson button, and rename the per-part drill to Study this part.

**Architecture:** Markup change in index.html, handler changes in src/main.js (setMode keeps its two modes), copy changes in tour.js and README, styles in src/styles.css.

**Tech Stack:** Vanilla JS, Vite, node --test.

**Spec:** docs/superpowers/specs/2026-12-02-lesson-button-design.md

## Global Constraints
- Copy: short plain labels, no colons or semicolons in labels, never "mission".
- Works at 390px and 1440px; reduced motion still works.
- No content changes to lesson steps or questions.

## Review Focus
- A lesson left part way: the button subtitle reads "Carry on from step N" and Take the lesson resumes there.
- Finishing the lesson (Finish and start exploring) shows the step 2 button again.
- Starting Earthquake waves or the playground while in a lesson leaves the step 2 button visible afterwards.
- Changing level during a lesson keeps the button state consistent.
- Keyboard: Leave the lesson is reachable and focus moves sensibly.

---

### Task 1: Lesson button and rename

**Files:** index.html (step 2 section, lesson-box head), src/main.js (setMode, mode handlers, part-learn label, focus after mouse start), src/tour.js (two strings), src/styles.css (button styles), README.md (alt text), docs/content-script.md (regenerated).

- [ ] Step 1: Replace the `.mode` section's heading and switch with `<button type="button" id="mode-lesson"><i class="step-no">2</i>Take the lesson <span id="lesson-sub">Every layer in order, with questions</span></button>` and add `<button type="button" id="lesson-leave">Leave the lesson</button>` to the lesson box.
- [ ] Step 2: In setMode, hide `#mode-lesson` while mode is lesson; `#lesson-leave` calls setMode('explore'). Remove `#mode-explore` references; focus `#layer-picker` after Use the mouse. Set `#lesson-sub` from loadLesson().i when greater than 0.
- [ ] Step 3: Rename "Learn about this part" to "Study this part" in main.js labels, part card, tour.js and README alt text; run `npm run script`.
- [ ] Step 4: `npm test` passes; browser check at 1440 and 390: take, leave, resume, finish.
- [ ] Step 5: Commit when the user asks.
