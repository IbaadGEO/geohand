---
name: GeoHand
description: The Earth on a microscope stage. The interface is the instrument around a round eyepiece.
colors:
  extinction: "#08090b"
  stage-1: "#0f1114"
  stage-2: "#16191d"
  stage-3: "#1f2328"
  rule-line: "#2c3138"
  rule-strong: "#444b54"
  graphite: "#646c76"
  muted-grey: "#8f97a0"
  soft-grey: "#b4bac0"
  pale-grey: "#d8dbdd"
  polarised-white: "#eef0f1"
  sensitive-tint: "#c2378a"
  sensitive-tint-hi: "#d14b99"
  sensitive-tint-text: "#ee93c6"
  blue-second-order: "#4a86e8"
  green-second-order: "#4fb07a"
  red-first-order: "#e2563c"
  yellow-second-order: "#e9c64a"
  link-blue: "#8fb4f2"
  slide-paper: "#e9ebe8"
  slide-link: "#2b5fc0"
typography:
  display:
    fontFamily: "Archivo Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 720
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Archivo Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Archivo Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Archivo Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "10.5px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "0.1em"
rounded:
  none: "0px"
  grain: "2px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "18px"
components:
  button-primary:
    backgroundColor: "{colors.sensitive-tint}"
    textColor: "#ffffff"
    rounded: "{rounded.grain}"
    padding: "7px 16px"
  button-primary-hover:
    backgroundColor: "{colors.sensitive-tint-hi}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.polarised-white}"
    rounded: "{rounded.grain}"
    padding: "6px 14px"
  segment:
    backgroundColor: "{colors.stage-2}"
    textColor: "{colors.muted-grey}"
    rounded: "{rounded.none}"
    padding: "8px 13px"
  segment-on:
    backgroundColor: "{colors.polarised-white}"
    textColor: "{colors.extinction}"
  toolbar-button:
    backgroundColor: "{colors.stage-2}"
    rounded: "{rounded.none}"
    size: "38px"
  toolbar-button-on:
    backgroundColor: "{colors.rule-line}"
  sheet:
    backgroundColor: "{colors.stage-2}"
    textColor: "{colors.polarised-white}"
    rounded: "{rounded.none}"
    padding: "14px 16px"
  tag:
    textColor: "{colors.sensitive-tint-text}"
    rounded: "{rounded.none}"
    padding: "2px 6px"
---

# Design System: GeoHand

## Overview

**Creative North Star: "The Microscope Stage"**

GeoHand is the Earth seen down an eyepiece. The 3D model sits in a round field and the interface is the instrument bolted around it: a panel on the left, a toolbar and view switch along the top, sheets that come up from the stage. It is hard-edged and quiet, a lab bench rather than a game. The model leads and every panel serves it.

The ground is crossed-polars black. Every neutral is a step on one eleven-step ramp from extinction black to plane-polarised white, so grey is never improvised. Colour is rationed to the Michel-Lévy interference orders, one job per hue: magenta for the main action, blue for selection and focus, green for right, red for wrong, yellow for holds and progress. A learner can read state from hue alone because no hue does two jobs.

The one exception to the dark ground is the start screen, which is the slide in plane-polarised light: a pale field with the Earth showing through colourless. Choosing a way in inserts the analyser, the field turns to extinction black and the colours arrive.

**Key Characteristics:**
- One type family, Archivo, used across its width axis.
- Square sheets with a single chamfered corner and a hairline edge. No blur, no glow, no surface gradients.
- Neutrals from one ramp, accents only from the five interference-order hues.
- Things come out of extinction: opacity and brightness rise together, short, no bounce.
- Evidence and numbers are set in tabular figures.

## Colors

A monochrome instrument with five signal hues, each earning its place by a single job.

