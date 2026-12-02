# Active Lesson Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the read-then-click lesson at Beginner and Normal with a lesson of tasks (guess, match, build, why, memory, review). Match and build run on the 3D Earth taken apart.

**Architecture:** The pure logic is unit-tested under node --test: the run state, saving, misses and review, the attempt rules, and settle physics from PREM. Five small DOM activity modules share one contract, `run(host, task, ctx) → Promise<{ right, missed }>`. The scene gains a per-part offset and scale. main.js runs the new lesson for levels whose lesson is in the task format; Intermediate and Advanced keep the current step path until phase 2.

**Tech Stack:** Vanilla JS, Three.js, Vite 8, node --test.

**Spec:** docs/superpowers/specs/2026-12-02-active-lesson-design.md

## Global Constraints
- Copy: short plain labels, no colons or semicolons in labels, never the word "mission", no citations shown at Beginner and Normal.
- Progress stays in this browser only (localStorage). Saved lesson is `{ v: 2, i: taskIndex, missed: [...] }` per level; anything else is ignored.
- Every task has a keyboard path and a hands path; focus moves sensibly; reduced motion replaces movement with a short fade.
- Works at 402 px and 1440 px.
- Sinking consequence only when densities differ by at least 10%; densities from `premAt` at the layer's mid-depth (`GEOMETRY` in src/models/earth.js).
- Missed item id is `taskId:itemId`; review opens the next visit with at most 2 items; unknown ids are dropped.

## Rulings against the spec (recorded here, tell the user)
- **Hands use point and hold, not pinch.** src/gestureEngine.js has no pinch on purpose ("too close to pointing", 2026-11-22 recordings). In match and build, hands take the two-step path: point and hold a card or part to pick it, then point and hold its target. The two-hand pull and fist zoom stay paused during these tasks, as the spec says.
- **The upper levels keep `showOrderActivity` until phase 2.** Moving their order steps onto the build module would tie phase 1 to content that is not being rebuilt yet. "Play this lesson for me" is removed at every level.

## Review Focus
- Leaving the lesson mid-build (Leave, the tour, Study this part, a level change) must reset every part's offset and scale, with no parts left floating in explore.
- A level change while a task runs must cancel that task's promise path, so no late result writes into the other level's save.
- With hands, a dwell on a card must not also fire the part under it. Cards in the panel are DOM targets and parts are model targets, and only one fires.
- A review item whose task id still exists but whose item has gone (a part renamed) must be dropped, not crash.
- At 402 px, six parts apart (Normal) plus the bottom sheet must leave every part pickable and inside the field.

---

### Task 1: Lesson run state and saving

**Files:**
- Create: `src/lessonRun.js`
- Test: `scripts/lessonRun.test.mjs`

**Interfaces:**
- Produces:
  - `parseSaved(raw: string|null) → { i: number, missed: string[] } | null`. Returns null unless the value has `v === 2`.
  - `class LessonRun { constructor(tasks, saved?); task; i; missed: Set<string>; record(taskId, { right, missed }); next() → boolean; retryQueue() → string[]; toSave() → { v: 2, i, missed } }`
  - `reviewItems(missed: string[], tasks, max = 2) → { task, itemId }[]`

- [ ] **Step 1: Write the failing tests**
  - `parseSaved('3')` and `parseSaved('{"i":2}')` are null; `parseSaved('{"v":2,"i":3,"missed":["b-match:crust"]}')` is `{ i: 3, missed: ['b-match:crust'] }`; garbage JSON is null.
  - `record('b-match', { right: false, missed: ['crust'] })` puts `b-match:crust` in `missed`. `retryQueue()` lists it once, even after recording twice.
  - `toSave()` round-trips through `parseSaved(JSON.stringify(...))`.
  - `reviewItems(['b-match:crust', 'b-match:gone', 'x:y', 'b-why:q1'], tasks)` returns 2 items: crust for b-match, then q1 for b-why. `gone` (not an item of b-match) and `x` (no such task) are dropped. Item ids come from `task.items` (array of ids) or `task.id` for single-question tasks.
