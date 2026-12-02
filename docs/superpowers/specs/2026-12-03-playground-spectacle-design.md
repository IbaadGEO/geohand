# Playground you can see happen

## Why
The playground explains a consequence and shifts the colour. The learner should instead see it happen. This is the creative, fun part of GeoHand. Spectacle is welcome here, loosely following the lines of reality. Everywhere else the app stays strictly evidence-led.

## Decided
- **Pure spectacle is allowed.** Exaggerated scale, speed and drama are fine. Scenes follow the direction reality would take, without claiming accuracy.
- **Labelled as the creative part.** Next to the existing HYPOTHETICAL tag, a short plain line says this is the imagination part and that the effects are not to scale. The written consequence text keeps its evidence.
- **After part identity.** Build this after the part-identity work (`2026-12-03-part-identity-design.md`).

## Scenes (one per existing control in `src/content/earth/playground.js`)
| Control | Scene |
|---|---|
| Outer core frozen | Swirl slows and stops. Crystals spread out from the inner core. Magnetic field lines shrink and vanish. Solar wind streams in and strips the atmosphere glow (Mars). |
| Inner core grows / melts back | A freezing front creeps out, or the edge breaks up and is swept into the swirl. |
| Hotter mantle | More, faster plumes. Plates speed up. Glowing eruptions break the surface. |
| Earthquake magnitude and depth | Wavefronts ripple through the whole Earth. S waves die at the core and a shadow zone opens. A big quake shakes the model and ruptures the surface. A deep quake breaks inside a sinking slab. |
| Length of a day | Fast spin bulges the equator, slow spin rounds it out. |
| Crust thickness | Mountains rise and a root sinks into the mantle beneath them. |

Each scene builds up as the slider moves, so in-between values show in-between states.

## Anti-goals
- Spectacle leaking into Explore, the tour or the lesson.
- Unreadable chaos at 402 px, or frame rates that freeze phones.
- Motion under reduced motion. That setting shows the end state as still frames with a short fade.

## Approaches (to pick before planning)
- **A. Extend the point shader and scene uniforms** (field lines and solar wind as extra point or line layers). Fits the current renderer.
- **B. A dedicated playground effects layer** (its own Three.js objects, particles and post effects), switched on only in the playground. More freedom for spectacle and isolated from the evidence modes.
- Leaning B, because the spectacle stays fenced off from the rest of the app.
