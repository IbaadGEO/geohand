import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ringLayout, SIZE } from '../src/ui/activities/apart.js';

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

test('every part shows at the same size and neighbours never overlap', () => {
  const radii = [0.39, 0.86, 1.06, 1.5, 1.56, 1.6]; // inner core (tiny) to crust (large), model units
  for (const wide of [true, false])
    for (const n of [4, 6]) {
      const pts = ringLayout(n, wide, radii.slice(-n));
      const shown = pts.map((p, k) => p.s * radii.slice(-n)[k]);
      for (const r of shown) assert.ok(Math.abs(r - SIZE) < 1e-9);
      for (let k = 1; k < n; k++) {
        const a = pts[k - 1], b = pts[k];
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= shown[k - 1] + shown[k] + 0.05, `n=${n} wide=${wide} k=${k}`);
      }
      if (wide) assert.ok(Math.hypot(pts[0].x - pts[n - 1].x, pts[0].y - pts[n - 1].y) >= 2 * SIZE + 0.05); // the ring closes
    }
});

test('eight parts on the phone arc shrink so neighbours never touch; six keep the full size', async () => {
  const { ringLayout, SIZE } = await import('../src/ui/activities/apart.js');
  for (const n of [6, 8]) {
    const pts = ringLayout(n, false);
    const size = pts[0].s * 1.6; // s is size over the radius (KM(0) = 1.6 here)
    for (let k = 1; k < n; k++) assert.ok(Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y) > 2 * size, `${n}: ${k}`);
    if (n === 6) assert.equal(+size.toFixed(6), SIZE);
  }
});