- [ ] **Step 2: Run `node --test scripts/lessonRun.test.mjs`**. Expected: FAIL, module not found.
- [ ] **Step 3: Implement in `src/lessonRun.js`.** An item right on the retry is removed from `missed`.
- [ ] **Step 4: Run the test.** Expected: PASS.
- [ ] **Step 5: Commit** `Add the lesson run state and saving`

### Task 2: Settle physics

**Files:**
- Create: `src/settle.js`
- Test: `scripts/settle.test.mjs`

**Interfaces:**
- Consumes: `premAt(depthKm)` (src/content/earth/prem.js), `GEOMETRY` (src/models/earth.js).
- Produces:
  - `layerDensity(partId) → number` (g/cm³, PREM at mid-depth)
  - `buildOrder(level, parts) → string[]` (layer ids, centre outwards, sorted by GEOMETRY bottom depth descending)
  - `settleOutcome(slotId, placedId) → { sinks: boolean, ratio: number, line: string }`

- [ ] **Step 1: Write the failing tests**
  - `layerDensity('inner-core') > 12`, `layerDensity('crust') < 3`.
  - `buildOrder('starter', EARTH.starter.parts)` equals `['inner-core','outer-core','mantle','crust']`. The alevel list equals `['inner-core','outer-core','mantle','asthenosphere','lithosphere','crust']`.
  - `settleOutcome('inner-core', 'crust').sinks === true`, and its `line` matches `/sinks|heavier/`.
  - `settleOutcome('asthenosphere', 'lithosphere').sinks === false`, and its line matches `/cold|rigid/`.
  - No line contains `:` or `;`.
