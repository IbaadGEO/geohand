# Earth playground, round 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A separate Earth playground mode where people move sliders (earthquake magnitude and depth, outer core temperature, mantle temperature), the 3D model reacts continuously, and sourced "what could happen" cards appear at thresholds.

**Architecture:**
- All controls, real values, thresholds and sources live in one content file, read by a pure `bandFor` function.
- A DOM-only panel (`src/ui/playground.js`) renders the controls and cards. `main.js` opens and closes the mode the same way it does the earthquake waves activity.
- The model reacts through new scene uniforms: separate flow and convection clocks plus a heat tint. A new Three.js shock group draws the earthquake.

**Tech Stack:** Vanilla JS (ES modules), Three.js, Vite, `node --test`.

**Spec:** `docs/superpowers/specs/2026-11-30-earth-playground-design.md`

## Global Constraints

- Works by mouse, touch and hands, at iPhone width (~402px) and on desktop.
- Respects reduced motion: when `uMotion` is 0, animations become still states or slow fades.
- Copy rules:
  - short plain labels, with no colons or semicolons in labels
  - never "mission"
  - free-flowing sentences, with no "Phrase: ..." openers
- Citations are hidden at Beginner and Normal (the existing `renderRich` citation strip) and shown at Intermediate and Advanced. The "Hypothetical" badge shows at every level.
- If an outcome has no source, it does not ship. New sources go into `src/content/references.js`, and every value taken from them goes into `docs/values-to-check.md`.
- No new dependencies.
- No commits or pushes unless the owner says so. No AI attribution in commit messages.

## Review Focus

1. **Opening the playground while the tour, lesson, drill-in, level card or earthquake waves activity is open.** Each closes first and nothing overlaps. Test in Task 5.
2. **Switching level while the playground is open.** The part picker rebuilds for the new level's parts, and a part with no controls at that level falls back to Earthquake. Test in Task 5.
3. **A slider dragged to its exact threshold value.** Exactly one card shows, and it never flickers between two. Test in Task 1 (`bandFor` at edges).
4. **Leaving the playground.** Flow and convection go back to today's rates, the heat tint clears, and the shock is hidden. Test in Task 5.
5. **Reduced motion on.** No shock ripple animation. The line and ring show as a still image, and the frozen core shows still. Test in Task 4.

---

### Task 1: Controls data and `bandFor`

**Files:**
- Create: `src/content/earth/playground.js`
- Test: `scripts/playground.test.mjs`

**Interfaces:**
- Produces:
  - `CONTROLS: { [id]: Control }`
  - `bandFor(control, value) -> Band | null`
  - `controlsFor(partId) -> string[]` (control ids, in file order)
  - `EARTHQUAKE = 'earthquake'` (a pseudo part id, always offered first)
- The `Control` shape is the one in the spec's "Data shape" section, plus `kind: 'absolute' | 'change'`:
  - `'change'` sliders are a change from today in K, with today at 0.
  - `real.text` is a sentence giving today's actual values.
- `Band = { below, title, text, example, where, refs }`. The last band uses `below: Infinity`. The band whose range contains `real.value` has `title: null`, meaning no card at today's value.

Round 1 control ids:
- `quake-magnitude`: parts `[EARTHQUAKE]`, M4 to 9.5, step 0.1, real 0 (no real marker, `real: null`)
- `quake-depth`: parts `[EARTHQUAKE]`, 0 to 700 km
- `outer-core-temp`: parts `['outer-core']`, kind `'change'`
- `mantle-temp`: parts `['mantle', 'upper-mantle', 'transition-zone', 'lower-mantle']`, kind `'change'`

Each control also has `drives`, one of `'shock-magnitude'`, `'shock-depth'`, `'flow'` or `'convect'`.

Band thresholds and card text come from Task 2's sources. In this task, use the placeholder bands the test needs, each marked with a `// TODO(Task 2)` comment. Task 2 replaces every one of them.

- [ ] **Step 1: Write the failing tests**

