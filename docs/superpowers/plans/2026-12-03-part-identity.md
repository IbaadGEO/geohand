# Part Identity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Learners tell the parts apart by what they are and do, not by colour. Picks and matches give clear feedback. Earthquake waves becomes a lesson task.

**Architecture:**
- New per-part motion codes in the existing point shader, chosen by `motionOf(id, kind)` in `states.js`, so Explore gets them too.
- A task look in `scene.js`: grey colours, seen from above onto the equatorial cut, so shells show as rings and the inner core as a disc. Switched on and off by `startTasks` and `endTasks`.
- A small effects module for shake, pulse and tint, used by match and build.
- A `quake` activity module that runs the Earthquake waves steps inside the lesson.

**Tech Stack:** vanilla JS, Three.js point clouds and GLSL, Vite, `node --test` (`npm test` runs everything).

**Spec:** `docs/superpowers/specs/2026-12-03-part-identity-design.md`

## Global Constraints
- **Copy:** short plain labels, no colons or semicolons in labels. Never the word "mission". No citations at Beginner and Normal.
- **Sizes:** works at 402 px (iPhone) and 1440 px desktop. Check both in the browser.
- **Input:** mouse, touch, keyboard and hands (point and hold) all keep working.
- **Reduced motion** (`prefers-reduced-motion: reduce`): no shake, swell, glide or flow. Flashes and still states only.
- **Speeds and shapes are schematic.** Nothing may claim more than `states.js` backs.
- **Explore keeps its colours.** The grey look shows only while a lesson task runs.
- **Commits:** short change-led messages, no AI attribution, no local paths.
- **Dev server:** use port 5178 (`npx vite --port 5178 --strictPort`), never 5177. `?debug` exposes `window.geohand.scene`.

## Review Focus
1. **Leaving a task mid-shake or mid-pulse** (Leave the lesson, tour, level switch) must leave no part offset, swollen or tinted, and Explore must be back in colour from the normal view angle. Test in Task 3 (fx `stop`) and a browser check in Task 2.
2. **Reduced motion:** a wrong match shows a red flash and nothing moves. The new motion codes are still, because the `uMotion` 0 path already holds them. Browser check in Tasks 1 and 3.
3. **The 402 px panel** with the "Picked" tag and the long match cards: nothing overlaps or clips. Browser check in Task 3.
4. **Earthquake task in review and retry:** `itemTask` gives it `items: ['explain']`, and the module must still run from predict. Test in Task 4.
5. **Two parts at a level that share a motion code:** pinned by a test in Task 1.

---

### Task 1: A motion of its own for every part

**Files:**
- Modify: `src/content/earth/states.js`
- Modify: `src/scene.js` (point vertex shader near line 53; face shader only if a motion moves points off the face)
- Modify: `src/main.js:91`
- Test: `scripts/states.test.mjs` (new)

**Interfaces:**
- Produces: `motionOf(id: string, kind: string) -> number`, exported from `states.js`.
  - Codes 1–5 keep their meaning: 1 still solid, 2 creep, 3 convection, 4 liquid flow, 5 boundary pulse.
  - New codes:
    - 6, growing solid: inner core, innermost inner core.
    - 7, plates: lithosphere, lithospheric mantle.
    - 8, skin: crust, continental crust, oceanic crust.
- `main.js:91` passes `(p) => motionOf(p.id, p.kind)` to `HoloScene`.
- `stateOf` and its labels are unchanged.

- [ ] **Step 1: Write the failing test** `scripts/states.test.mjs`
  - `motionOf('inner-core','layer') === 6`
  - `motionOf('lithosphere','layer') === 7`
  - `motionOf('crust','layer') === 8`
  - `motionOf('outer-core','layer') === 4`
  - `motionOf('mantle','layer') === 3`
  - `motionOf('asthenosphere','layer') === 2`
  - `motionOf('cmb','boundary') === 5`
  - For each level in `['starter','alevel']`: the motion codes of that level's build task items (`LESSONS[level].tasks.find(t => t.type === 'build').items`) are all different.
- [ ] **Step 2:** `node --test scripts/states.test.mjs` fails, because `motionOf` is not exported.
- [ ] **Step 3: Implement `motionOf`** as a small override map on top of `stateOf(id, kind)?.motion || 0`. Wire it in `main.js:91`.
- [ ] **Step 4: Add the shader branches** for codes 6, 7 and 8 in the point vertex shader, next to codes 2 and 4. Every motion must read clearly on a part at ring size (`SIZE` 0.5) seen from above. All motions are angle or radius based, so ring scaling does not shrink them.
  - **6, growing solid:**
    - Dots stay locked in place, with a faint crystalline twinkle (brightness, not position).
    - A thin bright band at the outer edge slowly creeps outward and fades, then repeats: liquid freezing on.
  - **7, plates:**
    - Group dots into 6–8 patches by quantising their direction (for example the nearest of a fixed set of plate-centre directions).
    - Each patch turns slowly about its own centre direction, at its own rate, so neighbours drift and grind.
    - Dots within about 0.04 rad of a patch edge dim, so the cracks show.
  - **8, skin:**
    - A thin shell whose dots push out radially by a smooth direction-based noise: high, slowly rising continents and low, flat ocean floor.
    - A very slow drift of that pattern.
  - **Under reduced motion** (`uMotion` < 0.5), `m` is already 1 (still), and that stays.
