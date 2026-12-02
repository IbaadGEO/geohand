import test from 'node:test';
import assert from 'node:assert/strict';
import { createPractice, seenText, PRACTICE } from '../src/ui/handPractice.js';

// advance past the "done" message to the next move
const next = (p, t) => assert.equal(p.tick({ t: t + 2 }), 'next');

test('each move must be done, in order, before the next', () => {
  const p = createPractice();
  assert.deepEqual(PRACTICE.map((s) => s.id), ['see', 'turn', 'peace', 'pull', 'point', 'zoom', 'reset']);
  // see: a hand in view long enough, a gap restarts it
  p.tick({ hands: 1, dt: 0.5 });
  p.tick({ hands: 0, dt: 0.1 });
  assert.equal(p.tick({ hands: 1, dt: 0.5 }), null);
  assert.equal(p.tick({ hands: 1, dt: 0.4, t: 1 }), 'ok');
  assert.equal(p.passed, true);
  assert.equal(p.tick({ t: 2 }), null); // the message stays a moment
  next(p, 1);
  // turn: only turning with an open hand counts
  p.tick({ key: 'POINT', dRot: 1 });
  assert.equal(p.step.id, 'turn');
  p.tick({ key: 'MOVE', dRot: 0.4 });
  assert.equal(p.tick({ key: 'MOVE', dRot: -0.3, t: 5 }), 'ok');
  next(p, 5);
  // peace: the held shape must fire
  assert.equal(p.tick({ key: 'PEACE' }), null);
  assert.equal(p.tick({ fired: 'PEACE', t: 8 }), 'ok');
  next(p, 8);
  // pull: open by pulling two hands, not by another way
  assert.equal(p.tick({ explode: 1 }), null);
  assert.equal(p.tick({ key: 'TWO', explode: 0.5 }), null);
  assert.equal(p.tick({ key: 'TWO', explode: 0.9, t: 11 }), 'ok');
  next(p, 11);
  // point: a new pick while pointing
  p.tick({ picks: 3 });
  assert.equal(p.tick({ picks: 4, key: '' }), null); // a click, not a point
  assert.equal(p.tick({ picks: 5, key: 'POINT', t: 14 }), 'ok');
  next(p, 14);
  // zoom: two fists change the scale enough
  p.tick({ scale: 1 });
  assert.equal(p.tick({ key: 'MOVE', scale: 1.5 }), null);
  assert.equal(p.tick({ key: 'ZOOM', scale: 1.1 }), null);
  assert.equal(p.tick({ key: 'ZOOM', scale: 0.7, t: 17 }), 'ok');
  next(p, 17);
  // reset: the button was pressed
  p.tick({ resets: 2 });
  assert.equal(p.tick({ resets: 3, t: 20 }), 'ok');
  next(p, 20);
  assert.equal(p.step, null);
  assert.equal(p.tick({ t: 30 }), null);
});

test('skipping ends the practice at once', () => {
  const p = createPractice();
  p.skip();
  assert.equal(p.step, null);
});

test('the card says what the camera sees', () => {
  assert.equal(seenText(0, ''), 'No hand in view yet');
  assert.equal(seenText(1, 'PEACE'), 'GeoHand sees a peace sign');
  assert.equal(seenText(1, ''), 'GeoHand sees your hand');
  assert.equal(seenText(2, ''), 'GeoHand sees two hands');
});
