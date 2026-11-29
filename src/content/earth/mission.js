// First mission: how can an earthquake show that part of Earth is liquid? Every claim restates PREM, Table I, p. 308,
// which the app already cites for the outer core and the earthquake view.
const WHERE = 'PREM, Table I, p. 308';

export const MISSION = {
  title: 'Earthquake waves',
  target: 'cmb', // the boundary the learner finds (a part at every level)
  below: 'outer-core', // the layer it reveals
  steps: {
    predict: {
      text: 'Earthquakes send waves through the Earth. One kind, S waves, cannot travel through liquid. Which layer stops them?',
      options: [['crust', 'The crust'], ['mantle', 'The mantle'], ['outer-core', 'The outer core'], ['inner-core', 'The inner core']],
    },
    open: {
      hands: 'Open the Earth. Open both hands and pull them apart, or point at the Earth and hold.',
      mouse: 'Open the Earth. Press Pull it apart or the space bar.',
    },
    find: {
      hands: 'Find the core–mantle boundary, where rock meets metal. Point at it and hold.',
      mouse: 'Find the core–mantle boundary, where rock meets metal. Click it.',
      found: 'Found it. The core–mantle boundary is 2,891 km down. The outer core below it is pulled aside.',
      shown: 'Here it is. The core–mantle boundary is 2,891 km down. The outer core below it is pulled aside.',
    },
    evidence: {
      text: 'These are waves from an earthquake at the top (paths calculated from PREM, Dziewonski & Anderson 1981, Abstract, p. 297). Amber P waves cross the outer core. Blue S waves stop at its top.',
    },
    explain: {
      q: 'What does that tell us about the outer core?',
      options: ['It is liquid', 'It is hotter than the mantle', 'It is denser than the mantle'],
      answer: 0,
      explain: 'It is liquid. S waves cannot cross a liquid, and none get through the outer core. P waves can. The density does jump here, from 5.57 to 9.90 g/cm^3^, but that is not what stops S waves.',
      where: WHERE,
      refs: ['prem1981'],
    },
  },
};

/** The steps in order; each waits for the learner. */
export const MISSION_STEPS = ['predict', 'open', 'find', 'evidence', 'explain', 'done'];

/** Feedback on the learner's prediction once they have seen the evidence. */
export function predictionNote(predicted, names) {
  if (predicted === MISSION.below) return 'You guessed the outer core. Correct.';
  return `You guessed ${names[predicted] ? names[predicted].toLowerCase() : 'another layer'}. The waves point to the outer core.`;
}
