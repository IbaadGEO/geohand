import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE_STEPS, CARD_TIP, placeBubble, arrowPath } from '../src/ui/guide.js';

const inside = (p, b, vw, vh) => p.x >= 0 && p.y >= 0 && p.x + b.width <= vw && p.y + b.height <= vh;

test('the bubble sits beside the control with room for the arrow, and stays on screen', () => {
  const b = { width: 300, height: 150 };
  // a panel control on the left of a desktop screen: bubble to its right
  const p = placeBubble({ left: 30, top: 200, width: 250, height: 40 }, b, 1440, 900);
  assert.equal(p.side, 'right');
  assert.ok(p.x >= 280 + 40 && inside(p, b, 1440, 900));
  // the toolbar in the top right corner: no room right or above, so left
  assert.equal(placeBubble({ left: 1250, top: 16, width: 175, height: 42 }, b, 1440, 900).side, 'left');
  // a full-width control on a phone: below or above, never off screen
  for (const top of [60, 700]) {
    const q = placeBubble({ left: 8, top, width: 386, height: 44 }, { width: 386, height: 150 }, 402, 874);
    assert.ok(q.side === 'below' || q.side === 'above');
    assert.ok(inside(q, { width: 386, height: 150 }, 402, 874));
  }
  // a target taller than the room on either side still gives an on-screen bubble
  const tall = placeBubble({ left: 8, top: 300, width: 386, height: 560 }, { width: 386, height: 150 }, 402, 874);
  assert.ok(inside(tall, { width: 386, height: 150 }, 402, 874));
});

test('the arrow runs from the bubble edge to just outside the control', () => {
  const d = arrowPath('right', { left: 332, top: 150, width: 300, height: 150 }, { left: 30, top: 200, width: 250, height: 40 });
  assert.match(d, /^M332 220 Q\S+ \S+ 286 220$/);
});

test('guide copy follows the house style', () => {
  assert.equal(GUIDE_STEPS.at(-1).target, 'earth'); // ends by handing over to the person
  for (const s of GUIDE_STEPS) {
    for (const t of [s.title, ...[s.text].flat()]) {
      assert.doesNotMatch(t, /[:;]/, t);
      assert.doesNotMatch(t, /mission/i, t);
      assert.ok(t.length <= 110, t);
    }
  }
});

test('a picked part pulses three times, once with reduced motion, then stops', async () => {
  const { flashAt } = await import('../src/scene.js');
  assert.equal(flashAt(0), 0);
  assert.equal(flashAt(0.3), 1); // peak of the first flash
  assert.ok(flashAt(0.9) > 0.99); // peak of the second
  assert.ok(flashAt(1.5) > 0.99); // peak of the third
  assert.equal(flashAt(1.9), 0);
  assert.equal(flashAt(0.9, true), 0); // reduced motion: only the first
  assert.equal(flashAt(-1), 0);
});

test('card tip follows the copy rules', () => {
  for (const s of [CARD_TIP.title, CARD_TIP.text]) {
    assert.doesNotMatch(s, /[:;]|mission/i);
    assert.ok(s.length <= 110);
  }
});