```js
import { CONTROLS, bandFor, controlsFor, EARTHQUAKE } from '../src/content/earth/playground.js';
import { REFS } from '../src/content/references.js';
test('every control is well formed', () => {
  for (const [id, c] of Object.entries(CONTROLS)) {
    assert.ok(c.min < c.max && c.step > 0, id);
    if (c.real) assert.ok(c.real.value >= c.min && c.real.value <= c.max, `${id} real value out of range`);
    const ends = c.bands.map((b) => b.below);
    assert.deepEqual(ends, [...ends].sort((a, b) => a - b), `${id} bands out of order`);
    assert.equal(ends.at(-1), Infinity, `${id} last band must be open`);
    for (const b of c.bands) if (b.title) {
      assert.ok(b.text && b.where && b.refs?.length, `${id}/${b.title} needs text and a source`);
      for (const r of b.refs) assert.ok(REFS[r], `${r} is not in REFS`);
      assert.doesNotMatch(b.title, /[:;]/, `${b.title} has a colon or semicolon`);
    }
  }
});
test('bandFor picks exactly one band, edges belong to the band above', () => {
  const c = { bands: [{ below: 0, title: 'cold' }, { below: 10, title: null }, { below: Infinity, title: 'hot' }] };
  assert.equal(bandFor(c, -1).title, 'cold');
  assert.equal(bandFor(c, 0).title, null);
  assert.equal(bandFor(c, 9.99).title, null);
  assert.equal(bandFor(c, 10).title, 'hot');
});
test('controls are offered by part, earthquake first', () => {
  assert.deepEqual(controlsFor(EARTHQUAKE), ['quake-magnitude', 'quake-depth']);
  assert.deepEqual(controlsFor('outer-core'), ['outer-core-temp']);
  assert.deepEqual(controlsFor('crust'), []);
});
```

- [ ] **Step 2: Run `node --test scripts/playground.test.mjs`.** Expected: FAIL, because the module is not found.
- [ ] **Step 3: Implement the file with the exports above.** `bandFor` returns the first band with `value < below`.
- [ ] **Step 4: Run `node --test scripts/playground.test.mjs`.** Expected: PASS.

### Task 2: Find, check and write the sourced outcomes

**Files:**
- Modify: `src/content/references.js` (new REFS entries, `checked` left unset)
- Modify: `src/content/earth/playground.js` (replace every `TODO(Task 2)`)
- Modify: `docs/values-to-check.md` (new section "## Earth playground")

**Interfaces:**
- Consumes: the `Control` and `Band` shapes from Task 1.
- Produces: final `bands`, `real` and range values. Task 3's panel reads them as data.

The sources to find, read and cite. Use the primary page or paper, and record the page or section in `where`:

| Claim | Candidate source |
|---|---|
| About 32 times more energy per whole magnitude step | USGS, "Earthquake Magnitude, Energy Release, and Shaking Intensity" |
| Largest recorded earthquake, M9.5, Chile 1960 | USGS event page or USGS "Largest earthquakes" |
| Surface effects by intensity | USGS Modified Mercalli Intensity scale page |
| Deepest earthquakes about 700 km | USGS, or Frohlich (1989), Annual Review of Earth and Planetary Sciences |
| Mars has no global magnetic field today, only magnetised crust | Acuña et al. (1999), Science 284, 790–793 |
| Mars lost much of its atmosphere to space | Jakosky et al. (2018), Icarus 315, 146–157 |
| Today's outer core temperatures | Already cited in `src/content/earth/temperature.js`: Anzellini 2013 and Hirose 2013. Reuse these. |
| Early Earth mantle was hotter, with komatiite lavas | Herzberg, Condie & Korenaga (2010), EPSL 292, 79–88 |
| Stagnant lid without plate tectonics, and that it is debated | Find a review that names the debate. If none is found, drop that band. |

- [ ] **Step 1: Read each source.** For each one:
  1. Fetch it with the Firecrawl tools.
  2. Note the exact figures and the page or section in your scratchpad.
  3. Add the REFS entry, with its DOI or URL.
