# Parts you know by what they are

## Why
In the lesson ring the parts are told apart by dot colour. A learner can pass the match task with "the orange one was the outer core" and never learn why. Each part should show what it is and does, so the match tests the Earth, not the app's colours.

## Goals
1. Each part has its own clear motion and look, matching its physical state (`src/content/earth/states.js`):
   - Inner core: a solid ball that slowly grows, with liquid freezing onto its edge.
   - Outer core: strong swirling liquid flow.
   - Mantle: slow convection, with slabs sinking and plumes rising.
   - Asthenosphere: soft, slow ooze.
   - Lithosphere: a rigid shell broken into plates that drift and grind.
   - Crust: a thin skin, thick continents and thin ocean floor.
   - No two parts share a motion. Today the inner core, lithosphere and crust all use "still solid".
2. Shells read as shells in the ring (hollow or cut open), not as solid balls.
3. During tasks the parts turn neutral grey, so motion and shape are the only clues. Explore keeps its colours.
4. Clear feedback when you pick:
   - **Card picked:** the card lifts, gets a solid blue edge and a "Picked" tag, and the numbered labels on the Earth brighten.
   - **Wrong match:** the picked ball shakes for about 0.5 s and flashes red.
   - **Right match:** the ball pulses bright and swells a little, then shows its name.
   - The build task gets the same feedback.
5. Reduced motion: flashes only, no shake, swell or flow.

6. Earthquake waves becomes a lesson task, not a separate step 3:
   - Today it is its own panel button (`#mission-play`, `src/content/earth/mission.js`). It sits beside the lesson and pulls focus from it.
   - Move it into the Beginner and Normal lessons as one task, after build, as the evidence for the liquid outer core. The step order stays predict, find, see the waves, explain.
   - The panel then shows 1 Watch the tour and 2 Take the lesson.
   - Intermediate and Advanced keep step 3 until their lessons are rebuilt.
   - The idle voice menu ('Earthquake waves') stays as a shortcut.
   - Builder note: lesson tasks block Pull apart. The task's "open the Earth" step must open the Earth itself (or skip straight to find) instead of asking for Pull apart.
   - It reports `{right, missed}` like other tasks. The explain question counts toward review, and the predict guess does not, as with b-guess.

## Non-goals
Intermediate and Advanced rebuild. New content text.

## Anti-goals
- Motion so busy that the ring is hard to read.
- Animations that claim more than the content backs. Speeds stay schematic, as they are now.
- Breaking the 402 px phone layout.

## Approaches
- **A. Extend the point shader's motion codes (picked).** Give each part a distinct code, add a task-only grey uniform, and add per-part shake and pulse uniforms. Reuses the existing state-to-motion pipeline, so Explore benefits too.
- **B. Separate overlay meshes per part** (plate outlines, flow lines). Richer, but it adds a second drawing system to keep in step with transforms and explode.
- **C. Animations in the panel cards.** Cheaper, but it moves the learning away from the Earth.

## Left to the builder
The exact shader forms, durations and the hollow-shell treatment, kept within the goals above. Check the result at 402 px and 1440 px.
