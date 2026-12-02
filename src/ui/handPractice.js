// Hand practice, after choosing the camera: one hand move at a time, each confirmed by what the tracker sees before the next.
// want: the shape main.js reports (activeKey) while the move is being made, so the card can say when the shape is right.
export const PRACTICE = [
  { id: 'see', icon: '✋', title: 'Show your hand', text: 'Hold one hand up in front of the camera with your fingers open.', done: 'GeoHand can see your hand.', want: 'MOVE' },
  { id: 'turn', icon: '✋', title: 'Turn the Earth', text: 'Keep your hand open and move it slowly. The Earth turns with it.', done: 'You turned the Earth.', want: 'MOVE' },
  { id: 'peace', icon: '✌️', title: 'Next layer', text: 'Make a peace sign and hold it still until the ring fills.', done: 'That picked the next layer. Use it to step through layers and lessons.', want: 'PEACE' },
  { id: 'pull', icon: '🙌', title: 'Open the Earth', text: 'Raise both open hands close together, then pull them apart.', done: 'The Earth is open, so you can see every layer.', want: 'TWO' },
  { id: 'point', icon: '☝️', title: 'Pick a part', text: 'Point one finger at any layer and hold still until the ring fills.', done: 'You picked a part. Pointing and holding also presses buttons.', want: 'POINT' },
  { id: 'zoom', icon: '🤜🤛', title: 'Zoom', text: 'Make two fists and move them apart to zoom in, or together to zoom out.', done: 'You zoomed in on the Earth.', want: 'ZOOM' },
  { id: 'reset', icon: '☝️', title: 'Put it back together', text: 'Point at the Put Earth back together button and hold.', done: 'The Earth is back together.', want: 'POINT' },
];

const SEE_S = 0.8; // a hand in view this long counts as seen
const TURN_RAD = 0.6; // how far they turn the Earth with an open hand
const OPEN = 0.85; // how far open counts as pulled apart
const ZOOM_BY = 0.25; // change in scale that counts as a zoom
const OK_S = 1.8; // the "done" message stays this long before the next move

const SHAPES = { MOVE: 'an open hand', PEACE: 'a peace sign', POINT: 'a pointing finger', TWO: 'two open hands', ZOOM: 'two fists' };
/** What the tracker sees, in words: hands in view and the shape main.js reports. */
export function seenText(hands, key) {
  if (!hands) return 'No hand in view yet';
  if (SHAPES[key]) return `GeoHand sees ${SHAPES[key]}`;
  return hands > 1 ? 'GeoHand sees two hands' : 'GeoHand sees your hand';
}

export function createPractice() {
  let i = 0, okAt = -1, acc = 0, start = null, sawTwo = false;
  return {
    /** The current move, or null once every move is done. */
    get step() {
      return PRACTICE[i] || null;
    },
    get index() {
      return i;
    },
    /** True while the current move's "done" message shows. */
    get passed() {
      return okAt >= 0;
    },
    /** 0..1 for the moves that build up: seeing the hand, turning. */
    get progress() {
      const id = PRACTICE[i]?.id;
      return id === 'see' ? Math.min(1, acc / SEE_S) : id === 'turn' ? Math.min(1, acc / TURN_RAD) : 0;
    },
    /** hands: in view. key: the shape main.js reports. dRot: radians turned by the person this frame. fired: a held shape that fired.
     *  picks, resets: running counts of parts picked and model resets. Returns 'ok' when a move is done, 'next' when the next one starts. */
    tick({ hands = 0, key = '', dRot = 0, dt = 0, fired = null, explode = 0, scale = 1, picks = 0, resets = 0, t = 0 }) {
      const s = PRACTICE[i];
      if (!s) return null;
      if (okAt >= 0) {
        if (t - okAt < OK_S) return null;
        [i, okAt, acc, start, sawTwo] = [i + 1, -1, 0, null, false];
        return 'next';
      }
      start ||= { scale, picks, resets };
      let done = false;
      if (s.id === 'see') done = (acc = hands ? acc + dt : 0) >= SEE_S;
      else if (s.id === 'turn') done = (acc += key === 'MOVE' ? Math.abs(dRot) : 0) >= TURN_RAD;
      else if (s.id === 'peace') done = fired === 'PEACE';
      else if (s.id === 'pull') done = (sawTwo ||= key === 'TWO') && explode >= OPEN;
      else if (s.id === 'point') done = picks > start.picks && key === 'POINT';
      else if (s.id === 'zoom') done = key === 'ZOOM' && Math.abs(scale - start.scale) >= ZOOM_BY;
      else if (s.id === 'reset') done = resets > start.resets;
      if (!done) return null;
      okAt = t;
      return 'ok';
    },
    skip() {
      i = PRACTICE.length;
    },
  };
}
