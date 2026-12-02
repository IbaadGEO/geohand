import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LessonRun, parseSaved, reviewItems } from '../src/lessonRun.js';

const tasks = [
  { id: 'b-match', items: ['crust', 'mantle'] },
  { id: 'b-why', items: ['q1', 'q2'] },
  { id: 'b-one' },
];

test('parseSaved accepts only v2 saves', () => {
  assert.equal(parseSaved(null), null);
  assert.equal(parseSaved('3'), null);
  assert.equal(parseSaved('{"i":2}'), null);
  assert.equal(parseSaved('{oops'), null);
  assert.deepEqual(parseSaved('{"v":2,"i":3,"missed":["b-match:crust"]}'), { i: 3, missed: ['b-match:crust'] });
});
test('record keeps misses once; a right retry clears them', () => {
  const r = new LessonRun(tasks);
  r.record('b-match', { right: false, missed: ['crust'] });
  r.record('b-match', { right: false, missed: ['crust'] });
  assert.deepEqual(r.retryQueue(), ['b-match:crust']);
  r.record('b-match', { right: true, answered: ['crust'] });
  assert.deepEqual(r.retryQueue(), []);
});
test('a retry clears only the items it answered', () => {
  const r = new LessonRun(tasks);
  r.record('b-match', { right: false, missed: ['crust', 'mantle'] });
  r.record('b-match', { right: true, answered: ['crust'] });
  assert.deepEqual(r.retryQueue(), ['b-match:mantle']);
  r.record('b-match', { right: false, missed: ['mantle'], answered: ['mantle'] });
  assert.deepEqual(r.retryQueue(), ['b-match:mantle']);
  r.record('b-one', { right: false });
  r.record('b-one', { right: true });
  assert.deepEqual(r.retryQueue(), ['b-match:mantle']);
});
test('next stops at the end and toSave round-trips', () => {
  const r = new LessonRun(tasks);
  assert.equal(r.task.id, 'b-match');
  assert.equal(r.next(), true);
  r.record('b-why', { right: false, missed: ['q1'] });
  const back = new LessonRun(tasks, parseSaved(JSON.stringify(r.toSave())));
  assert.equal(back.i, 1);
  assert.deepEqual(back.retryQueue(), ['b-why:q1']);
  back.next();
  assert.equal(back.next(), false);
});
test('reviewItems keeps real items in order, up to max', () => {
  const out = reviewItems(['b-match:crust', 'b-match:gone', 'x:y', 'b-why:q1'], tasks);
  assert.deepEqual(out.map((o) => [o.task.id, o.itemId]), [['b-match', 'crust'], ['b-why', 'q1']]);
  assert.equal(reviewItems(['b-match:crust', 'b-why:q1', 'b-why:q2'], tasks).length, 2);
  assert.deepEqual(reviewItems(['b-one:b-one'], tasks).map((o) => o.itemId), ['b-one']);
});
