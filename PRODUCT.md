# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Curious learners from school (GCSE, A-level) up to first-year geoscience students, plus anyone browsing. They come to understand what is inside the Earth and how we know it. The four levels (Beginner, Normal, Intermediate, Advanced) serve this spread.

## Product Purpose
GeoHand is an interactive 3D model of the Earth's interior. Learners rotate it, pull layers apart, pick a layer or boundary and read what it is made of, how it behaves and the evidence behind it. Guided parts (tour, lessons, earthquake waves, the Earth playground) turn the model into a learning path. Success is a learner who can explain the layers and the seismic evidence for them.

## Positioning
You explore the Earth with your own hands through a webcam, and every claim at the higher levels points to the paper, page or table it comes from. The model shows what we know and how we know it, not just a static diagram.

## Operating Context
Used in a browser on a computer (with or without a webcam) or on a phone. Sessions are self-paced. Hand tracking runs on the device; the camera feed is never uploaded. A written-answer feature calls a server API.

## Capabilities and Constraints
- Three.js scene, MediaPipe hand tracking, Vite, vanilla JS. No framework.
- Four levels change the parts, views and copy shown.
- Modes: Explore, Lesson, tour, Earthquake waves, Earth playground (unlocks after exploring), level finder quiz, ask a question.
- Must work at iPhone width (~402px) and on desktop.
- Hand tracking stays the headline way in; the mouse is the alternative.
- Everything must still work with animations off (reduced motion).
- Content and its tests (`npm test`) are the source of truth; a redesign never changes facts.

## Brand Commitments
- Name: GeoHand. Credit "Made by Ibaad Sidik. Hand tracking built on HoloHand" (no other name on the start screen).
- Copy: short plain labels, no colons or semicolons in labels, never the word "mission", no citations at Beginner and Normal, free-flowing sentences.
- A legacy copy of the previous look is kept on the `legacy-v1` branch and tag.

## Evidence on Hand
26 peer-reviewed sources in `src/content/references.js`, demo media in `docs/media/`. No testimonials, user counts or institutional endorsements exist; never invent them.

## Product Principles
- Show the evidence, not just the answer.
- Depth grows with the level; Beginner never sees the Advanced load.
- The model is the centre; panels serve it.
- Private by default: the camera never leaves the device.

## Accessibility & Inclusion
Keyboard and screen-reader labels on every control, reduced-motion support, readable at phone width.
