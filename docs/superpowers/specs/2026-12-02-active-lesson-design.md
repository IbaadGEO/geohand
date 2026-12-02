# The lesson, rebuilt around doing

## Why
The lesson is mostly reading: a paragraph per step, then click the next part to go on. "Play this lesson for me" clicks through for you, which is what Watch the tour already does. Learners finish without having pulled anything out of memory or built anything themselves. The lesson should feel taught: several ways of learning, each one asking the learner to act before being told.

## Goals
- The tour is for watching; the lesson is for doing. Every lesson step is a task, and the explanation shows after the attempt.
- Several kinds of task, mixed per level, so a lesson feels like a lesson and not one game.
- The centrepiece at Beginner and Normal is the 3D Earth taken apart and rebuilt by the learner, with mouse, hands or keyboard.
- Wrong orders show real physics (heavier material sinks), never invented drama.
- What a learner gets wrong comes back: once at the end of the lesson, and again at the start of their next visit.

Non-goals: new science content beyond what the levels already state; scoring, grades or accounts; a teacher dashboard; changes to the tour, Study this part, Earthquake waves or the playground.

Anti-goals (a failure even if it works):
- A task that can be passed by clicking at random until it goes green.
- A 3D task that only works with a mouse, or only with hands.
- A consequence that is not true ("the Earth would explode").
- Losing hand tracking first, phone use (about 402 px wide), visible evidence at Intermediate and Advanced, or reduced motion.

## Constraints
- Vanilla JS, Three.js, Vite; tests with node --test (`npm test`, which also runs the content checks and `npm run script --check`).
- Copy: short plain labels, no colons or semicolons in labels, never the word "mission", no citations shown at Beginner and Normal.
- Learner progress stays in this browser only (localStorage), like the current lesson and Study this part.
- Keyboard path for every task; focus moves sensibly; reduced motion replaces movement with a short fade.
- Works at 402 px and 1440 px.

## Approaches
- **A, chosen: one toolkit of activity modules.** Each task type is its own module under `src/ui/activities/`, with one shared contract. A level's lesson is a list of tasks in `src/content/earth/lessons.js`. Beginner and Normal ship first; Intermediate and Advanced reuse the modules with new content.
- B: add activity kinds to the existing text-first steps. Smaller now, but keeps reading before trying and grows per-level special cases.
- C: hand-build Beginner and Normal, generalise later. Fastest demo, but a rewrite for the upper levels.

## Design

### The task types
| Type | What the learner does | Feedback |
|---|---|---|
| guess | Answers before being told; the model then shows it | The explanation, with the model set to show the answer |
| match (3D) | The Earth comes apart; drag each definition card onto its part | Card snaps on and the part lights; a wrong drop names what that card describes |
| build (3D) | Rebuild the Earth from the centre out | Right part settles into place; a wrong order shows the consequence (below) |
| why | Choose the reason, not only the fact | The reason explained, including why the others are wrong |
| memory | Label a blank cross-section from memory, no hints | Right labels lock; wrong ones show the right name at the end |
| evidence | Predict, then see the data or the waves (Intermediate and Advanced) | The observation shown, and what it rules out |
| review | Opens the next visit with up to two items missed last time | As the original task |

### The shared contract
Each module exports `run(host, task, ctx)` and resolves to `{ right: boolean, missed: string[] }` (item ids still wrong after the second try). `ctx` carries the scene, the level's parts, hands on or off, and reduced motion. The lesson runner calls tasks in order and owns progress, the end-of-lesson retry and saving.

### Misses
First wrong answer gives a hint; second shows the answer and marks the item missed. Missed items come back once at the end of the lesson. Anything still missed is saved and opens the next visit at that level (review), at most two items. No hard block: the learner can always go on.

### The 3D Earth: match and build
The scene gets a per-part offset and scale (a uniform array sized MAXP, applied in the point and cut-face shaders), eased each frame like the explode amount. Picking uses the same transform.