### Primary
- **Sensitive Tint Magenta** (#c2378a): the main action. Primary buttons, the play-section border, the caret in text fields. Its hover is a lighter step (#d14b99).
- **Sensitive Tint Text** (#ee93c6): the same hue as text on the dark ground, lifted to stay above 4.5:1. Tags and the main row in the part card.

### Secondary
- **Second-Order Blue** (#4a86e8): selection and focus. The focus outline, selected choices (with a 14% blue wash), the guide ring and arrow, hover borders on options.
- **Link Blue** (#8fb4f2): links and hover on ruled rows. On the pale start slide it becomes #2b5fc0.

### Tertiary
- **Second-Order Green** (#4fb07a): right answers, live state, the "today" tick on the playground slider.
- **First-Order Red** (#e2563c): wrong answers and the hypothetical badge.
- **Second-Order Yellow** (#e9c64a): hold rings, progress bars, step numerals, warning figures.

### Neutral
- **Extinction Black** (#08090b): the page ground and the darkest text-field fill.
- **Stage 1 to 3** (#0f1114, #16191d, #1f2328): inset wells, sheet and button fills, raised hover.
- **Rule Line** (#2c3138): hairline edges, the 1px gaps between segments, the toolbar on state.
- **Rule Strong** (#444b54): control borders, slider tracks.
- **Graphite to Pale Grey** (#646c76, #8f97a0, #b4bac0, #d8dbdd): tick marks, muted text, soft body text.
- **Polarised White** (#eef0f1): primary text, selected segments, slider thumbs.
- **Slide Paper** (#e9ebe8): the start card, the only light surface.

### Named Rules
**The One Job Rule.** Each signal hue has one meaning. Never use blue for a wrong answer or magenta for selection.

**The Ramp Rule.** A neutral is a step on the n0 to n10 ramp. No off-ramp greys on new work.

**The Drawn Chart Rule.** The interference-order gradient is drawn once, as the 2px strip under the brand block. It is not a decoration for other surfaces.

## Typography

**Display, headline and body font:** Archivo Variable (with ui-sans-serif, system-ui, Segoe UI, Roboto, Arial)
**Label font:** the same family at expanded width (font-stretch 125%)

**Character:** One family doing two voices. Normal width and weight 400 for reading, expanded caps for engraved instrument labels. The width axis does the work that a second typeface would do elsewhere.

### Hierarchy
- **Display** (720, 46px, 0.95, width 125%): the GeoHand title on the start slide only. 40px on phones.
- **Headline** (650, 19px, 1.15, width 112%): model name, playground head. The brand wordmark is 21px at width 118%.
- **Title** (650, 15 to 18px, 1.2 to 1.3, width 112%): card titles, tour and lesson heads, questions, step heads.
- **Body** (400, 13.5px, 1.5): reading text in sheets, 12 to 12.5px for supporting copy, 14.5px on phones. Keep paragraphs under about 65ch.
- **Label** (650, 10.5px, 0.1em, uppercase, width 125%, muted): engraved labels such as slider names, stat names, section summaries, legend heads. Tags and the brand tagline use 9.5px at 0.08 to 0.12em.
- **Figures** (600, 11px, tabular): counts, values, tick text on the eyepiece.

### Named Rules
**The Engraved Label Rule.** Expanded caps are for instrument labels that name a control or a quantity. Reading text is never set in caps.

**The One Family Rule.** The `--serif` and `--mono` tokens alias to Archivo. Do not introduce a second family.

## Layout

The viewport is the eyepiece. The canvas fills the screen and the interface sits at the edges at a 16px inset: panel top left (292px wide), toolbar top right, view bar top centre in the free space between them, Stuck button bottom right, tour and mission sheets bottom centre (560px max). Floating sheets are offset by 152px so they centre in the free field rather than the full window.

Spacing runs on a loose 6, 8, 12, 14, 16, 18px rhythm. Inside the panel, sections are separated by hairline rules and a 14px gap rather than by boxes.

Responsive: at 900px and below the panel narrows to 248px and the view bar moves under the toolbar. At 600px and below the panel becomes a bottom bar with a Menu button, tour, intro, mission and part card take the full width, tap targets rise to 40px, and eyepiece tick labels drop out. Text inputs go to 16px to stop iOS zoom. The start card moves to the bottom edge. Pointer targets for hand control are large (the reset button is 15px type with 16px 30px padding).

## Elevation & Depth

Flat and tonal. There are no drop shadows and no blur on sheets. Depth comes from stepping up the neutral ramp (stage 1 wells inside stage 2 sheets, stage 3 on hover) and from hairline edges. The one shadow is a dimming scrim: the guide ring casts a 9999px spread of near-black at 50% so the explained control stays lit and the rest recedes. The start slide uses a backdrop filter that desaturates and inverts the Earth to pale, not a blur.

### Named Rules
**The No Glow Rule.** Nothing floats, glows or blurs. A control is lifted by a lighter fill or a brighter edge, never by a shadow.

## Shapes

Hard-edged. Sheets have a 0 radius and one chamfered top-right corner cut at 10px (a clip-path polygon), like a grain corner. Controls use a 2px radius or none. Segments are square and joined by 1px gaps over a rule-line ground. Slider thumbs are small rectangles (12 to 14px wide, 18 to 20px tall, 1px radius) on a 2px track. Round forms appear only where the geometry is optical: the eyepiece stop, its degree ring and the hand cursor's hold ring. Icons are inline SVG with a 1.6 stroke and square caps.

### Named Rules
**The Grain Corner Rule.** Every sheet gets the one chamfer. Nothing else is chamfered and nothing is round.

## Components

### Buttons
- **Shape:** 2px radius, square feel.
- **Primary:** sensitive-tint fill, white 700 text, no border. Hover lightens to tint-hi, active nudges down 1px. One per view.
- **Ghost:** transparent with a 1px rule-strong border. Hover brightens the border to full text colour.
- **Choice segments:** square cells on a 1px-gap rule ground. Rest is stage-2 with muted text, hover is stage-3, selected is polarised white with extinction text.
- **Ruled rows:** actions on a picked part and in the part card read as plain rows divided by hairlines, link colour on hover.

### Toolbar
Square 38px icon buttons joined by 1px gaps. Icons are SVG with a 1.6 stroke, square caps and miter joins, muted at rest and polarised white on hover. The on state is a stage n4 fill with a white stroke, with no colour hue.

### Sheets
Panel, part card, tour, intro, mission, legend, Stuck menu, playground and the guide tip. Fill is the 96% opaque stage-2, 1px rule-line edge, chamfered corner. They enter with the extinct-in animation (0.32s, opacity and brightness rise from 0.15). Close buttons are SVG with a 1.6 stroke and square caps, muted until hover.

### Choices and answers
Options are stage-1 cells with a rule-line border. Hover and selection take the blue border (selected adds a 14% blue wash). Right takes a green border with a 16% green wash, wrong takes red likewise.

### Inputs
Extinction-black fill, 1px rule-line border, 2px radius, magenta caret, muted placeholder. Focus is the global 2px blue outline with 2px offset.

### Tags
Expanded caps at 9.5px, 1px magenta border, no fill, tint-text colour.

### Eyepiece (signature)
An SVG overlay fixed to the viewport: a circular stop in n4, a faint reticle cross, a degree ring of ticks and a km scale bar in soft grey. The ticks rotate with the Earth and arrive with a 1.4s turn from -40 degrees. Tick text is 9.5px in expanded caps.

### Guide
A 2px blue ring in a 2px radius (round for round targets) around the control being explained, with a blue square-capped line and arrowhead to its tip. The tip card carries a yellow step numeral.

### Start slide (signature)
A pale field (Earth desaturated and inverted behind it) with a #e9ebe8 card at the left on wide screens, extinction-black text and a 46px title. Selecting a way in plays the analyser-in transition over about 1.2s: the field fades through grey to black and the colour returns.

## Do's and Don'ts

### Do:
- **Do** take every neutral from the n0 to n10 ramp and every signal hue from the five interference-order tokens.
- **Do** give one hue one job: magenta main action, blue selection and focus, green right, red wrong, yellow hold and progress.
- **Do** write labels short and plain, with no colons or semicolons in a label.
- **Do** keep the guide ring and arrow in blue.
- **Do** mark the toolbar on state with the stage n4 fill, not a hue.
- **Do** draw icons as inline SVG at a 1.6 stroke with square caps, including close buttons and mouse-help icons.
- **Do** honour reduced motion: all transitions and animations are switched off.
- **Do** keep the camera private. No UI implies the feed leaves the device.

### Don't:
- **Don't** use the word "mission" in any visible copy.
- **Don't** use colons or semicolons inside labels.
- **Don't** add glow, blur, drop shadows or gradients to surfaces. The interference strip under the brand block is the only drawn gradient.
- **Don't** round sheets or controls beyond 2px.
- **Don't** introduce a second typeface or set reading text in expanded caps.
- **Don't** show citations at Beginner and Normal levels.
- **Don't** put the glowing-planet-in-space look or frosted side panels back. That is the retired basalt and mantle-orange world, kept on the legacy-v1 branch.
