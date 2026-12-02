import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shakeOffset } from '../src/ui/activities/fx.js';

test('a shake starts and ends at rest', () => {
  assert.equal(shakeOffset(0), 0);
  assert.equal(shakeOffset(0.5), 0);
  assert.equal(shakeOffset(0.7), 0);
});

test('a shake swings visibly but stays within 0.08', () => {
  let max = 0;
  for (let k = 0; k <= 50; k++) max = Math.max(max, Math.abs(shakeOffset(k / 100)));
  assert.ok(max <= 0.08, `max ${max}`);
  assert.ok(max > 0.04, `max ${max}`);
});
