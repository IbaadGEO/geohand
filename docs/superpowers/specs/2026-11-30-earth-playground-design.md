# Earth playground: design

## Why

GeoHand teaches what the Earth's interior is like now. The playground lets people change it and see what would or could happen. The aim is to show how much the Earth we have depends on its make-up and state: its magnetic field, its volcanoes, its plates and how livable it is. It should feel like a sandbox, free and fun enough to make people curious, while every outcome it shows stays tied to something real.

## Goals

- A separate **Earth playground** mode with its own entry point, apart from the levels' cited learning content.
- Free controls: sliders move anywhere in their range, and the 3D model reacts continuously to every change, not only at fixed steps.
- Grounded outcomes: when a slider crosses a threshold, a "what could happen" card appears. Each card is tied to a real example (another planet, an earlier Earth) or a well-established relationship, with its source.
- Purposeful animations whose motion explains the label: a shock line rising from an earthquake's focus, a liquid core that visibly flows, slabs that visibly sink and stall. These are built for the playground and then reused in the main model in place of the generic dot shimmer.
- Controls are data, not code: adding a part or a control later means adding entries to one content file.

## Non-goals

- Real physical simulation. Responses are rule-based (value, then visual and card), not computed models.
- Every part in round 1. Parts arrive over several rounds.
- Changing the levels' learning content, the tour, the lessons or the earthquake waves activity.

## Anti-goals (failure even if it works)

- An outcome that teaches made-up cause and effect. If a consequence has no source, it does not ship.
- The playground being mistaken for the real Earth. The "Hypothetical" badge is always visible while the playground is open.
- Sliders that change a number and nothing else. Every control must visibly change the model.

## Constraints

- Works by mouse, touch and hands, at iPhone width (~402px) and on desktop.
- Respects reduced motion: animations become still states or slow fades.
- Copy rules: short plain labels, no colons or semicolons in labels, never "mission", free-flowing sentences (no "Phrase: ..." openers).
- Citations follow the existing plain rule: hidden at Beginner and Normal (via the existing citation strip in richText.js) and shown at Intermediate and Advanced. The Hypothetical badge shows at every level.
- New sources go into `src/content/references.js`, and their values into `docs/values-to-check.md` for the owner to check, like every other source.
- No new dependencies. Three.js, the existing shaders and the `#fx` overlay canvas are enough.

## Approaches considered

1. **A playground mode inside the existing 3D scene (chosen).** Like the earthquake waves activity: one button opens it, and a playground panel takes the side panel's place. It keeps the 3D model at the centre, gives real freedom, and the animations carry back into the main model.
2. **A separate flat 2D playground screen.** Easier to make sharp animations, but it leaves the 3D Earth the app is built around, and nothing carries back to learning.
3. **Ready-made scenarios** ("Magnitude 9", "The core cools"). The quickest to make look good, but people watch instead of play, which goes against the sandbox aim.

The owner chose 1, with grounded outcomes (each tied to a source) and plenty of freedom to play.

## Decided

- **Name and entry:** "Earth playground", as a fourth item in the panel's numbered list, after Earthquake waves, with the subtext "Change the Earth and see what could happen".
- **While open:** the side panel is replaced by the playground panel. Tour, lesson, drill-in and the earthquake waves activity are closed first, the same way `startMission()` does it. A "Hypothetical" badge sits in the top-left of the playground panel. "Back to learning" restores everything.
- **Controls per part:** choose a part (from the current level's parts that have controls), and its sliders appear. Each slider shows:
  - its present real value as a marker, with source
  - the current value as a number with units
  - the thresholds as small ticks on the track
- **Cards:** crossing a threshold shows that band's card. A card holds a short title, two or three sentences, the real example behind it and the source. Only the current band's card shows. Moving back returns to the previous band's card, or none at the real value.
- **Reset:** a "Back to today's Earth" button returns every slider to its real value.

### Round 1 scope

1. **Playground shell:** entry, panel, badge, part picker, the slider and card components, the data file and its tests.
2. **Earthquake magnitude (any part, or a dedicated "Earthquake" entry):**
   - Slider from M4 to M9.5.
   - Placing the focus is a depth slider from 0 to 700 km.
   - Visual: the whole Earth closed. A glowing shock line rises from the focus to the surface, and the surface ring above it ripples. Ripple size, brightness and duration grow with magnitude, and the existing P/S wave paths can play alongside.
   - Grounding:
     - Each whole step in magnitude releases about 32 times more energy (USGS).
     - The largest recorded earthquake was M9.5, Chile 1960 (USGS).
     - Deep-focus earthquakes occur down to about 700 km (to source).
   - Surface-effect cards follow the Modified Mercalli intensity descriptions (USGS).
3. **Outer core temperature:**
   - Visual: hotter means faster, brighter flow. Cooler means the flow slows, and below the freezing threshold it stops and the dots set solid.
   - Cards:
     - Cooled enough to freeze, so no flow, no magnetic field, and the surface is less shielded. The real example is Mars, which lost its global field. Sources to find: Mars Global Surveyor crustal magnetism and MAVEN atmospheric loss.
     - Hotter, so the inner core shrinks or melts. Source to find.
4. **Mantle temperature (mantle, upper and lower mantle):**
   - Visual: convection speeds up or slows, and the colour warms or cools.
   - Cards:
     - Hotter, so more melting and more volcanism. The real example is the early Earth's hotter mantle and komatiite lavas. Source to find.
     - Much cooler, so plates slow and could stop, as in the "stagnant lid" seen on other rocky planets. This is debated and must say so, with a source.

Every value marked "to source" or "source to find" must be found and checked before that card ships. If no source can be found, the card is dropped, not softened.

### Animations (built in round 1, reused in round 3)

- **Shock line:** a bright line from focus to surface on the `#fx` overlay or as a Three.js line, then a ring ripple at the surface.
- **Liquid flow:** the outer core's dots move along swirling paths (the existing motion code 4, made readable: clear streamlines, not jitter).
- **Convection:** slabs and plumes as visible moving sheets and columns (motion code 3, made readable).
- Each animation has one speed parameter the sliders drive, and a reduced-motion form.

### Data shape

A new content file, `src/content/earth/playground.js`, keyed by control:

```js
export const CONTROLS = {
  'outer-core-temp': {
    parts: ['outer-core'],
    label: 'Temperature', unit: 'K', min, max, step,
    real: { value, where, refs },        // today's Earth, with source
    drives: 'flow',                       // which animation parameter it moves
    bands: [                              // ordered by `below`; the band containing the value shows its card
      { below, title, text, example, where, refs },
      ...
    ],
  },
  ...
};
```

A pure function `bandFor(control, value)` returns the band (or null at the real value's band). Tests check that:
- every ref is in REFS
- the real value is inside the range
- bands are ordered and inside the range
- every band has text and a source
- `bandFor` returns the right band at each edge

## Left to the builder

- Exact slider ranges and steps, within what the sources support.
- How the earthquake entry sits in the part picker, whether as its own entry or under every part.
- Animation details (colours, line widths, ripple timing), keeping them readable at phone size.
- Whether the shock line lives on `#fx` (2D) or in the Three.js scene. Pick whichever stays aligned with the rotating model.

## Later rounds

- Round 2: inner core temperature, crust thickness, Earth's rotation speed, and other parts.
- Round 3: purposeful animations replace the generic shimmer in the main model.
- Round 4: more controls, driven by what learners try.