- [ ] **Step 5:** `npm test` passes. In the browser at 1440 and 402, Explore with Pull apart shows each part's motion, and no two Normal parts look the same. Screenshot it.
- [ ] **Step 6: Commit** with `Give the inner core, plates and crust motions of their own`.

### Task 2: The task look: grey, from above, cut open

**Files:**
- Modify: `src/scene.js` (a new `uTask` uniform in the point and face shaders, plus `setTaskLook(on)`)
- Modify: `src/main.js` (`startTasks` about line 233, `endTasks` about line 260)

**Interfaces:**
- Produces: `scene.setTaskLook(on: boolean)`.
  - **When on:**
    - Point and face colours mix about 85% towards a neutral grey, keeping each dot's brightness, so no hue is left to match by.
    - Dots above the equatorial cut hide, using the same test as `cut` at `scene.js:91` but switched by `uTask`.
    - The model's turn (`rot`) goes to looking straight down on the cut, so every part in the ring shows its face: the inner core a full disc, each shell a ring of its true thickness relative to its own size.
  - **When off:** all of that is undone, and the turn goes back to the model's normal view.
  - With reduced motion, the turn snaps.
- **Consumes:** `facing()` in `apart.js` already undoes the turn, so the ring stays screen-aligned. Check this, and if it does not, fix it there.

- [ ] **Step 1:** Implement `setTaskLook`. Call `scene.setTaskLook(true)` in `startTasks` after `resetView()`, and `scene.setTaskLook(false)` in `endTasks`.
- [ ] **Step 2: Browser check (`?debug`), Beginner and Normal, 1440 and 402:**
  - The match ring shows grey parts, discs and rings, with their motions.
  - Leave the lesson mid-match: Explore is in colour, the Earth is whole and at its usual angle.
  - Do the same mid-build.
  - Screenshot it.
- [ ] **Step 3:** `npm test` passes.
- [ ] **Step 4: Commit** with `Show lesson parts grey and cut open from above`.

### Task 3: Clear feedback when you pick and match