- [ ] **Step 2: Write the bands.** Each card:
  - is two or three free-flowing sentences
  - has its `example` tied to the real case (Mars, the early Earth, a real earthquake)
  - has `where` with the locator
  - uses only figures the source states

  Keep a band whose figure the sources don't support out of the file entirely.
- [ ] **Step 3: Add the values to `docs/values-to-check.md`.** Under "## Earth playground", list each value with its source and locator, as unchecked `- [ ]` items, in the same style as the "Findings for written answers" section.
- [ ] **Step 4: Run `npm test`.** Expected: PASS. The Task 1 tests now check the real bands, and the content-check still passes.

### Task 3: Playground panel

**Files:**
- Create: `src/ui/playground.js`
- Modify: `index.html` (add the `#playground` section after `#mission`, and the fourth panel step after `#mission-play`)
- Modify: `src/styles.css`
- Test: `scripts/playground.test.mjs` (add a test for the pure helper below)

**Interfaces:**
- Consumes: `CONTROLS`, `bandFor`, `controlsFor` and `EARTHQUAKE` from Task 1.
- Produces:
  - `mountPlayground(host, { parts, onChange, onReset, onClose }) -> { setParts(parts), reset() }`
    - `parts` is `[{ id, title }]`: the current level's parts that have controls, with `{ id: EARTHQUAKE, title: 'Earthquake' }` first.
    - `onChange(values)` gets `{ [controlId]: number }` for every control, on every slider input.
  - `formatValue(control, value) -> string`. For `'change'` sliders: `"+300 K"`, `"−300 K"` (with a real minus sign) and `"Today"` at 0. For others: `"M 9.0"` and `"700 km"`.

Panel contents, top to bottom:
- a "Hypothetical" badge
- the title "Earth playground"
- a part picker (`<select>`, the same style as the layer picker)
- one block per control of the chosen part. Each block has:
  - a label and the current value
  - an `<input type=range>` with `aria-valuetext` set to `formatValue`
  - tick marks at band edges
  - a "Today" marker at `real.value`, if any
  - `real.text` underneath, rendered with `renderRich` so citations follow the plain rule
- the card of the band the value is in (title, text, example and `where`), or nothing
- "Back to today's Earth" and "Back to learning" buttons

The fourth panel step:
- id `playground-play`, built like `#tour-play`, with step number 4
- label "Earth playground", subtext "Change the Earth and see what could happen"
- update the order hint to "New here? Do 1, 2 and 3 in order, then play."

- [ ] **Step 1: Write the failing test** for `formatValue`: `formatValue(CONTROLS['mantle-temp'], 0) === 'Today'`, `=== '+300 K'` at 300, `=== '−300 K'` at −300, and `formatValue(CONTROLS['quake-magnitude'], 9) === 'M 9.0'`.
- [ ] **Step 2: Run `node --test scripts/playground.test.mjs`.** Expected: FAIL.
- [ ] **Step 3: Implement `src/ui/playground.js`, the HTML and the CSS.**
  - The panel sits where `#panel` sits on desktop. On phones it's a bottom sheet, like `#mission` in the phone media query.
  - The slider thumb's min-height is 40px on phones.
- [ ] **Step 4: Run `npm run script && npm test`.** Expected: PASS.

### Task 4: Model responses (flow, convection, heat and the shock)

**Files:**
- Modify: `src/scene.js`
- Create: `src/ui/shockView.js`
- Test: `scripts/playground.test.mjs` (pure helpers)

**Interfaces:**
- Produces, on the scene:
  - `scene.play = { flowRate: 1, convectRate: 1, heatPart: -1, heat: 0 }`, a plain object the frame loop reads.
  - New uniforms: `uFlowT`, `uConvectT` (clocks advanced by `dt * rate` each frame, so a rate change never jumps the pattern), `uHeatPart` and `uHeat`, which tints that part's dots and faces, warmer from 0 to 1 and cooler from 0 to −1.
  - The liquid swirl uses `uFlowT` in place of `uTime`. Convection's `ft` uses `uConvectT * 0.05` in place of `uTime * uMotion * 0.05`.
  - With `flowRate` at 0, the outer core's dots skip the shimmer as well, so they read as set solid.
