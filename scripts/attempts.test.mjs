import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Attempts } from '../src/ui/activities/attempts.js';

test('right first time is not missed', () => {
  const a = new Attempts(['x']);
  assert.equal(a.try('x', true), 'right');
  assert.deepEqual(a.missed, []);
  assert.equal(a.done, true);
});

test('wrong then right gives a hint and still counts as missed', () => {
  const a = new Attempts(['x']);
  assert.equal(a.try('x', false), 'hint');
  assert.equal(a.done, false);
  assert.equal(a.try('x', true), 'right');
  assert.deepEqual(a.missed, ['x']);
  assert.equal(a.done, true);
});

test('wrong twice reveals and misses', () => {
  const a = new Attempts(['x']);
  a.try('x', false);
  assert.equal(a.try('x', false), 'reveal');
  assert.deepEqual(a.missed, ['x']);
  assert.equal(a.done, true);
});

test('done only once every item is right or revealed', () => {
  const a = new Attempts(['x', 'y']);
  a.try('x', true);
  assert.equal(a.done, false);
  a.try('y', false);
  assert.equal(a.done, false);
  a.try('y', false);
  assert.equal(a.done, true);
  assert.deepEqual(a.missed, ['y']);
});