- **Apart:** the parts float out to a ring around the empty centre, each turned to show its cut face, with its title hidden for match and build.
- **Match:** cards sit in the panel (bottom sheet on phone). Drag a card onto a part, or pick a card then pick a part (click, Enter, or point-and-hold with hands). The card text is the part's existing `short`.
- **Build:** the centre shows an outline of the next slot, innermost first. Drag a part into it (mouse drag, hand pinch, or select then Enter).
  - Right part: it scales to its true radius and settles.
  - Wrong part: it is scaled into that slot so the learner sees the wrong Earth, then "Let it settle" plays the consequence: the denser material sinks through the lighter one until the layers sit in density order, and the wrong part floats back out. One plain line says why, e.g. "Iron is about twice as heavy as rock, so it sinks below it." Reduced motion: a fade between the wrong and settled states.
  - Densities come from the existing content (PREM figures already in the level text). No outcome is shown that the content cannot back.
- **Which parts:** layers only, never boundaries, as the level's model draws them. Beginner: inner core, outer core, mantle, crust. Normal: the Normal model's layer shells from the centre out; the content step lists them.

### Lessons per level
- **Beginner:** guess, match, build, why, memory. About 8 to 10 minutes.
- **Normal:** the same shape with the Normal layers and one why about the plates and the soft layer beneath.
- **Intermediate (second phase):** guess, evidence from data (place boundaries where wave speed or density jumps, using the existing data views), build, why, memory.
- **Advanced (second phase):** evidence-to-claim (which observation supports which claim), why, memory over boundaries.

The existing step text is reused as the after-attempt explanation. Citations show only at Intermediate and Advanced, as now.

### What goes
- "Play this lesson for me" and its walkthrough code.
- "Your turn. Click the X on the model to go on" steps.
- The panel-button ordering activity becomes the keyboard path of build. The crust compare activity stays as a Normal task until Intermediate and Advanced are rebuilt.
- Saved lesson positions from the old format are ignored (step counts change); the step 2 subtitle falls back to its default.

## Settled after the builder check (designer's calls)
- **Levels and ids.** Beginner is `starter`, Normal is `alevel`; both are rebuilt in the first phase. Intermediate (`undergrad`) and Advanced (`postgrad`) keep their current lessons, including their `order` and `compare` steps, until the second phase. Their order steps run through the new build module's keyboard path, so the old panel-only ordering code can go.
- **Densities.** Each layer's density comes from `premAt(depth)` (src/content/earth/prem.js) at the layer's mid-depth, so no hand-written figures are needed. The line shown to the learner uses rounded values ("about 3 times heavier") and no citation at Beginner and Normal.
- **When sinking applies.** The sinking consequence plays only when the wrongly placed part is at least 10% lighter or denser than the part that belongs in that slot. Otherwise (lithosphere against asthenosphere, where PREM densities are almost equal) there is no sinking. One plain line gives the real reason, taken from the level's text: the plate is cold and rigid, the layer beneath is hot and soft.
- **Normal's build list.** From the centre out: inner core, outer core, mantle, asthenosphere, lithosphere, crust (the six layer shells the Normal model draws). Six parts in the ring must fit at 402 px. On phone, the ring becomes an arc above the bottom sheet.
- **Item ids.** A missed item is `taskId:itemId`, where taskId is set in the lesson content (`b-match`) and itemId is a part id or a question id. A review replays that one item: a single card to place, a single part to put in its slot with its neighbours already built, or the one question. Ids that no longer exist in the content are dropped silently.
- **Guessing.** Cards and choices are reshuffled after a wrong try. An item right only after the hint still counts as missed, so random clicking feeds the review list instead of passing.
- **Hands.** While a 3D task runs, pinch grabs and moves a part or card. Point and hold (the existing HOLD_S dwell) selects for the two-step path. The two-hand pull-apart and fist zoom are paused for the length of the task.
- **Saving.** The saved lesson is `{ v: 2, i: taskIndex, missed: [...] }` per level. The old format is ignored. Starting the tour, Study this part or the playground leaves the lesson as now, and the scene's per-part offsets reset to zero.
- **Picking.** Picking applies the same eased per-part offset and scale on the CPU as the shaders. Hidden titles use the existing label code.

## Left to the builder
- Exact ring layout of the parts when apart, and the card sheet layout on phone.
- Animation timings within the existing Thin Section motion tokens.
- The wording of hints and feedback, within the copy rules.
- Whether the consequence animation moves the parts or blends their positions, as long as denser sinks below lighter and the result is the true order.
