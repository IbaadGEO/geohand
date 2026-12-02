// Guided lessons, one per level.
// Beginner (starter) and Normal (alevel) are { tasks }: guess / why { q, options, answer, hint, explain, show? },
// match { items, cards: { partId: text that does not name the part }, explain }, build { items centre out, explain },
// memory { items, explain }, crust { q, explain }, quake { items: ['explain'], explain } (Earthquake waves, its text in mission.js). `explain` shows after the attempt. No citations at these two levels.
// Intermediate and Advanced are still steps: { focus: partId, explode: 0..1, view: { x, y, z } radians, text, refs, where?, activity?, order? }.
// activity 'order': put the parts in `order` (surface down) into that order.
import { MISSION } from './mission.js';

const say = (focus, explode, y, text, where, ...refs) => ({ focus, explode, view: { x: 0.35, y, z: 0 }, text, where, refs });

export const LESSONS = {
  starter: {
    tasks: [
      {
        id: 'b-guess', type: 'guess', q: 'Which layer is the thickest?',
        options: ['Crust', 'Mantle', 'Outer core', 'Inner core'], answer: 1,
        hint: 'Look for the layer that goes nearly halfway to the centre.',
        explain: 'The mantle is the thickest. It is hot rock from under the crust down to about 2,890 km, nearly halfway to the centre. It is solid, but over millions of years it slowly flows.',
        show: { focus: 'mantle', explode: 0.85 },
      },
      {
        id: 'b-match', type: 'match', items: ['crust', 'mantle', 'outer-core', 'inner-core'],
        cards: {
          crust: 'The thin, hard, rocky outside, the ground under your feet',
          mantle: 'A very thick layer of hot rock that slowly flows',
          'outer-core': 'Liquid metal that moves and makes the magnetic field',
          'inner-core': 'A solid ball of iron at the very centre',
        },
        explain: 'The crust is the thin rocky outside. Under it is the mantle, hot rock that slowly flows. The outer core is liquid metal, and at the centre is a solid ball of iron.',
      },
      {
        id: 'b-build', type: 'build', items: ['inner-core', 'outer-core', 'mantle', 'crust'],
        explain: 'From the centre out, the Earth goes inner core, outer core, mantle, crust. The metal in the middle is much heavier than the rock above it.',
      },
      { id: 'b-quake', type: 'quake', items: ['explain'], explain: MISSION.steps.explain.explain },
      {
        id: 'b-why', type: 'why', q: 'Why is the iron at the centre of the Earth?',
        options: ['It is the heaviest, so it sank', 'It is the hottest, so it stays in the middle', 'It is the coldest part, so it shrank'], answer: 0,
        hint: 'Think about what happens to a heavy stone dropped in water.',
        explain: 'About 2,890 km down, the rocky mantle meets the metal core. The metal below is much heavier than the rock above, so the iron ended up at the centre.',
      },
      {
        id: 'b-memory', type: 'memory', items: ['crust', 'mantle', 'outer-core', 'inner-core'],
        explain: 'From the surface to the centre, the layers are crust, mantle, outer core and inner core.',
      },
    ],
  },
  alevel: {
    tasks: [
      {
        id: 'n-guess', type: 'guess', q: 'Which layer is liquid?',
        options: ['Crust', 'Asthenosphere', 'Mantle', 'Outer core', 'Inner core'], answer: 3,
        hint: 'Shear waves cannot travel through a liquid. Where do they stop?',
        explain: 'At about 2,890 km, shear waves stop. The outer core is liquid iron, and its movement makes the magnetic field.',
        show: { focus: 'outer-core', explode: 1 },
      },
      {
        id: 'n-match', type: 'match', items: ['crust', 'lithosphere', 'asthenosphere', 'mantle', 'outer-core', 'inner-core'],
        cards: {
          crust: 'Outermost rock, about 7 km thick under the oceans and about 40 km under the continents',
          lithosphere: 'The tectonic plates, reaching about 80 km down in this model',
          asthenosphere: 'Beneath the plates, 80 to 220 km down, where earthquake waves travel more slowly',
          mantle: 'Solid rock down to about 2,890 km that flows very slowly over millions of years',
          'outer-core': 'Liquid iron and nickel whose movement generates the magnetic field',
          'inner-core': 'A solid iron sphere about 1,220 km in radius, growing as liquid freezes onto it',
        },
        explain: 'The crust and the top of the mantle together make the tectonic plates, the lithosphere. Beneath them is the asthenosphere. Shear waves pass through the mantle, so it responds as a solid, but the outer core is liquid iron. At the centre is a solid iron ball about 1,220 km in radius, still growing as the liquid around it freezes.',
      },
      {
        id: 'n-build', type: 'build', items: ['inner-core', 'outer-core', 'mantle', 'asthenosphere', 'lithosphere', 'crust'],
        explain: 'Deeper layers are denser, except the plate and the soft layer beneath it, which weigh about the same. Across the core–mantle boundary density rises from 5.6 to 9.9 g/cm^3^, the largest jump inside the Earth.',
      },
      { id: 'n-quake', type: 'quake', items: ['explain'], explain: MISSION.steps.explain.explain },
      {
        id: 'n-why', type: 'why', q: 'The plate and the layer beneath it weigh about the same. How do we know the layer beneath is different?',
        options: ['Earthquake waves travel more slowly through it', 'It is liquid rock', 'It is made of metal'], answer: 0,
        hint: 'Think about what earthquake waves tell us.',
        explain: 'Earthquake waves travel more slowly through the asthenosphere, the softer layer beneath the plates. It is still solid, because shear waves pass through it.',
      },
      {
        id: 'n-crust', type: 'crust', q: 'Choose the line where crust meets mantle in each column.',
        explain: 'The Moho marks the base of the crust. Oceanic crust is about 7 km thick, while continental crust averages about 40 km, so the continental Moho is deeper.',
      },
      {
        id: 'n-memory', type: 'memory', items: ['crust', 'mantle', 'outer-core', 'inner-core'],
        explain: 'From the surface to the centre, the layers are crust, mantle, outer core and inner core.',
      },
    ],
  },
  undergrad: [
    say('oceanic-crust', 0, 0.6, 'New ocean crust is made at mid-ocean ridges: rising mantle partly melts as the pressure drops. Normal crust is 7.1 ± 0.8 km thick; over plume-heated mantle it reaches 10.3 ± 1.7 km.',
      'White et al. (1992), pp. 19,683–19,684', 'white1992'),
    say('lab', 0.5, 0.9, 'At 80 km PREM’s shear quality factor Q~μ~ drops from 600 to 80; the lower it is, the more shear waves are damped. This model uses that lid base as a proxy for the base of the plates.',
      'PREM, Table I and footnote, pp. 300, 308', 'prem1981'),
    say('lab-measured', 0.5, 1.0, 'Where it has been measured, the base of the plate is not at one depth. Under the oceans it deepens as plates age and cool, from about 55 km at 25 million years to 82 km at 129 million years; under old continents it reaches roughly 200 km.',
      'Fischer et al. (2010), pp. 553, 565', 'fischer2010'),
    say('transition-zone', 0.85, 1.2, 'Between 410 and 660 km, olivine gives way to its high-pressure forms wadsleyite and ringwoodite, which can hold up to about 2.5% water by weight.',
      'Pearson et al. (2014), p. 221', 'pearson2014'),
    say('d660', 0.9, 1.35, 'Sinking plates often stall here. Around the Pacific, most imaged slabs were stagnant above 660 km or trapped at 660–1,000 km.',
      'Fukao & Obayashi (2013), p. 5920', 'fukao2013'),
    say('cmb', 1, 1.5, 'At 2,891 km density jumps from 5.57 to 9.90 g/cm^3^ and shear waves stop. An estimated 5–13 TW of heat crosses from the core into the mantle.',
      'PREM, Table I, p. 308; Davies & Davies (2010), §4.8, p. 22', 'prem1981', 'davies2010'),
    say('icb', 1, 1.8, 'Shear waves return at 3.50 km/s: the inner core is solid, and it grows as the liquid outer core freezes onto it.',
      'PREM, Table I, p. 308; Song & Richards (1996), p. 221', 'prem1981', 'song1996'),
    {
      ...say('icb', 1, 1.8, 'Now put the layers in order, from the surface to the centre.', 'ak135, Table 3; PREM, Table I, p. 308', 'ak1351995', 'prem1981'),
      activity: 'order', order: ['continental-crust', 'asthenosphere', 'transition-zone', 'lower-mantle', 'outer-core', 'inner-core'],
    },
  ],
  postgrad: [
    say('transition-zone', 0.6, 0.45, 'How do we know the transition zone holds water? A ringwoodite inclusion in a Brazilian diamond carries at least 1.4–1.5 wt% H~2~O, implying about 1 wt% where it came from.',
      'Pearson et al. (2014), pp. 221–223', 'pearson2014'),
    say('d520', 0.6, 0.52, 'Inside the transition zone, wadsleyite turns into ringwoodite at about 17.5 GPa, roughly 520 km deep. Most reference models leave this boundary out: it is a gradient about 25 km wide and is not seen everywhere.',
      'Frost (2008), pp. 172, 174–175', 'frost2008'),
    say('d660', 0.6, 0.6, 'More than 10 million P-wave travel times show slabs at four stages: stalled above 660 km, penetrating, trapped at 660–1,000 km, or sinking deeper.',
      'Fukao & Obayashi (2013), p. 5920', 'fukao2013'),
    say('lower-mantle', 0.8, 0.75, 'Broad conduits of slow shear waves rise from near the core. A thin plume would need an implausible 1,500–2,000 °C excess to match them.',
      'French & Romanowicz (2015), pp. 95–97', 'french2015'),
    say('d-double-prime', 0.9, 0.9, 'The lowermost ~200 km is complex: intermittent 1.5–3% speed jumps, laterally varying anisotropy and patches where speeds fall by more than 10%.',
      'Lay et al. (1998), pp. 461–462', 'lay1998'),
    say('post-perovskite', 0.9, 0.97, 'Above 125 GPa and 2,500 K, about 2,700 km deep, perovskite turns into a 1.0–1.2% denser post-perovskite phase. It occurs at the depth of the D″ discontinuity and may explain it.',
      'Murakami et al. (2004), Abstract, p. 855; p. 857', 'murakami2004'),
    say('llsvp', 0.9, 1.05, 'Two provinces of slow shear waves cover about 30% of the core–mantle boundary. One interpretation is dense thermochemical piles.',
      'Garnero et al. (2016), pp. 481, 485', 'garnero2016'),
    say('cmb', 1, 1.3, 'P-wave speed drops from 13.717 to 8.065 km/s into the liquid core. The thermal boundary layer above has an estimated contrast of 1,000 ± 500 K.',
      'PREM, Table I, p. 308; Lay et al. (1998), p. 461', 'prem1981', 'lay1998'),
    say('inner-core', 1, 1.6, 'Does the inner core spin faster than the mantle? Estimates have fallen from about 1° per year to near zero, and Yang & Song propose a seven-decade oscillation.',
      'Song & Richards (1996), pp. 222–223; Deuss (2014), p. 115; Yang & Song (2023), pp. 182, 184–185', 'song1996', 'deuss2014', 'yang2023'),
    say('innermost-inner-core', 1, 1.8, 'A central region about 300 km in radius with different anisotropy has been proposed. Deuss finds the evidence not compelling.',
      'Ishii & Dziewoński (2002), p. 14026; Deuss (2014), p. 111', 'ishii2002', 'deuss2014'),
    {
      ...say('cmb', 1, 1.5, 'Now put these boundaries in order of depth, shallowest first.', 'ak135, Table 3; PREM, Table I, p. 308; Frost (2008), p. 172', 'ak1351995', 'prem1981', 'frost2008'),
      activity: 'order', order: ['moho', 'lab', 'd410', 'd520', 'd660', 'cmb', 'icb'],
    },
  ],
};
