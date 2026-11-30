import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Lesson } from '../src/lesson.js';
import { LESSONS } from '../src/content/earth/lessons.js';
import { EARTH } from '../src/content/earth/index.js';
import { REFS } from '../src/content/references.js';
import { checkContent } from '../src/content/check.js';

test('next and back stop at the ends', () => {
  const L = new Lesson([{ focus: 'crust' }, { focus: 'mantle' }, { focus: 'cmb' }]);
  assert.equal(L.back(), false);
  assert.equal(L.i, 0);
  assert.equal(L.next(), true);
  assert.equal(L.step.focus, 'mantle');
  L.next();
  assert.equal(L.next(), false);
  assert.equal(L.i, 2);
});
test('jumpToPart goes to the first matching step, else the start', () => {
  const L = new Lesson([{ focus: 'crust' }, { focus: 'mantle' }, { focus: 'cmb' }]);
  L.jumpToPart('mantle');
  assert.equal(L.i, 1);
  L.jumpToPart('nope');
  assert.equal(L.i, 0);
});
test('empty lesson has no step', () => assert.equal(new Lesson([]).step, null));
test('every lesson step focuses on a part at its level', () => assert.deepEqual(checkContent(EARTH, REFS, {}, LESSONS).errors, []));
test('lesson check catches a missing part', () =>
  assert.match(checkContent(EARTH, REFS, {}, { alevel: [{ focus: 'd410', refs: [] }] }).errors[0], /focus "d410"/));
test('every put-in-order list runs from the surface down, with no ties', async () => {
  const { GEOMETRY } = await import('../src/models/earth.js');
  for (const [level, steps] of Object.entries(LESSONS)) for (const s of steps.filter((x) => x.order)) {
    const tops = s.order.map((id) => GEOMETRY[id][0]);
    assert.ok(tops.every((t, k) => k === 0 || t > tops[k - 1]), `${level}: ${s.order.join(', ')}`);
  }
});
test('lesson check catches an order part that is not at the level', () =>
  assert.match(checkContent(EARTH, REFS, {}, { starter: [{ focus: 'crust', refs: [], order: ['d410'] }] }).errors[0], /order "d410"/));
