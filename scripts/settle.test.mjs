import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layerDensity, buildOrder, settleOutcome, howHeavy } from '../src/settle.js';
import { EARTH } from '../src/content/earth/index.js';

test('densities come from PREM', () => {
  assert.ok(layerDensity('inner-core') > 12);
  assert.ok(layerDensity('crust') < 3);
});

test('build order runs centre outwards', () => {
  assert.deepEqual(buildOrder('starter', EARTH.starter.parts), ['inner-core', 'outer-core', 'mantle', 'crust']);
  assert.deepEqual(buildOrder('alevel', EARTH.alevel.parts),
    ['inner-core', 'outer-core', 'mantle', 'asthenosphere', 'lithosphere', 'crust']);
});

test('a heavy part in a light slot sinks', () => {
  const r = settleOutcome('inner-core', 'crust');
  assert.equal(r.sinks, true);
  assert.match(r.line, /sinks|heavier/);
});

test('the plate pair does not sink and says why', () => {
  const r = settleOutcome('asthenosphere', 'lithosphere');
  assert.equal(r.sinks, false);
  assert.match(r.line, /soft|slow/);
});

test('other near-equal pairs do not sink', () => {
  const r = settleOutcome('mantle', 'mantle');
  assert.equal(r.sinks, false);
  assert.match(r.line, /neither sinks/);
});

test('titleOf is used, lower-cased', () => {
  const titleOf = (id) => (id === 'crust' ? 'Crust' : 'Inner core');
  assert.match(settleOutcome('inner-core', 'crust', titleOf).line, /inner core.*crust/);
});

test('no line has a colon, semicolon or the word mission', () => {
  const ids = ['inner-core', 'outer-core', 'mantle', 'asthenosphere', 'lithosphere', 'crust'];
  for (const a of ids) for (const b of ids) {
    const { line } = settleOutcome(a, b);
    assert.ok(!/[:;]/.test(line) && !/mission/i.test(line), line);
  }
});

test('ratios read as nearly or about, never rounded up into about', () => {
  assert.equal(howHeavy(1.2), 'heavier than');
  assert.equal(howHeavy(1.69), 'nearly 2 times heavier than');
  assert.equal(howHeavy(2.66), 'nearly 3 times heavier than');
  assert.equal(howHeavy(3.91), 'nearly 4 times heavier than');
  assert.equal(howHeavy(4.49), 'about 4 times heavier than');
});
