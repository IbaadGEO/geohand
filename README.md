<div align="center">

# GeoHand

**Explore the inside of the Earth in 3D with your hands, a mouse or touch, and learn how we know what is down there.**

Developed by **[Ibaad Sidik](https://github.com/IbaadGEO)**. Hand tracking is based on **[HoloHand](https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D)** by Tuba Khan.

[![Live demo](https://img.shields.io/badge/live_demo-geohand--theta.vercel.app-1971c2?style=flat-square)](https://geohand-theta.vercel.app) [![Privacy: camera stays on your device](https://img.shields.io/badge/privacy-camera_stays_on_device-2f9e44?style=flat-square)](#camera-privacy-and-security) ![Tests: 299 passing](https://img.shields.io/badge/tests-299_passing-2f9e44?style=flat-square) [![Sources: 34, Harvard](https://img.shields.io/badge/sources-34,_Harvard-2f9e44?style=flat-square)](#references) ![Three.js 0.170](https://img.shields.io/badge/Three.js-0.170-049ef4?style=flat-square) ![MediaPipe 0.10.14](https://img.shields.io/badge/MediaPipe-0.10.14-0097a7?style=flat-square) ![Vite 8](https://img.shields.io/badge/Vite-8-646cff?style=flat-square) [![Licence: all rights reserved](https://img.shields.io/badge/licence-all_rights_reserved-868e96?style=flat-square)](LICENSE)

<a href="https://geohand-theta.vercel.app"><img src="docs/media/hero.webp" width="820" alt="The Earth opened into separate layers, with the core–mantle boundary selected and the Earthquake view showing P- and S-wave paths"></a>

<sub><a href="https://geohand-theta.vercel.app">Open GeoHand</a> in Chrome, Edge or Firefox on a computer, or on a phone. Nothing to install.</sub>

</div>

## Contents

- [What GeoHand is](#what-geohand-is)
- [Start in a minute](#start-in-a-minute)
- [Learning with your hands](#learning-with-your-hands)
- [Controls](#controls)
- [Levels](#levels)
- [What you can do](#what-you-can-do)
- [Scientific basis and limitations](#scientific-basis-and-limitations)
- [How it works](#how-it-works)
- [Testing](#testing)
- [Camera privacy and security](#camera-privacy-and-security)
- [Run it locally](#run-it-locally)
- [Credits](#credits) · [Licence](#licence) · [References](#references) · [Live updates](#live-updates)

## What GeoHand is

Nobody has seen the inside of the Earth. Almost everything we know about it comes from earthquake waves and other indirect measurements, and a flat textbook diagram hides how that evidence fits together.

GeoHand is a 3D Earth you can turn, pull apart and look inside. Pick any layer or boundary to see how deep it is, what it is made of, how it behaves and what evidence tells us so. At the higher levels every claim links to the paper, page or table it comes from.

It started as an Earth's Interior model in my [HoloHand fork](https://github.com/IbaadGEO/HoloHand-Gesture-Agent-3D), built on Tuba Khan's gesture-control project, and grew into a standalone learning app with four levels, guided lessons, an earthquake waves activity and a list of sources. It is an independent learning project, not a commissioned study. Feedback from learners shapes what comes next.

## Start in a minute

1. Open **[geohand-theta.vercel.app](https://geohand-theta.vercel.app)**.
2. Pick a level, or take the three-question quiz if you are not sure.
3. Choose how to control it.
   - **Use your hands** turns on the camera. GeoHand then teaches you every hand move, one at a time (see below).
   - **Use the mouse** (or **Use touch** on a phone) skips the camera completely.
   - **Watch the tour** plays a short guided tour on its own.
4. A short walkthrough points at each control and says what it does. Then try it yourself.

The camera is optional. Every lesson and activity works with a mouse, keyboard or touch.

## Learning with your hands

<!-- A new hand-tracking clip, filmed with a webcam, goes here as docs/media/hands.webp -->

### The hand practice

The first time you choose **Use your hands**, GeoHand walks you through every hand move before you start learning. Each move gets its own card, and the card only moves on once GeoHand has seen you do it correctly.

| Step | Move | GeoHand checks that |
|---:|---|---|
| 1 | Show your hand | a hand stays in view |
| 2 | Open hand, move it | you turned the Earth with an open hand |
| 3 | Peace sign, hold still | the ring filled and the next layer was picked |
| 4 | Two open hands, pull apart | both hands were seen and the Earth opened |
| 5 | Point at a layer and hold | a part was picked by pointing |
| 6 | Two fists, apart or together | the zoom changed |
| 7 | Point at **Put Earth back together** | the model was reset |

While you practise, a line under each card says what the camera sees right now, such as "GeoHand sees a peace sign". It turns green when your hand is in the shape the move needs, so you know straight away whether it is being read correctly. When a move works the card turns green and says what that move is for. After the last move you choose **Start learning** or **Explore freely**.

### Skipping it next time

Once you have finished or skipped the practice, the start screen shows a **Skip the hand practice** box under the camera button. It is ticked for you, so reloading the page takes you straight in. Untick it to practise again, and GeoHand remembers your choice. You can also replay it any time from **Stuck?**, then **Replay the intro**.

### Tips for good tracking

- Keep your hand well inside the camera view. A hand near the bottom edge (for example, still on the mouse) is easy to lose, and GeoHand will ask you to lift it.
- Hold shapes still. Commands only fire once the ring fills, so ordinary movement does not set them off.
- The **Controls** section in the side panel lists every move, and the matching row lights up while you make it.

## Controls

| Action | Mouse and keyboard | Touch | Hands |
|---|---|---|---|
| Turn the Earth | Drag the background | Drag | Open hand and move |
| Open the Earth | **Pull it apart**, or space bar | **Pull it apart** | Pull two open hands apart, or point at the Earth and hold |
| Close it and reset | Press R, or double-click | The reset button, top right | Point at **Put Earth back together** |
| Pick a layer or press a button | Click | Tap | Point and hold until the ring fills |
| Zoom | Scroll | Not yet on touch | Move two fists apart or together |
| Next layer | Arrow keys | **Next** in a lesson task | Hold a peace sign still |

## Levels

<img src="docs/media/levels.webp" width="820" alt="The opened Earth at Normal with the outer core picked, then switched to Intermediate, where the mantle transition zone is picked, then to Advanced, where post-perovskite is picked. Each switch shows a short card of what changed.">

<sub>Normal, then Intermediate, then Advanced. Each level adds layers, boundaries and views, and a short card lists what changed.</sub>

Four levels, each adding detail instead of starting everyone at the most technical material. You can switch at any time, and a short card then lists what changed.

| Level | For | Parts | Questions | Lesson |
|---|---|---:|---:|---|
| **Beginner** | Someone new to the topic | 5 | 9 | Hands-on tasks: guess, match, build the Earth, earthquake waves, explain, remember |
| **Normal** | The main layers in plain language | 8 | 53 | The same tasks with more layers, plus finding where crust meets mantle |
| **Intermediate** | More structures, measurements and sources | 16 | 98 | Hands-on tasks: ocean crust, find boundaries in the density and S-wave data, build 8 layers, earthquake waves, explain, name the boundaries |
| **Advanced** | Detailed seismic models and open questions | 21 | 125 | Hands-on tasks: match observations to claims, find boundaries in the data, earthquake waves, explain, name 7 boundaries |

Beginner and Normal keep the screen simple: one view, no citations, and terms such as PREM, pyrolite and S waves explained in everyday words. Intermediate and Advanced show the sources behind each claim.

<table>
<tr>
<td width="330"><img src="docs/media/finder.webp" width="320" alt="On a phone, the three-question level finder: the liquid layer, the depth of the core and inner-core rotation, each answered with its explanation and source, ending with Suggested: Advanced"></td>
<td>

**Not sure which level?** Three short questions about the outer core, the depth of the core and inner-core rotation suggest a level: Beginner for no correct answers, then Normal, Intermediate and Advanced for one, two or three. Each answer comes with an explanation and a source. Answers are not stored or sent.

</td>
</tr>
</table>

## What you can do

### Take the Earth apart

<img src="docs/media/explore.webp" width="820" alt="At Normal, the Earth pulled apart and turned, then the asthenosphere, outer core and inner core picked in turn, each with its card and description">

Pull the Earth apart to see each layer and boundary. Pick one to read its depth, composition, behaviour and evidence, then study it with a short set of questions, or start the lesson from there.

### See it in different ways

<img src="docs/media/views.webp" width="760" alt="The same cut-away Earth recoloured view by view: composition, behaviour, density, S-wave speed, temperature, crust thickness, lithosphere depth and tomography">

At Intermediate and Advanced, the cut-away can be coloured by **composition**, **behaviour**, **density** and **S-wave speed**, which shows why chemical and physical boundaries are not always the same thing. Further views use published data:

- **Earthquake**: P- and S-wave paths calculated in the browser from PREM wave speeds, with the shadow zones they leave.
- **Crust thickness** from CRUST1.0.
- **Temperature** from Katsura (2022) and Anzellini et al. (2013).
- **Lithosphere depth** under the oceans, from seafloor age (Seton et al., 2020; Fischer et al., 2010).
- **Tomography** (Advanced) from SEMUCB-WM1 (French and Romanowicz, 2014), shown with the authors' permission.

<img src="docs/media/quake.webp" width="700" alt="The Earthquake view: P waves bend through the liquid outer core, S waves stop at its top, and shadow zones appear">

<sub>The Earthquake view. Every path is calculated in the browser from PREM wave speeds.</sub>

### Lessons and activities

<img src="docs/media/mission.webp" width="820" alt="The Earthquake waves activity at Intermediate: predicting the outer core, opening the Earth, finding the core–mantle boundary, watching the waves and answering that the outer core is liquid">

<table>
<tr>
<td width="50%"><img src="docs/media/lesson.webp" alt="The Beginner lesson: answering that the mantle is the thickest layer, then the match task with the parts set out on a ring and a card picked"><br><b>Beginner lesson.</b> Short tasks on the model, such as finding the thickest layer and matching each description to its part.</td>
<td width="50%"><img src="docs/media/drillin.webp" alt="Study this part for the outer core: a first guess, where it sits, the Earthquake view showing how it works, finding it on the model and the evidence"><br><b>Study a part.</b> A first guess, where it sits, how it works, a task on the model, then the evidence.</td>
</tr>
</table>

- **Lesson.** At Beginner and Normal, a set of short tasks on the model itself: guess which layer is thickest, match names to layers, rebuild the Earth from the centre out, follow earthquake waves to find the liquid outer core, and recall the layers at the end. At Intermediate and Advanced the tasks use evidence: pick boundaries where density or S-wave speed jumps, pair published observations with the claims they support, and name the boundaries from memory, with a source under every answer.
- **Earthquake waves.** Part of every lesson, and also in the Stuck? menu. Predict where S waves stop, find the core–mantle boundary and use the wave paths to explain how we know the outer core is liquid.
- **Study a part.** A check question, where the part sits, how it works, a task on the model, the evidence and a short test.
- **Tour.** A hands-free guided tour of every layer. It plays on its own screen with nothing else to do.
- **Earth playground.** Change the Earth and see what could happen: set an earthquake's size and depth, freeze the outer core, heat the mantle, change the length of the day or thicken the crust. Every outcome is marked hypothetical and tied to a real example or a sourced relationship. It unlocks once you have finished a tour, lesson or activity, or looked at four parts.
- **Ask a question.** Type a question for a written answer. Related answers already in the app show as you type.
- **Stuck?** Go back a step, jump to any step, replay the walkthrough or the intro, or report a problem.

<table>
<tr>
<td width="330"><img src="docs/media/report.webp" width="320" alt="On a phone, opening Stuck?, choosing Report a problem, typing a description and sending it, with the thank-you message"></td>
<td>

**Questions and reports.** **Ask a question** in the side panel and **Report a problem** in the Stuck? menu go to a private inbox. Questions that get a cited answer can be added to the app and listed under [Live updates](#live-updates). A report never includes camera images or screenshots.

</td>
</tr>
</table>

## Scientific basis and limitations

The 3D model is a representation built from published models and research, not a direct picture of the Earth's interior.

- **PREM** (Dziewonski and Anderson, 1981) gives the density and wave speeds used across the model, including the calculated earthquake ray paths.
- **ak135** (Kennett, Engdahl and Buland, 1995) gives reference depths for several boundaries.
- **CRUST1.0**, temperature models, seafloor-age data and **SEMUCB-WM1** drive the extra views at the higher levels.
- **Individual studies** support what the app says about mantle convection, slabs, plumes, core composition and the inner core.

The geometry is simplified. Some thin near-surface layers are enlarged so they can be seen, boundary depths follow reference models rather than local measurements, and slab and plume positions in schematic views are illustrative. The app says which parts are simplifications, and gives sources for the rest.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/flow-dark.svg">
  <img src="docs/media/flow-light.svg" width="820" alt="How GeoHand works: the webcam, processed locally, feeds MediaPipe (21 landmarks per hand), then gesture recognition (poses and hold time), then interaction controls, which drive the Three.js Earth model. Scientific content, by level and with citations, also feeds the model.">
</picture>

- **Hand tracking.** MediaPipe Hand Landmarker finds up to two hands, 21 points each, in the browser. GeoHand turns those points into five shapes (open hand, fist, point, peace sign, none) and follows each hand by position, because MediaPipe's left and right labels flip between frames. Commands need a shape held still until a ring fills, so ordinary movement does nothing by accident.
- **The model.** Three.js draws the Earth as point-cloud layers with custom shaders for each part's look and motion.
- **The content.** Text, values, questions and references live in separate content files per level (`src/content/`), so they can be checked against their sources. Checks run with the tests and refuse unknown references or draft text.
- **The answers.** A small serverless function (`api/`) takes questions and bug reports, and can write a short answer from GeoHand's own notes.

The app is plain JavaScript built with Vite, with no front-end framework.

## Testing

| Area | What was checked |
|---|---|
| **299 automated checks** | 280 unit tests across 39 files (content, seismic ray paths, gestures, pointing, lessons and tasks, the hand practice, search, the question endpoint) and 19 gesture self-tests on recorded hand data |
| **Sources** | Content checks reject missing or unknown references and draft text. For release they also reject sources not yet checked against the original paper. Values and pages are recorded in [`docs/values-to-check.md`](docs/values-to-check.md) |
| **Webcam sessions** | Recorded runs used to tune gesture accuracy, hand identity, pointing and accidental actions |
| **Reviews** | Independent checks of figures and wording against the source papers, and first-time-user reviews with mouse, touch and camera |
| **Browser checks** | Walkthroughs at desktop, phone (402 px) and phone landscape sizes, with mouse and camera, checking arrows, clipped text and console errors |
| **Live site** | The question endpoint's validation, bot traps and rate limits, plus storing and deleting real test entries |

### What testing changed

| Problem found | Change made |
|---|---|
| Swipe, point and pinch fired by accident | Replaced with held shapes and a visible progress ring |
| Left and right hands swapped between frames | Hands are followed by position instead of MediaPipe's labels |
| Lowering both hands closed the Earth | The two-hand pull only opens it. Closing has its own control |
| Hands already apart opened the Earth at once | The pull is measured from the hands' closest point |
| Pointing to open the Earth also picked a layer | The fingertip must move away before the next pick |
| The reset control was hard to reach by hand | Moved it to the top right |
| Clicking a button also picked the layer behind it | Clicks on the interface no longer reach the model |
| New hand users did not know the moves | Added the hand practice, which checks each move before the next |
| Returning users had to sit through the practice again | Added the remembered **Skip the hand practice** box |
| A font was blocked by the site's security policy | The font is now bundled with the app |
| The text called the outer core PREM's only liquid layer | Corrected: PREM also has an ocean layer |

## Camera privacy and security

Hand tracking runs in your browser. **Camera frames are processed on your device and are never uploaded, recorded or saved.** Anyone who does not want to use a camera can use the mouse or touch.

| Area | How |
|---|---|
| **Camera** | Frames go to MediaPipe in the browser only. The Content-Security-Policy (`connect-src 'self'`) blocks connections to other servers |
| **Files** | The app, MediaPipe files, hand model and font are all served from the same site (`default-src 'self'`) |
| **Device access** | The Permissions-Policy blocks the microphone, location, screen capture and other device access |
| **Questions and reports** | A question sends its text, level and selected part. A report may also send the control mode, view, browser and screen size. Never camera footage or screenshots |
| **Written answers** | **Get a written answer** sends the question, level, selected part and GeoHand's own notes to an AI model through Vercel AI Gateway (currently Google's Gemini 2.5 Flash). GeoHand does not store the question or the answer. Each visitor can ask 15 an hour and 40 a day |
| **IP addresses** | Not stored. A hash that changes daily enforces limits of 5 messages an hour and 20 a day |
| **Checks** | The endpoint checks the requesting site and each field, limits message size and rejects bot-trap submissions |

You can watch every request yourself in your browser's developer tools (**F12**, then **Network**).

## Run it locally

You need Node.js and npm. From the repository folder:

```bash
npm install
npm run dev
```

Run the tests:

```bash
npm test
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app locally and opens it |
| `npm test` | Gesture self-tests, content checks, README and script checks, then all unit tests |
| `npm run build` | Builds the site for deployment |
| `npm run updates` | Rewrites the References and Live updates sections of this README from the content |
| `npm run script` | Writes every piece of on-screen text to [`docs/content-script.md`](docs/content-script.md) for editing |

In a development build, adding `?debug` to the address opens a guided gesture test with a results table.

## Credits

GeoHand's original hand-tracking and gesture-control work came from [HoloHand](https://github.com/IbaadGEO/HoloHand-Gesture-Agent-3D), my fork of Tuba Khan's [HoloHand-Gesture-Agent-3D](https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D). That code remains under its MIT licence, in [`LICENSE-HoloHand`](LICENSE-HoloHand).

GeoHand uses [MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) for hand tracking, [three.js](https://threejs.org) for rendering and the [Archivo](https://github.com/Omnibus-Type/Archivo) font under the SIL Open Font License 1.1. Visual references that informed parts of the app are listed in [`docs/inspiration.md`](docs/inspiration.md).

## Licence

Copyright © 2026 Ibaad Sidik. **All rights reserved.** GeoHand's original code, content, questions, design and media may not be copied, reused or adapted without written permission. See [`LICENSE`](LICENSE). The live site is free to use for personal learning.

## References

Generated from the app's source list with `npm run updates`. Inside the app, each claim gives the page or table it comes from.

<!-- references:start -->
- Acuña, M.H., Connerney, J.E.P., Ness, N.F., Lin, R.P., Mitchell, D., Carlson, C.W., McFadden, J., Anderson, K.A., Rème, H., Mazelle, C., Vignes, D., Wasilewski, P. and Cloutier, P. (1999) 'Global distribution of crustal magnetization discovered by the Mars Global Surveyor MAG/ER experiment', *Science*, 284(5415), pp. 790–793. Available at: https://doi.org/10.1126/science.284.5415.790
- Anzellini, S., Dewaele, A., Mezouar, M., Loubeyre, P. and Morard, G. (2013) 'Melting of iron at Earth's inner core boundary based on fast X-ray diffraction', *Science*, 340(6131), pp. 464–466. Available at: https://doi.org/10.1126/science.1233514
- Christensen, N.I. and Mooney, W.D. (1995) 'Seismic velocity structure and composition of the continental crust: A global view', *Journal of Geophysical Research: Solid Earth*, 100(B6), pp. 9761–9788. Available at: https://doi.org/10.1029/95jb00259
- Davies, J.H. and Davies, D.R. (2010) 'Earth's surface heat flux', *Solid Earth*, 1(1), pp. 5–24. Available at: https://doi.org/10.5194/se-1-5-2010
- Deuss, A. (2014) 'Heterogeneity and anisotropy of Earth's inner core', *Annual Review of Earth and Planetary Sciences*, 42, pp. 103–126. Available at: https://doi.org/10.1146/annurev-earth-060313-054658
- Dziewonski, A.M. and Anderson, D.L. (1981) 'Preliminary reference Earth model', *Physics of the Earth and Planetary Interiors*, 25(4), pp. 297–356. Available at: https://doi.org/10.1016/0031-9201(81)90046-7
- Fischer, K.M., Ford, H.A., Abt, D.L. and Rychert, C.A. (2010) 'The lithosphere–asthenosphere boundary', *Annual Review of Earth and Planetary Sciences*, 38, pp. 551–575. Available at: https://doi.org/10.1146/annurev-earth-040809-152438
- French, S.W. and Romanowicz, B. (2015) 'Broad plumes rooted at the base of the Earth's mantle beneath major hotspots', *Nature*, 525(7567), pp. 95–99. Available at: https://doi.org/10.1038/nature14876
- French, S.W. and Romanowicz, B.A. (2014) 'Whole-mantle radially anisotropic shear velocity structure from spectral-element waveform tomography', *Geophysical Journal International*, 199(3), pp. 1303–1327. Available at: https://doi.org/10.1093/gji/ggu334
- Frost, D.J. (2008) 'The upper mantle and transition zone', *Elements*, 4(3), pp. 171–176. Available at: https://doi.org/10.2113/gselements.4.3.171
- Fukao, Y. and Obayashi, M. (2013) 'Subducted slabs stagnant above, penetrating through, and trapped below the 660 km discontinuity', *Journal of Geophysical Research: Solid Earth*, 118(11), pp. 5920–5938. Available at: https://doi.org/10.1002/2013jb010466
- Garnero, E.J., McNamara, A.K. and Shim, S.-H. (2016) 'Continent-sized anomalous zones with low seismic velocity at the base of Earth's mantle', *Nature Geoscience*, 9(7), pp. 481–489. Available at: https://doi.org/10.1038/ngeo2733
- Herzberg, C., Condie, K. and Korenaga, J. (2010) 'Thermal history of the Earth and its petrological expression', *Earth and Planetary Science Letters*, 292(1–2), pp. 79–88. Available at: https://doi.org/10.1016/j.epsl.2010.01.022
- Hirose, K., Labrosse, S. and Hernlund, J. (2013) 'Composition and state of the core', *Annual Review of Earth and Planetary Sciences*, 41, pp. 657–691. Available at: https://doi.org/10.1146/annurev-earth-050212-124007
- Ishii, M. and Dziewoński, A.M. (2002) 'The innermost inner core of the earth: Evidence for a change in anisotropic behavior at the radius of about 300 km', *Proceedings of the National Academy of Sciences*, 99(22), pp. 14026–14030. Available at: https://doi.org/10.1073/pnas.172508499
- Katsura, T. (2022) 'A revised adiabatic temperature profile for the mantle', *Journal of Geophysical Research: Solid Earth*, 127(2), e2021JB023562. Available at: https://doi.org/10.1029/2021JB023562
- Kennett, B.L.N., Engdahl, E.R. and Buland, R. (1995) 'Constraints on seismic velocities in the Earth from traveltimes', *Geophysical Journal International*, 122(1), pp. 108–124. Available at: https://doi.org/10.1111/j.1365-246x.1995.tb03540.x
- Laske, G., Masters, G., Ma, Z. and Pasyanos, M. (2013) 'Update on CRUST1.0: A 1-degree global model of Earth’s crust', *Geophysical Research Abstracts*, 15, EGU2013-2658. Available at: https://igppweb.ucsd.edu/~gabi/crust1.html
- Lay, T., Williams, Q. and Garnero, E.J. (1998) 'The core–mantle boundary layer and deep Earth dynamics', *Nature*, 392(6675), pp. 461–468. Available at: https://doi.org/10.1038/33083
- McDonough, W.F. and Sun, S.-s. (1995) 'The composition of the Earth', *Chemical Geology*, 120(3–4), pp. 223–253. Available at: https://doi.org/10.1016/0009-2541(94)00140-4
- Mooney, W.D., Laske, G. and Masters, T.G. (1998) 'CRUST 5.1: A global crustal model at 5° × 5°', *Journal of Geophysical Research: Solid Earth*, 103(B1), pp. 727–747. Available at: https://doi.org/10.1029/97jb02122
- Murakami, M., Hirose, K., Kawamura, K., Sata, N. and Ohishi, Y. (2004) 'Post-perovskite phase transition in MgSiO₃', *Science*, 304(5672), pp. 855–858. Available at: https://doi.org/10.1126/science.1095932
- Pearson, D.G. et al. (2014) 'Hydrous mantle transition zone indicated by ringwoodite included within diamond', *Nature*, 507(7491), pp. 221–224. Available at: https://doi.org/10.1038/nature13080
- Rudnick, R.L. and Gao, S. (2003) 'Composition of the continental crust', *Treatise on Geochemistry*, 3, pp. 1–64. Available at: https://doi.org/10.1016/b0-08-043751-6/03016-4
- Seton, M., Müller, R.D., Zahirovic, S., Williams, S., Wright, N.M., Cannon, J., Whittaker, J.M., Matthews, K.J. and McGirr, R. (2020) 'A global data set of present-day oceanic crustal age and seafloor spreading parameters', *Geochemistry, Geophysics, Geosystems*, 21(10), e2020GC009214. Available at: https://doi.org/10.1029/2020GC009214
- Song, X. and Richards, P.G. (1996) 'Seismological evidence for differential rotation of the Earth's inner core', *Nature*, 382(6588), pp. 221–224. Available at: https://doi.org/10.1038/382221a0
- Stephenson, F.R., Morrison, L.V. and Hohenkerk, C.Y. (2016) 'Measurement of the Earth's rotation: 720 BC to AD 2015', *Proceedings of the Royal Society A*, 472(2196), pp. 20160404. Available at: https://doi.org/10.1098/rspa.2016.0404
- United States Geological Survey (n.d.) 'At what depth do earthquakes occur? What is the significance of the depth?', *USGS FAQs*. Available at: https://www.usgs.gov/faqs/what-depth-do-earthquakes-occur-what-significance-depth
- United States Geological Survey (n.d.) 'Determining the depth of an earthquake', *USGS Earthquake Hazards Program*. Available at: https://www.usgs.gov/programs/earthquake-hazards/determining-depth-earthquake
- United States Geological Survey (n.d.) 'Earthquake magnitude, energy release, and shaking intensity', *USGS Earthquake Hazards Program*. Available at: https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity
- United States Geological Survey (n.d.) 'M 9.5 – 1960 Great Chilean Earthquake (Valdivia Earthquake)', *USGS Earthquake Hazards Program*. Available at: https://earthquake.usgs.gov/earthquakes/eventpage/official19600522191120_30/region-info
- White, R.S., McKenzie, D. and O'Nions, R.K. (1992) 'Oceanic crustal thickness from seismic measurements and rare earth element inversions', *Journal of Geophysical Research: Solid Earth*, 97(B13), pp. 19683–19715. Available at: https://doi.org/10.1029/92jb01749
- Williams, G.E. (2000) 'Geological constraints on the Precambrian history of Earth's rotation and the Moon's orbit', *Reviews of Geophysics*, 38(1), pp. 37–59. Available at: https://doi.org/10.1029/1999RG900016
- Yang, Y. and Song, X. (2023) 'Multidecadal variation of the Earth's inner-core rotation', *Nature Geoscience*, 16(2), pp. 182–187. Available at: https://doi.org/10.1038/s41561-022-01112-z
<!-- references:end -->

**Data**

- French, S.W. and Romanowicz, B.A. (2014) *SEMUCB-WM1* [Earth model], EarthScope Earth Model Collaboration. Available at: https://doi.org/10.17611/dp/emc.2023.semucbwm1.1 (Accessed: 23 November 2026). Used and displayed with the authors' permission.
- Laske, G., Masters, G., Ma, Z. and Pasyanos, M. (2013) *CRUST1.0* [Earth model], file `crsthk.xyz`. Available at: https://igppweb.ucsd.edu/~gabi/crust1.html (Accessed: 23 November 2026). Used for the Crust thickness view. The download page does not state a licence, and asks users to cite the EGU abstract listed above, which GeoHand does. If you know of a preferred credit, authors to add or terms for CRUST1.0, please open an issue or use **Report a problem** in the app, and the credit here will be updated.

**Software**

- Google (2026) *MediaPipe Hand Landmarker*. Available at: https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker (Accessed: 23 November 2026).
- Khan, T. (2026) *HoloHand-Gesture-Agent-3D*. Available at: https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D (Accessed: 23 November 2026).
- three.js authors (2024) *three.js*, release 170. Available at: https://threejs.org (Accessed: 23 November 2026).
- The Archivo Project Authors (2020) *Archivo*. Available at: https://github.com/Omnibus-Type/Archivo (Accessed: 2 December 2026).

## Live updates

Questions visitors asked that now have a cited answer in the app, newest first.

<!-- live-updates:start -->
_No visitor questions answered yet._
<!-- live-updates:end -->
