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
  for (const [level, steps] of Object.entries(LESSONS)) for (const s of [steps].flat().filter((x) => x.order)) {
    const tops = s.order.map((id) => GEOMETRY[id][0]);
    assert.ok(tops.every((t, k) => k === 0 || t > tops[k - 1]), `${level}: ${s.order.join(', ')}`);
  }
});
test('lesson check catches an order part that is not at the level', () =>
  assert.match(checkContent(EARTH, REFS, {}, { starter: [{ focus: 'crust', refs: [], order: ['d410'] }] }).errors[0], /order "d410"/));

// Beginner and Normal lessons are tasks.
const TASKED = ['starter', 'alevel'];
const tasksOf = (level) => LESSONS[level].tasks;
const allTasks = () => TASKED.flatMap(tasksOf);
test('Beginner and Normal lessons are task lists with the planned shape', () => {
  assert.deepEqual(tasksOf('starter').map((t) => t.type), ['guess', 'match', 'build', 'quake', 'why', 'memory']);
  assert.deepEqual(tasksOf('alevel').map((t) => t.type), ['guess', 'match', 'build', 'quake', 'why', 'crust', 'memory']);
  assert.ok(Array.isArray(LESSONS.undergrad) && Array.isArray(LESSONS.postgrad));
});
test('every task id is unique, prefixed by its level, and has an explanation', () => {
  const ids = allTasks().map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const t of tasksOf('starter')) assert.match(t.id, /^b-/);
  for (const t of tasksOf('alevel')) assert.match(t.id, /^n-/);
  for (const t of allTasks()) assert.ok(t.explain?.trim(), t.id);
});
test('every task item is a layer at its level', () => { // but quake's one item, its question
  for (const level of TASKED) {
    const layers = new Set(EARTH[level].parts.filter((p) => p.kind === 'layer').map((p) => p.id));
    for (const t of tasksOf(level).filter((x) => x.type !== 'quake')) for (const id of t.items || []) assert.ok(layers.has(id), `${t.id}: ${id}`);
  }
});
test('guess and why answers are in range and the right ones', () => {
  for (const t of allTasks().filter((x) => x.options)) {
    assert.ok(Number.isInteger(t.answer) && t.answer >= 0 && t.answer < t.options.length, t.id);
    assert.ok(t.hint?.trim(), t.id);
  }
  const ans = (id) => { const t = allTasks().find((x) => x.id === id); return t.options[t.answer]; };
  assert.equal(ans('b-guess'), 'Mantle');
  assert.equal(ans('b-why'), 'It is the heaviest, so it sank');
  assert.equal(ans('n-guess'), 'Outer core');
  assert.equal(ans('n-why'), 'Earthquake waves travel more slowly through it');
});
test('no citations at Beginner or Normal, and no colon or semicolon in an option', () => {
  for (const t of allTasks()) {
    assert.doesNotMatch(JSON.stringify(t), /\(\w+ et al\.|\(\d{4}\)/, t.id);
    for (const o of t.options || []) assert.doesNotMatch(o, /[:;]/, `${t.id}: ${o}`);
  }
});
test('each build lists the layers centre out, as the settle order does', async () => {
  const { buildOrder } = await import('../src/settle.js');
  for (const level of TASKED) for (const t of tasksOf(level).filter((x) => x.type === 'build'))
    assert.deepEqual(t.items, buildOrder(level, EARTH[level].parts));
});
test('a match card never names its own part', () => {
  for (const level of TASKED) for (const t of tasksOf(level).filter((x) => x.type === 'match')) {
    assert.deepEqual(Object.keys(t.cards).sort(), [...t.items].sort(), t.id);
    for (const id of t.items) {
      const words = EARTH[level].parts.find((p) => p.id === id).title.toLowerCase().split(/\W+/).filter(Boolean);
      for (const w of words) assert.ok(!new RegExp(`\\b${w}`, 'i').test(t.cards[id]), `${t.id} ${id}: "${w}" in "${t.cards[id]}"`);
    }
  }
});
test('lesson check catches bad tasks', () => {
  const bad = { starter: { tasks: [
    { id: 'b-x', type: 'memory', items: ['d410'], explain: 'x' },
    { id: 'b-x', type: 'guess', q: 'q', options: ['a: b'], answer: 2, hint: 'h', explain: 'Smith et al. (2001)' },
    { id: 'b-m', type: 'match', items: ['crust'], cards: { crust: 'The thin crust' }, explain: 'x' },
  ] } };
  const errors = checkContent(EARTH, REFS, {}, bad).errors.join('\n');
  for (const re of [/item "d410"/, /duplicate task id "b-x"/, /answer 2 is out of range/, /option "a: b"/, /citation/, /card for "crust" names it/])
    assert.match(errors, re);
});
