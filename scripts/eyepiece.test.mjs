import test from 'node:test';
import assert from 'node:assert/strict';
import { scaleFor } from '../src/ui/eyepiece.js';

test('scale bar picks the first round length at least 56 px long', () => {
  assert.equal(scaleFor(0.1), 1000); // 1000 km = 100 px
  assert.equal(scaleFor(0.03), 2000); // 2000 km = 60 px
  assert.equal(scaleFor(1), 250); // zoomed far in
  assert.equal(scaleFor(0.001), 5000); // never past the largest step
});