**Files:**
- Create: `src/ui/activities/fx.js`
- Modify: `src/scene.js` (a `uTint` vec4 uniform, `part index, r, g, b`, mixed into that part's dot and face colour by a strength; plus `setTint(i, rgb, amount)` and `clearTint()`)
- Modify: `src/ui/activities/match.js`, `src/ui/activities/build.js`, `src/ui/activities/apart.js` (`pins`: an `armed(on)` method)
- Modify: `src/styles.css` (`.match-card[aria-pressed="true"]`, `.learn-pins.armed span`)
- Modify: `src/main.js` (`endTasks` calls `scene.clearTint()`)
- Test: `scripts/fx.test.mjs`

**Interfaces:**
- Produces, in `fx.js`:
  - `shake(scene, i, base: {x,y,z,s}, reduced) -> Promise<void>`
    - About 500 ms. Part `i` swings side to side in screen x by up to 0.08 model units, decaying, then rests at `base`. Each frame uses `put(..., true)`.
    - Tint is red `(1, 0.3, 0.25)` with strength fading from 0.8 to 0.
    - Reduced: no movement, the red tint holds 400 ms and then clears.
  - `pulse(scene, i, base, reduced) -> Promise<void>`
    - About 450 ms. Scale goes to `base.s * 1.18` and back. Tint is white, strength 0.7 fading.
    - Reduced: tint only.
  - `stopFx(scene)`: ends any running effect at once, puts its part at its base and clears the tint. Each effect checks a module-level token, so a newer effect or `stopFx` cancels the older one.
  - Pure helper `shakeOffset(t: seconds) -> number`: 0 at t=0 and at t ≥ 0.5, `|value| <= 0.08` throughout.
- Consumes: `put` from `apart.js`, and the ring map that `spread()` returns (each part's base).

- [ ] **Step 1: Write the failing test** `scripts/fx.test.mjs`
  - `shakeOffset(0) === 0`
  - `shakeOffset(0.5) === 0`
  - `shakeOffset(0.7) === 0`
  - The max of `|shakeOffset(t)|` over t in steps of 0.01 up to 0.5 is `<= 0.08` and `> 0.04`.
- [ ] **Step 2:** It fails because the module is missing.
- [ ] **Step 3: Implement `fx.js` and the scene tint.**
- [ ] **Step 4: Match.**
  - On a right match, `pulse` the part.
  - On a wrong pick, `shake` the part that was picked, for both `hint` and `reveal`.
  - While a card is picked, `pins.armed(true)`. Clear it when no card is picked.
  - The match's `finally` calls `stopFx`.
- [ ] **Step 5: Build.**
  - On a right placement, `pulse` the placed part.
  - On a wrong placement, `shake` it before "Let it settle" shows.
  - Its `finally` calls `stopFx`.
- [ ] **Step 6: CSS.** A picked card:
  - lifts with `transform: translateY(-3px)`,
  - gets a 2 px solid `var(--blue)` edge and a soft shadow,
  - shows a small "Picked" tag through `::after`.
  - Armed pins brighten, with a 1 px `var(--blue)` outline and full opacity.
  - Under reduced motion there is no lift.
  - At 402 px the tag must not push the card row taller than one line of tag.
- [ ] **Step 7:** `npm test` passes.
- [ ] **Step 8: Browser check, 1440 and 402:**
  - Pick a card, and it shows as picked.
  - A wrong part shakes red. A right part pulses.
  - Leave the lesson mid-shake: no part is left offset or tinted.
  - Emulate reduced motion: flashes only.
  - Screenshots.
- [ ] **Step 9: Commit** with `Shake a wrong match, pulse a right one, and show the picked card`.

### Task 4: Earthquake waves as a lesson task

**Files:**
- Create: `src/ui/activities/quake.js`
- Modify: `src/ui/lessonView.js` (add `quake` to `MODULES`)
- Modify: `src/content/earth/lessons.js` (add `{ id: 'b-quake', type: 'quake', items: ['explain'] }` after `b-build`, and `n-quake` after `n-build`)
- Modify: `src/content/check.js` and `scripts/content-script.mjs` if they validate task types or list tasks (run `npm test` to find out)
- Modify: `scripts/lesson.test.mjs:45-46` (the expected type lists gain `'quake'` after `'build'`)
- Modify: `src/main.js`:
  - the ctx in `startTasks` gains `quakeView(on: boolean)`, which calls `missionSelect(VIEWS.findIndex(v => v.id === 'quake'))` or `missionSelect(0)`;
  - `#mission-play` and `.order-hint` show only when `!taskLevel()`;
  - at the end of the intro (line 1536), start the lesson at task levels and keep `startMission()` at other levels.
- Test: `scripts/quakeTask.test.mjs`

**Interfaces:**
- Consumes:
  - `MISSION` from `src/content/earth/mission.js` (predict, find, evidence and explain text);
  - `ctx.onPick` and `ctx.offPick`, `ctx.scene`, `ctx.reduced`, `ctx.signal`, `ctx.quakeView`;
  - `onAbort` and `stage` from `apart.js`;
  - `Attempts` from `attempts.js`;
  - `choice.js` patterns for the buttons, `.tour-check` and `.learn-feedback`.
- Produces: `run(host, task, ctx) -> Promise<{right, missed}>`. It always runs predict, find, evidence, explain, even when given `items: ['explain']`.
  - **Predict:** the guess is recorded but never counts.
  - **Find:**
    - The module opens the Earth itself, with `scene.explodeTarget = 1` (snap when reduced), because Pull apart is blocked in tasks.
    - It asks the learner to pick the core–mantle boundary, using the mouse wording through `byTouch` from `src/touch.js`, or the hands wording when `ctx.hands` is true (pass `hands` in the ctx from `main.js`).
    - A wrong pick says "That is the X. Try again."
    - A "Show me" button reveals it.
  - **Evidence:** `ctx.quakeView(true)`, the evidence text, and a button labelled "I have seen it".
  - **Explain:** `MISSION.steps.explain` as a two-try choice, using `Attempts` like `choice.js`. A miss returns `missed: ['explain']`.
  - **Finally:** `ctx.quakeView(false)`, explode back to 0, and `offPick`.
  - The `.where` citation is left out at Beginner and Normal.

- [ ] **Step 1: Write the failing test** `scripts/quakeTask.test.mjs`. Use the DOM stub pattern from `scripts/crustTask.test.mjs`.
  - Driving predict, then find via "Show me", then evidence, then the right explain answer resolves `{ right: true, missed: [] }`.
  - A wrong explain answer then the right one resolves `{ right: false, missed: ['explain'] }`.
  - Given `items: ['explain']`, the run still starts at predict.
  - An abort resolves `{ right: false, missed: [] }`.
- [ ] **Step 2:** It fails because the module is missing.
- [ ] **Step 3:** Implement `quake.js`. Update content, `MODULES`, the tests and `main.js` as listed above.
- [ ] **Step 4:** `npm test` passes.
- [ ] **Step 5: Browser check, Beginner and Normal, 1440 and 402, by mouse:**
  - The panel shows steps 1 and 2 only.
  - The lesson reaches Earthquake waves after build, the Earth opens by itself, finding the boundary works, the wave view shows, and the explain step completes.
  - Intermediate still shows step 3.
  - Screenshots.
- [ ] **Step 6: Commit** with `Move Earthquake waves into the Beginner and Normal lessons`.
