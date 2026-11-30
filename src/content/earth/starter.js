// Beginner text: for someone who has never studied the Earth. The same cited facts as Normal (alevel.js), in plain words, five parts only.
import { part, q } from './part.js';

const P = (id, kind, title, text) => part('starter', id, kind, title, text);

export default {
  level: 'starter',
  parts: [
    P('crust', 'layer', 'Crust', {
      short: "The crust is the thin, hard, rocky outside of the Earth, the ground under your feet and under the sea. Under the oceans it is about 7 km thick. Under the land it is about 40 km thick on average (White et al. 1992; Mooney et al. 1998).",
      long: "From the surface to the centre of the Earth is 6,371 km (PREM). Next to that, the crust is very thin: about 7 km under the oceans and about 40 km under the land on average, up to about 70 km under Tibet (White et al. 1992, p. 19,683; Mooney et al. 1998, Plate 1, p. 733).",
      simplification: "all crust is drawn as one 35 km layer, shown about 4 times thicker than true scale so you can see it.",
      questions: [
        q("Is the crust thick?", "No. Compared with the 6,371 km to the centre of the Earth it is thin: about 7 km under the oceans and about 40 km under the land on average.", "White et al., p. 19,683; Mooney et al., Plate 1, p. 733; PREM, Table I, p. 308", 'white1992', 'mooney1998', 'prem1981'),
        q("Is the crust thicker under the sea or under the land?", "Under the land: about 40 km on average, against about 7 km under the oceans.", "White et al., p. 19,683; Mooney et al., Plate 1, p. 733", 'white1992', 'mooney1998'),
      ],
    }),
    P('mantle', 'layer', 'Mantle', {
      short: "Under the crust is the mantle, a very thick layer of hot rock that goes down to about 2,890 km, nearly halfway to the centre. It is solid, but over millions of years it slowly flows (PREM, Table I, p. 308; Garnero et al. 2016, p. 481).",
      long: "Earthquakes send out waves that travel through the Earth. One kind, the S wave, can only travel through solids, and S waves pass through the mantle: that is how we know it is solid (PREM, Table I, p. 308). Heat from the core below, and from natural radioactivity inside the rock, keeps the mantle moving very slowly (Garnero et al. 2016, p. 481).",
      simplification: "the top of the mantle, which moves with the crust as part of the plates, is drawn as part of this one layer.",
      questions: [
        q("Is the mantle liquid?", "No, it is solid rock: S waves, which cannot travel through liquid, pass through it. Over millions of years it still flows very slowly.", "PREM, Table I, p. 308; Garnero et al., p. 481", 'prem1981', 'garnero2016'),
        q("How deep does the mantle go?", "To about 2,890 km, nearly halfway to the centre of the Earth.", "PREM, Table I, p. 308", 'prem1981'),
      ],
    }),
    P('outer-core', 'layer', 'Outer core', {
      short: "Deeper still is the outer core, made of liquid metal, mostly iron and nickel. It lies from about 2,890 to 5,150 km down. As the liquid moves, it makes Earth’s magnetic field (PREM, Table I, p. 308; McDonough & Sun 1995, p. 223; Song & Richards 1996, p. 221).",
      long: "S waves, the earthquake waves that cannot travel through liquid, do not get through the outer core. That is how we know it is liquid (PREM, Table I, p. 308). It is mostly iron with some nickel (McDonough & Sun 1995, p. 223), and its movement keeps Earth’s magnetic field going (Song & Richards 1996, p. 221).",
      simplification: "drawn as one even layer of liquid metal.",
      questions: [
        q("How do we know the outer core is liquid?", "S waves from earthquakes cannot travel through liquid, and none get through the outer core.", "PREM, Table I, p. 308", 'prem1981'),
        q("What makes Earth’s magnetic field?", "The moving liquid metal in the outer core.", "Song & Richards, p. 221", 'song1996'),
      ],
    }),
    P('inner-core', 'layer', 'Inner core', {
      short: "At the very centre is the inner core, a solid ball of iron about 1,220 km from its middle to its edge. It is very hot, about 5,000–6,000 K, and it slowly grows as liquid metal freezes onto it (Song & Richards 1996, p. 221; Hirose et al. 2013, p. 658).",
      long: "S waves travel through the inner core again, so it is solid (PREM, Table I, p. 308). The core has been cooling since it formed, and as it cools, liquid iron from the outer core freezes onto the inner core, so it slowly grows (Song & Richards 1996, p. 221).",
      simplification: "drawn as a plain solid ball.",
      questions: [
        q("Is the centre of the Earth liquid or solid?", "Solid: S waves pass through the inner core, and they cannot cross a liquid.", "PREM, Table I, p. 308", 'prem1981'),
        q("Is the inner core growing?", "Yes, slowly, as liquid iron from the outer core freezes onto it.", "Song & Richards, p. 221", 'song1996'),
      ],
    }),
    P('cmb', 'boundary', 'Core–mantle boundary', {
      short: "About 2,890 km down, the rocky mantle meets the liquid metal core. Here the material changes the most, because the metal below is much heavier than the rock above (PREM, Table I, p. 308).",
      long: "Across this line the density (how heavy a block of the same size is) jumps from 5.6 to 9.9 g/cm^3^, the biggest jump inside the Earth. S waves travel through the rock above but stop at the liquid metal below (PREM, Table I, p. 308).",
      simplification: "drawn as a smooth sphere.",
      questions: [
        q("What meets at the core–mantle boundary?", "The rocky mantle above and the liquid metal core below.", "PREM, Table I, p. 308", 'prem1981'),
      ],
    }),
  ],
};
