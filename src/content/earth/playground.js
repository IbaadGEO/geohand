// Controls for the Earth playground: sliders the learner moves, and the card each range of a slider shows.
// Every card is a "what if" tied to a real example or a stated relationship, with its source. If a claim had no source, it was left out.
// A band covers values below its `below` edge (an edge belongs to the band above); the last band is open (Infinity).
// The band holding today's value has title null, so no card shows at today's value. `effect: 'freeze'` marks the band where the liquid core freezes.
// kind 'change': a change from today in K (today at 0). kind 'stops': named steps (`stops`, from min upwards), used where no source gives a threshold in kelvin.
// `drives` names what the scene animates: the shock, the core's flow, mantle convection, the Earth's spin or the crust's thickness.
export const EARTHQUAKE = 'earthquake'; // pseudo part id, always offered first
export const WHOLE_EARTH = 'whole-earth'; // pseudo part id for the whole planet, offered second

const USGS_SIZE = 'USGS, Earthquake Magnitude, Energy Release, and Shaking Intensity';
const USGS_DEPTH = 'USGS, Determining the Depth of an Earthquake';
const CRUST51 = 'Mooney et al. (1998), CRUST 5.1, Plate 1 caption, p. 733';
const today = (below) => ({ below, title: null });

export const CONTROLS = {
  'quake-magnitude': {
    label: 'Magnitude', parts: [EARTHQUAKE], kind: 'absolute', drives: 'shock-magnitude', unit: 'M',
    min: 4, max: 9.5, step: 0.1, real: null,
    note: 'The shock on the model is drawn larger than life so you can see it.',
    bands: [
      {
        below: 6, title: 'Moderate',
        text: 'The USGS calls a magnitude 5.3 a moderate earthquake. How hard the ground shakes depends mostly on how far you are from the fault that broke.',
        example: 'A magnitude 5.3', where: `${USGS_SIZE}, Magnitude and Intensity sections`, refs: ['usgsMagnitude'],
      },
      {
        below: 7, title: 'Strong',
        text: 'A magnitude 6.3 counts as a strong earthquake. Each whole step up the scale releases about 32 times more energy, so a 6 releases about 32 times the energy of a 5.',
        example: 'A magnitude 6.3', where: `${USGS_SIZE}, Magnitude and Energy Release sections`, refs: ['usgsMagnitude'],
      },
      {
        below: 9, title: 'Huge energy',
        text: 'Two whole steps up means about 32 × 32 times more energy, roughly a thousand times. A magnitude 8 releases roughly a thousand times the energy of a 6.',
        example: 'Magnitude 8 against magnitude 6', where: `${USGS_SIZE}, Energy Release section`, refs: ['usgsMagnitude'],
      },
      {
        below: Infinity, title: 'Near the record',
        text: 'The largest earthquake ever recorded by instruments was magnitude 9.5, in Chile in 1960. All the earthquakes of the past 110 years or so added together would only make about a magnitude 9.95.',
        example: 'Chile, 1960', where: `USGS event page, M 9.5 1960 Great Chilean Earthquake; ${USGS_SIZE}, What Would it Take section`, refs: ['usgsChile1960', 'usgsMagnitude'],
      },
    ],
  },
  'quake-depth': {
    label: 'Depth', parts: [EARTHQUAKE], kind: 'absolute', drives: 'shock-depth', unit: 'km',
    min: 0, max: 700, step: 10, real: null,
    bands: [
      {
        below: 70, title: 'Shallow',
        text: 'Earthquakes from 0 to 70 km deep are called shallow. Shallow ones usually shake the surface harder, which is why the 1994 Northridge earthquake shook more than the slightly larger but deeper Nisqually earthquake.',
        example: 'Northridge, 1994', where: `${USGS_DEPTH}; ${USGS_SIZE}, Examples section`, refs: ['usgsDepth', 'usgsMagnitude'],
      },
      {
        below: 300, title: 'Intermediate',
        text: 'Earthquakes from 70 to 300 km deep are called intermediate. That is deeper than where two plates grind against each other at a subduction zone, which is only active down to about 60 km.',
        example: 'Below the plate boundary', where: `${USGS_DEPTH}; USGS FAQ, At what depth do earthquakes occur`, refs: ['usgsDepth', 'usgsDepthFaq'],
      },
      {
        below: Infinity, title: 'Deep',
        text: 'Earthquakes from 300 to about 700 km deep are called deep. Sinking ocean plates stay cold enough inside to remain brittle this far down, so they can still break, for example beneath Japan and Tonga.',
        example: 'Beneath Japan and Tonga', where: `${USGS_DEPTH}; USGS FAQ, At what depth do earthquakes occur`, refs: ['usgsDepth', 'usgsDepthFaq'],
      },
    ],
  },
  'outer-core-temp': {
    label: 'Outer core temperature', parts: ['outer-core'], kind: 'stops', drives: 'flow', unit: '',
    stops: ['Frozen', 'Much cooler', 'Cooler', 'Today', 'Hotter', 'Much hotter'],
    min: -3, max: 2, step: 1,
    real: {
      value: 0, text: 'Today the outer core is liquid iron, about 4,050 K at its top and about 5,440 K at its base. Pure iron would melt at about 6,230 K down there, but the core’s iron is mixed with lighter elements, so it melts lower.',
      where: 'Anzellini et al. (2013), Abstract, p. 464 and p. 466; Hirose et al. (2013), Table 2, p. 675 and Summary points, p. 682', refs: ['anzellini2013', 'hirose2013'],
    },
    bands: [
      {
        below: -2.5, title: 'Frozen solid', effect: 'freeze',
        text: 'If the core cooled until it froze, no liquid iron would be left to flow and make a magnetic field. Mars shows what that looks like. Its core stopped making a field about 4 billion years ago, and the magnetised crust left behind lines up with its ancient, cratered highlands.',
        example: 'Mars', where: 'Acuña et al. (1999), Abstract, p. 790', refs: ['acuna1999'],
      },
      {
        below: -0.5, title: 'Inner core grows',
        text: 'The bottom of the outer core sits close to the melting point of iron. Cooler, more of the liquid would freeze onto the solid inner core, so the inner core would grow.',
        example: 'Iron freezing at the inner core', where: 'Anzellini et al. (2013), Abstract, p. 464; Hirose et al. (2013), p. 658', refs: ['anzellini2013', 'hirose2013'],
      },
      today(0.5),
      {
        below: Infinity, title: 'Inner core melts back',
        text: 'The boundary between the inner and outer core sits close to the melting point of iron. Hotter, the solid inner core would start to melt back into the liquid around it.',
        example: 'Iron melting at the inner core', where: 'Anzellini et al. (2013), Abstract, p. 464', refs: ['anzellini2013'],
      },
    ],
  },
  'mantle-temp': {
    label: 'Mantle temperature', parts: ['mantle', 'upper-mantle', 'transition-zone', 'lower-mantle'], kind: 'change', drives: 'convect', unit: 'K',
    min: -300, max: 300, step: 25,
    real: {
      value: 0, text: 'Today the mantle’s potential temperature, a standard way of comparing how hot its rock is, is about 1,350 °C.',
      where: 'Herzberg et al. (2010), Abstract, p. 79', refs: ['herzberg2010'],
    },
    bands: [
      today(150),
      {
        below: Infinity, title: 'Like the early Earth',
        text: 'About 2.5 to 3 billion years ago the mantle was about 150 to 250 °C hotter than today. Lavas from that time called komatiites point to even hotter plumes of rock rising from below.',
        example: 'The Earth 2.5 to 3 billion years ago', where: 'Herzberg et al. (2010), Abstract, p. 79', refs: ['herzberg2010'],
      },
    ],
  },
  'day-length': {
    label: 'Length of a day', parts: [WHOLE_EARTH], kind: 'absolute', drives: 'spin', unit: 'hours',
    min: 18, max: 30, step: 0.5,
    real: {
      value: 24, text: 'Today the Earth turns once every 24 hours, and the day is very slowly getting longer.',
      where: 'Stephenson et al. (2016), Abstract', refs: ['stephenson2016'],
    },
    bands: [
      {
        below: 23, title: 'Like 620 million years ago',
        text: 'About 620 million years ago a day lasted about 21.9 hours, so a year held about 400 days. We know this from layers of sand and mud laid down by the tides in South Australia.',
        example: 'Tidal layers in South Australia', where: 'Williams (2000), Abstract and Conclusions', refs: ['williams2000'],
      },
      today(25),
      {
        below: Infinity, title: 'Where the Earth is heading',
        text: 'The Earth is slowing down. Over the past 2,700 years the day has grown longer by about 1.8 thousandths of a second each century on average, so longer days lie far in the future.',
        example: 'Eclipse records since 720 BC', where: 'Stephenson et al. (2016), Abstract', refs: ['stephenson2016'],
      },
    ],
  },
  'crust-thickness': {
    label: 'Continental crust thickness', parts: ['crust', 'continental-crust'], kind: 'absolute', drives: 'thickness', unit: 'km',
    min: 15, max: 75, step: 5,
    note: 'The change is drawn larger than life so you can see it.',
    real: {
      value: 40, text: 'Today continental crust is about 40 km thick on average.',
      where: CRUST51, refs: ['mooney1998'],
    },
    bands: [
      {
        below: 30, title: 'Stretched thin',
        text: 'Where a continent is pulled apart its crust thins. Stretched crust averages about 30 km, and in places it is only about 20 km thick.',
        example: 'Stretched continental crust', where: `Christensen & Mooney (1995), p. 9761; ${CRUST51}`, refs: ['christensen1995', 'mooney1998'],
      },
      today(45),
      {
        below: 60, title: 'Mountain belt',
        text: 'Under mountain belts the crust is thicker than average, about 46 km.',
        example: 'Mountain belts', where: 'Christensen & Mooney (1995), p. 9761', refs: ['christensen1995'],
      },
      {
        below: Infinity, title: 'Like Tibet',
        text: 'Under the Tibetan Plateau the crust reaches about 70 km, and seismic surveys there have measured 72 km. No crust in the CRUST 5.1 model is thicker.',
        example: 'The Tibetan Plateau', where: `${CRUST51}; Christensen & Mooney (1995), p. 9764`, refs: ['mooney1998', 'christensen1995'],
      },
    ],
  },
};

/** Band for a slider value: the first whose edge is above it, or null when the control has no bands. */
export const bandFor = (control, value) => control.bands.find((b) => value < b.below) || null;

/** Control ids offered for a part, in file order. */
export const controlsFor = (partId) => Object.keys(CONTROLS).filter((id) => CONTROLS[id].parts.includes(partId));

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
/** How fast a control makes its part move compared with today (1): 0 when the liquid core is frozen. */
export function rateFor(control, value) {
  if (control.drives === 'flow') return bandFor(control, value)?.effect === 'freeze' ? 0 : clamp(1 + value * 0.35, 0, 3);
  if (control.drives === 'convect') return clamp(1 + value / 300, 0.1, 3);
  if (control.drives === 'spin') return control.real.value / value; // turns faster when the day is shorter
  if (control.drives === 'thickness') return value / control.real.value;
  return 1;
}
/** How much warmer (up to 1) or cooler (down to -1) than today a control makes its part look. */
export const heatFor = (control, value) => clamp(value / Math.max(Math.abs(control.min), Math.abs(control.max)), -1, 1);
