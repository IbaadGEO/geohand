import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forTouch } from '../src/touch.js';

test('mouse wording becomes touch wording', () => {
  assert.equal(forTouch('Click any part to see what it is about.'), 'Tap any part to see what it is about.');
  assert.equal(forTouch('Press Pull it apart, or the space bar. Each layer is named.'), 'Press Pull it apart. Each layer is named.');
  assert.equal(forTouch('Open the Earth. Press Pull it apart or the space bar.'), 'Open the Earth. Press Pull it apart.');
  assert.equal(forTouch('Find the boundary. Click it.'), 'Find the boundary. Tap it.');
  assert.equal(forTouch('Drag the background. Turn the Earth. Scroll to zoom.'), 'Drag the background. Turn the Earth.');
  assert.equal(forTouch('Use the mouse'), 'Use touch');
  assert.equal(forTouch('Mouse controls'), 'Touch controls');
  assert.equal(forTouch('with your hands or a mouse.'), 'with your hands or touch.');
  assert.equal(forTouch('Drag the Earth to turn it.'), 'Drag the Earth to turn it.');
});
