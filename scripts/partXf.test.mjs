import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyXf, easeXf } from '../src/partXf.js';

test('applyXf scales about the origin, then offsets', () => {
  assert.deepEqual(applyXf([1, 0, 0], { x: 0, y: 1, z: 0, s: 0.5 }), [0.5, 1, 0]);
});

test('easeXf moves toward the target and settles', () => {
  const target = { x: 1.2, y: -0.4, z: 0.3, s: 0.6 };
  let cur = { x: 0, y: 0, z: 0, s: 1 };
  const one = easeXf(cur, target, 1 / 60);
  assert.ok(one.x > 0 && one.x < target.x && one.s < 1 && one.s > target.s);
  for (let i = 0; i < 180; i++) cur = easeXf(cur, target, 1 / 60);
  for (const k of ['x', 'y', 'z', 's']) assert.ok(Math.abs(cur[k] - target[k]) < 1e-3, k);
});
