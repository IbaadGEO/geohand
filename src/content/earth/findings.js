// Key findings of each reference, in plain words, for the written answers (api/_lib/answer.js). Not shown in the app.
// Drafted from each paper's abstract. `where: null` means drafted from general knowledge of the paper, with no locator yet.
// Owner checks each against the paper, then sets checked on the reference in docs/values-to-check.md style.
const f = (text, where = null) => ({ text, where });

export const FINDINGS = {
  prem1981: [
    f('PREM is a single average model of the whole Earth: density, seismic wave speeds, pressure and other properties at every depth.'),
    f('It was fitted to several kinds of data at once: travel times of earthquake waves, surface waves and the free oscillations of the whole Earth.'),
    f('In PREM the outer core does not carry shear waves, because it is liquid, and the inner core does, because it is solid.'),
    f('PREM lets wave speeds in the upper mantle depend slightly on direction, and it includes how much the waves lose energy as they travel.'),
  ],
  ak1351995: [
    f('ak135 is a reference model of seismic wave speed with depth, built to fit the travel times of many kinds of earthquake waves recorded worldwide.', 'Summary, p. 108'),
    f('It fits the travel times better than the older iasp91 and sp6 models, though the wave speeds differ only a little from them, mostly near the inner core boundary.', 'Summary, p. 108'),
    f('Testing 5,000 nearby models showed that the mantle is well resolved except at its base, and that ak135 represents the core well.', 'Summary, p. 108'),
  ],
  white1992: [
    f('Seismic surveys show that normal oceanic crust is about 7.1 ± 0.8 km thick, within bounds of 5.0 to 8.5 km, away from fracture zones and hotspots.', 'Abstract, p. 19,683'),
    f('Where spreading ridges sit over hotter mantle near plumes, the crust is thicker, about 10 km, because hotter rising mantle melts more.', 'Abstract, p. 19,683'),
    f('Above the centres of mantle plumes the crust reaches about 18 to 20 km.', 'Abstract, p. 19,683'),
    f('Very slow spreading ridges make unusually thin crust, because the rising mantle cools and melts less.', 'Abstract, p. 19,683'),
  ],
  mooney1998: [
    f('CRUST 5.1 is a global model of the crust in 5° × 5° tiles, built from seismic surveys published between 1948 and 1995.', 'Abstract, p. 727'),
    f('Each tile describes ice, water, soft and hard sediments, upper, middle and lower crust, and the uppermost mantle.', 'Abstract, p. 727'),
    f('The model was used to correct surface wave maps for the effect of the crust, which sharpened the picture of the mantle beneath old continents.', 'Abstract, p. 727'),
  ],
  christensen1995: [
    f('The continental crust averages 41.1 km thick worldwide, 10 to 20% more than earlier estimates.', 'Abstract, p. 9761'),
    f('Thickness depends on the setting: stretched crust averages 30.5 km and mountain belts 46.3 km.', 'Abstract, p. 9761'),
    f('Seismic waves (P waves) travel at about 6.45 km/s on average in the crust and about 8.09 km/s just below it.', 'Abstract, p. 9761'),
    f('The lower continental crust is chemically like gabbro, a dark, iron-rich rock, and the crust averages 2,830 kg/m³ in density and 61.8% silica.', 'Abstract, p. 9761'),
  ],
  rudnick2003: [
    f('Overall, the continental crust has the composition of andesite, a rock between granite and basalt.'),
    f('The upper crust is richer in silica, like granite, while the lower crust is more like basalt.'),
  ],
  davies2010: [
    f('The Earth loses about 47 ± 2 TW of heat through its surface, a little more than earlier estimates.', 'Abstract, p. 5'),
    f('The estimate uses 38,347 heat flow measurements and corrects young ocean floor, where seawater circulating through the rock carries heat away unmeasured.', 'Abstract, p. 5'),
  ],
  mcdonough1995: [
    f('The paper estimates the make-up of the whole Earth, the primitive mantle (pyrolite) and the core, by comparing Earth rocks with meteorites.'),
    f('The core is mostly iron with some nickel, plus a share of lighter elements.'),
  ],
  fukao2013: [
    f('A new picture of the mantle, from over 10 million travel times, shows sinking plates around the Pacific at different stages.', 'Abstract, p. 5920'),
    f('Some plates lie flat above the 660 km boundary, some push through it, some are held just below it at 660 to 1,000 km, and some sink deep into the lower mantle.', 'Abstract, p. 5920'),
    f('Most plates are found either flat above 660 km or held just below it, which suggests those two stages are the more stable ones.', 'Abstract, p. 5920'),
  ],
  french2015: [
    f('Whole-mantle seismic imaging shows broad, roughly vertical columns of slow rock under many major hotspots, such as Hawaii.', 'Abstract, p. 95'),
    f('These columns are much wider than classic thin plume tails, suggesting they last a long time and may differ in composition as well as temperature.', 'Abstract, p. 95'),
  ],
  garnero2016: [
    f('Two continent-sized regions of low seismic wave speed sit at the base of the mantle, one under Africa and one under the Pacific.'),
    f('Whether they are just hotter than their surroundings or also different in composition is still debated.'),
    f('Thin patches of extremely low wave speed, called ultra-low velocity zones, are found at the very bottom of the mantle, often near the edges of these regions.'),
  ],
  hirose2013: [
    f('What the core is made of, and its exact state, are still largely uncertain.', 'Abstract, p. 657'),
    f('Experiments on iron and iron alloys at inner core pressures and temperatures, with theory, are improving what we know about the inner core crystals, the outer core make-up, its temperature and how it has changed over time.', 'Abstract, p. 657'),
  ],
  song1996: [
    f('Earthquake waves crossing the inner core changed their travel times slightly but steadily over about 30 years.', 'p. 221'),
    f('The best explanation was that the inner core turns slightly relative to the rest of the Earth, moving the direction in which waves travel fastest.', 'p. 221'),
  ],
  yang2023: [
    f('The inner core\'s turning relative to the mantle varies over decades rather than staying steady.'),
    f('Around 2009 the inner core appears to have nearly stopped turning relative to the mantle, which fits a back-and-forth swing lasting several decades.'),
  ],
  ishii2002: [
    f('There is evidence for an innermost inner core about 300 km in radius, the first new shell of the Earth found since the inner core in 1936.', 'Abstract, p. 14026'),
    f('In the innermost inner core, waves are slowest at about 45° from east–west, while in the rest of the inner core they are slowest east–west.', 'Abstract, p. 14026'),
    f('This difference may record an early stage in how the inner core grew.', 'Abstract, p. 14026'),
  ],
  deuss2014: [
    f('Waves travel faster through the inner core from pole to pole than across the equator.', 'Abstract, p. 103'),
    f('The top 60 to 80 km of the inner core shows no such direction effect, and evidence for an innermost inner core is weaker than for this.', 'Abstract, p. 103'),
    f('The direction effect most likely comes from lined-up iron crystals.', 'Abstract, p. 103'),
    f('The western half of the inner core differs from the eastern half, and no single explanation yet accounts for all of it.', 'Abstract, p. 103'),
  ],
};