- [ ] **Step 2: Run** `node --test scripts/settle.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Threshold:** `sinks` when `max/min ≥ 1.1`.
  - **Wording:** lines use rounded ratios ("about 4 times heavier") and the titles in lower case.
  - **The plate pair:** the no-sink line for lithosphere and asthenosphere is fixed copy: "They weigh about the same. The plate stays on top because it is cold and rigid, and the layer below is hot and soft."
  - **Other no-sink pairs:** "They weigh about the same, so neither sinks. Look at what each one is made of."
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `Add settle physics from PREM`

### Task 3: Per-part offset and scale in the scene

**Files:**
- Modify: `src/scene.js` (uniforms, the point and cut-face vertex shaders, `update`, `_toScreen`/`pick`/`labelPoints`)
- Create: `src/partXf.js`
- Test: `scripts/partXf.test.mjs`

**Interfaces:**
- Produces:
  - `src/partXf.js`: `applyXf([x,y,z], xf) → [x,y,z]` scales about the origin by `xf.s`, then adds `xf.x, y, z`. `easeXf(cur, target, dt) → xf`, using the same rate as the explode easing.
  - Scene: `setPartXf(i, { x, y, z, s })`, `clearPartXf()` (all back to `{0,0,0,1}`), and `partXfActive` (a boolean).
  - Uniform `uXf: vec4[MAXP]` (xyz offset in model units, w scale), applied to `q` after explode and before rotation in both shaders.

- [ ] **Step 1: Write the failing tests.**
  - `applyXf([1,0,0], {x:0,y:1,z:0,s:0.5})` deep-equals `[0.5,1,0]`.
  - `easeXf` moves toward the target and reaches it within 1e-3 after 3 s of 1/60 steps.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement `partXf.js`, then wire the scene.**
  - **Picking:** `pick` and `labelPoints` apply `applyXf` to each sample before `_toScreen`, so picking matches the drawing.
  - **Resetting:** `resetView()` and `setModel()` call `clearPartXf()`.
- [ ] **Step 4: Run `npm test`.** Expected: PASS. In the browser, use the console to run `scene.setPartXf(0,{x:1.2,y:0,z:0,s:0.6})`. The first part moves and shrinks, and clicking it still picks it.
- [ ] **Step 5: Commit** `Give each part its own offset and scale`

### Task 4: The attempt rules and the choice activities (guess, why)

**Files:**
- Create: `src/ui/activities/attempts.js`, `src/ui/activities/choice.js`
- Test: `scripts/attempts.test.mjs`

**Interfaces:**
- Produces:
  - `class Attempts { constructor(itemIds); try(itemId, right) → 'right'|'hint'|'reveal'; missed → string[]; done → boolean }`. On the first wrong try it returns 'hint'. On the second wrong try it returns 'reveal' and the item is missed. A right answer after a hint still counts the item as missed.
  - `choice.run(host, task, ctx) → Promise<{ right, missed }>`. The task is `{ id, type: 'guess'|'why', q, options: string[], answer: number, hint, explain, show?: { focus, explode } }`. Options are reshuffled after a wrong try. For 'guess', `ctx.show(task.show)` runs after the attempt so the model shows the answer.
- [ ] **Step 1: Write the failing tests** for `Attempts`: right first time → not missed; wrong, right → 'hint' then 'right', missed; wrong, wrong → 'reveal', missed; `done` once every item is right or revealed.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement both.** choice renders the existing `.tour-check` and `.learn-feedback` styles, with an aria-live feedback line.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `Add the attempt rules and the guess and why activities`

### Task 5: The 3D activities (match, build) and memory

**Files:**
- Create: `src/ui/activities/apart.js` (ring layout), `src/ui/activities/match.js`, `src/ui/activities/build.js`, `src/ui/activities/memory.js`
- Modify: `src/styles.css` (cards, slot outline, bottom sheet at ≤ 600 px)
- Test: `scripts/apart.test.mjs`

**Interfaces:**
- Consumes: `Attempts` (Task 4), `setPartXf`/`clearPartXf` (Task 3), `buildOrder` and `settleOutcome` (Task 2).
- Produces:
  - `ringLayout(n, wide: boolean) → { x, y, z, s }[]`. On wide screens the parts sit on a full ring at radius 2.2. On narrow screens they sit on an arc across the top half (y ≥ 0.4) at radius 2.0. Each s = 0.55.
  - `ctx` for these modules: `{ scene, parts, level, hands, reduced, onPick(fn), offPick(), show() }`. `onPick(fn)` routes model picks (mouse click, hands dwell through atModel) to `fn(partIndex)` while the task runs.
  - **match** (task `{ id, type: 'match', items: partIds }`):
    - **Cards:** one card per item with that part's `short`, as buttons.
    - **Placing:** drag a card onto a part with the mouse. With the keyboard or hands, pick a card and then a part.
    - **Feedback:** a wrong drop says "That card describes the X" (the part the card belongs to).
  - **build** (task `{ id, type: 'build' }`):
    - **Slots:** filled from the centre out, using `buildOrder`.
    - **Placing:** drag a part onto the centre with the mouse. With the keyboard, each part is a button in the panel ("Place the crust"). With hands, dwell on the part, then dwell on the centre target.
    - **Wrong part:** scale it to the slot's radius and show "Let it settle". Pressing it plays `settleOutcome`: the denser part animates inward over 1.2 s, or fades with reduced motion. Then show the line, and the wrong part returns to the ring.
  - **memory** (task `{ id, type: 'memory', items: partIds }`):
    - **Layout:** the Earth is closed with labels hidden. One numbered pin per item sits on the cut face, with a select of all titles beside each pin.
    - **Checking:** pressing Check judges every pin at once, and wrong pins show the right name.
- [ ] **Step 1: Write the failing tests** for `ringLayout`:
  - every point keeps a distance ≥ 0.9 from its neighbours;
  - narrow points all have y ≥ 0.4;
  - n = 6 fits within radius 2.4.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement the four modules.** Each one calls `clearPartXf()` and `offPick()` in a `finally` when it resolves or is cancelled. A cancel comes as `ctx.signal` (an AbortSignal).
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `Add the match, build and memory activities`

### Task 6: Beginner and Normal lessons in the task format, and the content checks

**Files:**
- Modify: `src/content/earth/lessons.js` (`starter`, `alevel` become `{ tasks: [...] }`; `undergrad` and `postgrad` unchanged), `src/content/check.js`, `scripts/content-script.mjs`, `scripts/lesson.test.mjs`
- Regenerate: `docs/content-script.md` (`npm run script`)

**Interfaces:**
- Produces: `LESSONS.starter.tasks`, `LESSONS.alevel.tasks`, in the shapes from Tasks 4 and 5. Every task has `explain` (rich text, reusing the current step text where it fits) and a unique `id` prefixed `b-` (Beginner) or `n-` (Normal).
- Starter: guess (which layer is thickest, answer mantle), match (4 layers), build, why (why iron is at the centre: answer "It is the heaviest, so it sank"), memory (4 layers).
- Alevel: guess (which layer is liquid, answer outer core), match (6 layers), build, why (why the plate stays on top: answer "It is cold and rigid, the layer below is hot and soft"), the existing `compare` crust activity as a task (`type: 'crust'`, which wraps `showCrustActivity`), and memory (crust, mantle, outer core, inner core).
- [ ] **Step 1: Write the failing tests** in `scripts/lesson.test.mjs`:
  - every task's `items` are layer ids at that level;
  - ids are unique;
  - guess and why `answer` is in range;
  - no text at starter or alevel contains a citation pattern `/\(\w+ et al\.|\(\d{4}\)/`;
  - no `options` label contains `:` or `;`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Write the content, extend `checkContent`, and teach `content-script.mjs` to print tasks.** Then run `npm run script`.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `Rewrite the Beginner and Normal lessons as tasks`

### Task 7: Wire the lesson in main.js and remove Play this lesson for me

**Files:**
- Modify: `src/main.js` (setMode, enterStep, lesson buttons, pickPart, atModel, control, setLevel), `index.html` (lesson box), `src/styles.css`
- Create: `src/ui/lessonView.js` (renders a task run: header "Task N of M", dots, the explain after the attempt, the end retry, the recap "N to review next time")

**Interfaces:**
- Consumes: everything above. `MODULES = { guess: choice, why: choice, match, build, memory, crust }`.
- Produces: `runLesson(level)` in lessonView.js, which returns `{ cancel() }`. It is used for any level where `LESSONS[level].tasks` exists. Otherwise the current `enterStep` path runs.

- [ ] **Step 1: Remove the walkthrough.** Delete `#lesson-play`, `setWalkthrough`, `walkthroughPlaying`, `walkthroughTimer`, `walkthroughComplete` and their uses, and `lesson-task`'s find-the-part flow for task-format levels. `npm test` still passes.
- [ ] **Step 2: Wire the runner.**
  - **Entering:** entering the lesson at a task-format level runs any review items first, then tasks from the saved `i`.
  - **Leaving:** Leave, setLevel, the tour, Study this part and the playground call `cancel()`, which aborts the signal and calls `clearPartXf()`.
  - **The step 2 subtitle:** `lessonSub()` reads `parseSaved` for the "Carry on from task N" subtitle.
- [ ] **Step 3: Wire the inputs.**
  - **Model picks:** `pickPart` and `atModel` route to the active task's `onPick` first. While `scene.partXfActive`, atModel returns part targets even when the Earth is "closed", and the centre slot target `{ click, name: 'Put it here' }` for build.
  - **Hands:** in `control`, two-hand `zoom` and `pull` are skipped while `scene.partXfActive`.
  - **Mouse:** a drag that starts on a part during build or match moves it, using `setPartXf` with the mouse delta converted to model units. On drop, `ctx` tests whether it landed within the slot radius or on a part.
- [ ] **Step 4: Check in the browser** at 1440 × 900 and 402 × 874, for both Beginner and Normal:
  - finish the lesson once with only the mouse, once with only the keyboard, and once with reduced motion emulated;
  - miss one match on purpose, reload and enter again, and the review shows that item first;
  - leave mid-build: every part is back in place and explore picks work;
  - change level mid-match: the other level's save is untouched (read localStorage);
  - with simulated pointing (`debugTest.js`), a dwell on a card fires only the card;
  - no console errors.
- [ ] **Step 5: Run `npm test`, then commit** `Run the Beginner and Normal lessons as tasks`

### Task 8: Final review
- [ ] Run a whole-branch review against the spec and the Review Focus list on the most capable model. Then the impeccable finish check of the lesson panel and the apart state at both widths.
- [ ] Commit fixes. Push only when the user says.
