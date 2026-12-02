import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ringLayout } from '../src/ui/activities/apart.js';

const gap = (pts) => Math.min(...pts.flatMap((a, i) => pts.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z))));

test('parts keep at least 0.9 apart on both layouts', () => {
  for (const wide of [true, false])
    for (let n = 2; n <= 7; n++) assert.ok(gap(ringLayout(n, wide)) >= 0.9, `n=${n} wide=${wide}`);
});

test('narrow points all sit in the top half', () => {
  for (let n = 1; n <= 7; n++) for (const p of ringLayout(n, false)) assert.ok(p.y >= 0.4, `n=${n} y=${p.y}`);
});

test('six parts fit within radius 2.4', () => {
  for (const wide of [true, false]) {
    const pts = ringLayout(6, wide);
    assert.equal(pts.length, 6);
    for (const p of pts) assert.ok(Math.hypot(p.x, p.y, p.z) <= 2.4);
  }
});

test('each part is scaled to 0.55', () => {
  for (const p of ringLayout(4, true)) assert.equal(p.s, 0.55);
});
