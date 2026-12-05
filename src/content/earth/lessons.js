// Guided lessons, one per level.
// Beginner (starter) and Normal (alevel) are { tasks }: guess / why { q, options, answer, hint, explain, show? },
// match { items, cards: { partId: text that does not name the part }, explain }, build { items centre out, explain },
// memory { items, explain }, crust { q, explain }, quake { items: ['explain'], explain } (Earthquake waves, its text in mission.js). `explain` shows after the attempt. No citations at these two levels.
// Intermediate and Advanced add evidence { items, choices: boundary ids, asks: { item: { view, q, answer, hint, explain } } } and
// claim { items, pairs: { item: { focus, observation, claim } } }, and every task there carries where and refs, shown after the attempt.
import { MISSION } from './mission.js';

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
  // Intermediate and Advanced: the same task runner, with evidence and claim tasks and a citation (where, refs) under each explanation.
  undergrad: {
    tasks: [
      {
        id: 'u-guess', type: 'guess', q: 'New ocean crust is made at mid-ocean ridges. How thick is normal ocean crust?',
        options: ['About 1 km', 'About 7 km', 'About 35 km', 'About 100 km'], answer: 1,
        hint: 'It is much thinner than continental crust, which averages about 38 km.',
        explain: 'Rising mantle partly melts as the pressure drops. Normal ocean crust is 7.1 ± 0.8 km thick, and over plume-heated mantle it reaches 10.3 ± 1.7 km.',
        where: 'White et al. (1992), pp. 19,683–19,684', refs: ['white1992'],
        show: { focus: 'oceanic-crust', explode: 0.5 },
      },
      {
        id: 'u-evidence', type: 'evidence', items: ['u-vs-stop', 'u-vs-back', 'u-rho-jump'],
        choices: ['moho', 'lab', 'd410', 'd660', 'cmb', 'icb'],
        asks: {
          'u-vs-stop': { view: 'vs', q: 'This is S-wave speed. Pick the boundary where S waves stop.', answer: 'cmb', hint: 'A speed of 0 means liquid. Find where the colour turns dark.', explain: 'At 2,891 km the S-wave speed falls to 0. The outer core is liquid.' },
          'u-vs-back': { view: 'vs', q: 'Now pick the boundary where S waves come back.', answer: 'icb', hint: 'Look deeper, nearer the centre.', explain: 'S waves return at 3.50 km/s, so the inner core is solid. It grows as the liquid outer core freezes onto it.' },
          'u-rho-jump': { view: 'density', q: 'This is density. Pick the boundary with the biggest jump.', answer: 'cmb', hint: 'Find where the colour brightens most suddenly.', explain: 'Density jumps from 5.57 to 9.90 g/cm^3^ at 2,891 km, where rock meets liquid iron.' },
        },
        explain: 'Boundaries are found where wave speed or density changes suddenly.',
        where: 'PREM, Table I, p. 308; Song & Richards (1996), p. 221', refs: ['prem1981', 'song1996'],
      },
      {
        id: 'u-build', type: 'build',
        items: ['inner-core', 'outer-core', 'lower-mantle', 'transition-zone', 'upper-mantle', 'asthenosphere', 'lithospheric-mantle', 'continental-crust'],
        layers: ['inner-core', 'outer-core', 'lower-mantle', 'transition-zone', 'upper-mantle', 'asthenosphere', 'lithospheric-mantle', 'continental-crust'],
        explain: 'Deeper layers are denser, except the plate and the soft layer beneath it, which weigh about the same. Between 410 and 660 km, olivine gives way to its high-pressure forms wadsleyite and ringwoodite.',
        where: 'ak135, Table 3; PREM, Table I, p. 308; Pearson et al. (2014), p. 221', refs: ['ak1351995', 'prem1981', 'pearson2014'],
      },
      { id: 'u-quake', type: 'quake', items: ['explain'], explain: MISSION.steps.explain.explain, where: 'PREM, Table I, p. 308', refs: ['prem1981'] },
      {
        id: 'u-why', type: 'why', q: 'Under the oceans, the base of the plate is deeper under older sea floor. Why?',
        options: ['The plate cools as it ages, so it thickens', 'Old sea floor carries more water on top', 'Earthquakes push old plates down'], answer: 0,
        hint: 'Think about what happens to hot rock as it cools over millions of years.',
        explain: 'Where it has been measured, the base of the plate deepens as plates age and cool, from about 55 km at 25 million years to 82 km at 129 million years. Under old continents it reaches roughly 200 km.',
        where: 'Fischer et al. (2010), pp. 553, 565', refs: ['fischer2010'],
      },
      {
        id: 'u-memory', type: 'memory', q: 'Name each numbered boundary', items: ['moho', 'lab', 'd410', 'd660', 'cmb', 'icb'],
        explain: 'From the surface down, the Moho, the base of the plates (80 km in this model), the 410 and 660 km discontinuities, the core–mantle boundary at 2,891 km and the inner core boundary.',
        where: 'ak135, Table 3; PREM, Table I and footnote, pp. 300, 308', refs: ['ak1351995', 'prem1981'],
      },
    ],
  },
  postgrad: {
    tasks: [
      {
        id: 'a-claim', type: 'claim', items: ['a-water', 'a-slabs', 'a-plumes', 'a-piles'],
        pairs: {
          'a-water': { focus: 'transition-zone', observation: 'A ringwoodite inclusion in a Brazilian diamond carries at least 1.4–1.5 wt% H~2~O', claim: 'The transition zone holds water' },
          'a-slabs': { focus: 'd660', observation: 'More than 10 million P-wave travel times image slabs above 660 km or trapped at 660–1,000 km', claim: 'Sinking plates often stall at the base of the transition zone' },
          'a-plumes': { focus: 'lower-mantle', observation: 'Broad conduits of slow shear waves rise from near the core', claim: 'Plumes from the deep mantle are wide, not thin' },
          'a-piles': { focus: 'llsvp', observation: 'Two provinces of slow shear waves cover about 30% of the core–mantle boundary', claim: 'Dense thermochemical piles may sit at the base of the mantle' },
        },
        explain: 'Each claim rests on one kind of evidence. A diamond inclusion samples the rock directly, while travel times and wave speeds are read from earthquakes. A thin plume would need an implausible 1,500–2,000 °C excess to match the slow conduits.',
        where: 'Pearson et al. (2014), pp. 221–223; Fukao & Obayashi (2013), p. 5920; French & Romanowicz (2015), pp. 95–97; Garnero et al. (2016), pp. 481, 485',
        refs: ['pearson2014', 'fukao2013', 'french2015', 'garnero2016'],
      },
      {
        id: 'a-evidence', type: 'evidence', items: ['a-rho-410', 'a-rho-660', 'a-vs-stop'],
        choices: ['moho', 'lab', 'd410', 'd520', 'd660', 'cmb', 'icb'],
        asks: {
          'a-rho-410': { view: 'density', q: 'This is density. Pick the step at the top of the transition zone.', answer: 'd410', hint: 'The transition zone starts where olivine changes into its high-pressure forms.', explain: 'At 410 km olivine changes into its high-pressure forms, and density jumps from 3.54 to 3.72 g/cm^3^.' },
          'a-rho-660': { view: 'density', q: 'Now pick the step at its base.', answer: 'd660', hint: 'Sinking slabs often stall at this boundary.', explain: 'At 660 km ringwoodite breaks down into perovskite-structured (Mg,Fe)SiO~3~ and ferropericlase, and density jumps from 3.99 to 4.38 g/cm^3^.' },
          'a-vs-stop': { view: 'vs', q: 'This is S-wave speed. Pick the boundary where S waves stop.', answer: 'cmb', hint: 'A speed of 0 means liquid.', explain: 'At the core–mantle boundary P-wave speed drops from 13.717 to 8.065 km/s and S waves stop. The outer core is liquid.' },
        },
        explain: 'Seismic discontinuities mark where minerals change phase or where rock meets liquid metal.',
        where: 'PREM, Table I, p. 308; Pearson et al. (2014), p. 221; Frost (2008), p. 172', refs: ['prem1981', 'pearson2014', 'frost2008'],
      },
      { id: 'a-quake', type: 'quake', items: ['explain'], explain: MISSION.steps.explain.explain, where: 'PREM, Table I, p. 308', refs: ['prem1981'] },
      {
        id: 'a-why', type: 'why', q: 'Why might post-perovskite explain the D″ discontinuity?',
        options: ['It forms at the pressure and temperature found at that depth', 'It is a liquid that pools on the core', 'It is iron that has risen from the core'], answer: 0,
        hint: 'It was made in the lab. Under what conditions, and how deep are those found?',
        explain: 'Above 125 GPa and 2,500 K, about 2,700 km deep, perovskite turns into a 1.0–1.2% denser post-perovskite phase. It occurs at the depth of the D″ discontinuity and may explain it.',
        where: 'Murakami et al. (2004), Abstract, p. 855; p. 857', refs: ['murakami2004'],
      },
      {
        id: 'a-memory', type: 'memory', q: 'Name each numbered boundary', items: ['moho', 'lab', 'd410', 'd520', 'd660', 'cmb', 'icb'],
        explain: 'Inside the transition zone, wadsleyite turns into ringwoodite at about 520 km. Most reference models leave this boundary out, because it is a gradient about 25 km wide and is not seen everywhere.',
        where: 'Frost (2008), pp. 172, 174–175; ak135, Table 3; PREM, Table I, p. 308', refs: ['frost2008', 'ak1351995', 'prem1981'],
      },
    ],
  },
};
