import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motionOf } from '../src/content/earth/states.js';
import { LESSONS } from '../src/content/earth/lessons.js';

test('each part type has its own motion code', () => {
  assert.equal(motionOf('inner-core', 'layer'), 6);
  assert.equal(motionOf('lithosphere', 'layer'), 7);
  assert.equal(motionOf('crust', 'layer'), 8);
  assert.notEqual(motionOf('oceanic-crust', 'layer'), 8);
  assert.notEqual(motionOf('continental-crust', 'layer'), 8);
  assert.equal(motionOf('outer-core', 'layer'), 4);
  assert.equal(motionOf('mantle', 'layer'), 3);
  assert.equal(motionOf('asthenosphere', 'layer'), 2);
  assert.equal(motionOf('cmb', 'boundary'), 5);
});

for (const level of ['starter', 'alevel']) {
  test(`${level} build parts all move differently`, () => {
    const items = LESSONS[level].tasks.find((t) => t.type === 'build').items;
    const codes = items.map((id) => motionOf(id, 'layer'));
    assert.equal(new Set(codes).size, codes.length, `${items} -> ${codes}`);
  });
}