- Produces, in `shockView.js`:
  - `buildShock(uniforms) -> { group, show(on), fire(magnitude, depthKm), tick(dt, still) }`
  - `shockLook(magnitude) -> { width, glow, rippleKm, seconds }`, monotonic in magnitude
- `rateFor(control, value) -> number` in `src/content/earth/playground.js`:
  - `'flow'`: 0 below the freezing band, otherwise `1 + value / 1000`, clamped to 0–3.
  - `'convect'`: `1 + value / 300`, clamped to 0.1–3.

The shock geometry:
- The focus is on the Earth's axis at radius `R * (1 - depthKm / 6371)`, on the side facing the camera. Use the same "earthquake at the top" convention as `quakeView.js`.
- A bright line grows from the focus to the surface.
- A ring then ripples outward along the surface.
- With `still` true (reduced motion), draw the full line and one ring at once, with no animation.

- [ ] **Step 1: Write the failing tests:**
  - `shockLook(9).rippleKm > shockLook(6).rippleKm > shockLook(4).rippleKm`, and the same for `glow`
  - `rateFor(CONTROLS['outer-core-temp'], 0) === 1`
  - `rateFor` is 0 at the freezing band's lower values
  - `rateFor(CONTROLS['mantle-temp'], 0) === 1`
- [ ] **Step 2: Run `node --test scripts/playground.test.mjs`.** Expected: FAIL.
- [ ] **Step 3: Implement the uniforms, `buildShock` and `rateFor`.** Default `scene.play` values must leave the main model exactly as it looks today.
- [ ] **Step 4: Run `npm test`.** Expected: PASS. Every existing test still passes.

### Task 5: Wire the mode into `main.js`

**Files:**
- Modify: `src/main.js`
- Modify: `README.md` (add the Earth playground to "Guided lessons and activities")

**Interfaces:**
- Consumes: `mountPlayground` (Task 3), `scene.play`, `buildShock` (Task 4), and `rateFor`, `CONTROLS` and `controlsFor` (Task 1).
- Produces: `startPlayground()` and `endPlayground()`, plus `playground` state, which is null when closed.

`startPlayground()`:
1. Run `hideLevelNews()`, `stopTour()`, `endMission()` and `closeLearn()`, and end the intro if it's open.
2. Set the mode to explore, run `restoreParts()`, select the Layers view and assemble the Earth (`explodeTarget = 0`).
3. Add `body.playing`. This hides `#panel`, `#part-card` and `#viewbar` with `display: none`, like `body.touring`.
4. Show `#playground`.

`onChange(values)`:
- maps each control through `drives`
- `'flow'` sets `scene.play.flowRate = rateFor(...)` and `heatPart`/`heat` on the outer core
- `'convect'` does the same for the mantle parts and the convection rate
- shock controls call `shock.fire(magnitude, depth)` on each change, debounced to 300 ms

`endPlayground()` resets `scene.play` to its defaults, hides the shock, removes `body.playing` and hides `#playground`.

Also:
- Starting the tour, the lesson, a drill-in or the earthquake waves activity calls `endPlayground()` first.
- `setLevel` calls `playground.setParts(...)` while it's open.

- [ ] **Step 1: Implement it as above.**
- [ ] **Step 2: Run `npm run script && npm test`.** Expected: PASS.
- [ ] **Step 3: Check it in the browser at 402×874 and on desktop.** Start `preview_start geohand`. For each Review Focus item:
  1. Open the playground with the tour running, and again with the level card showing. The others close and nothing overlaps.
  2. Switch level with the playground open. The picker rebuilds.
  3. Drag a slider onto a tick. One card shows.
  4. "Back to learning" restores today's flow, convection and colours, and the shock is gone.
  5. With reduced motion emulated (`matchMedia` override, or set `scene.uniforms.uMotion.value = 0`), the shock draws still.

  Read the console for errors, and take one screenshot at each size.
- [ ] **Step 4: Report to the owner** with the screenshots and ask whether to commit. Don't commit until they say so.
