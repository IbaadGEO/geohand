import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shakeOffset, shake, stopFx } from '../src/ui/activities/fx.js';

globalThis.requestAnimationFrame = (f) => setTimeout(f, 5);
const vec = (x, y, z) => ({ x, y, z, applyQuaternion: () => ({ x, y, z }) });
const stubScene = () => ({
  xf: {}, tint: null,
  restQuaternion: { invert() { return this; } },
  group: { position: { clone: () => ({ set: vec }) } },
  setPartXf(i, xf) { this.xf[i] = xf; }, snapPartXf() {},
  setTint(i, rgb, a) { this.tint = { i, a }; }, clearTint() { this.tint = null; },
});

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

test('a second shake on the same part cancels the first, and stopFx leaves no offset', async () => {
  const scene = stubScene(), base = { x: 1, y: 2, z: 0, s: 1 };
  let firstDone = false;
  const first = shake(scene, 0, base, false).then(() => (firstDone = true));
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(firstDone, false); // still swinging
  const second = shake(scene, 0, base, false);
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(firstDone, true); // the newer shake ended it long before its 0.5 s
  stopFx(scene);
  await second;
  assert.deepEqual(scene.xf[0], base); // back at its ring base, no offset
  assert.equal(scene.tint, null);
});
