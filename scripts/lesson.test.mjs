import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../src/content/earth/lessons.js';
import { EARTH } from '../src/content/earth/index.js';
import { REFS } from '../src/content/references.js';
import { checkContent } from '../src/content/check.js';

test('every lesson task uses parts and references at its level', () => assert.deepEqual(checkContent(EARTH, REFS, {}, LESSONS).errors, []));

// Beginner and Normal lessons are tasks.
const TASKED = ['starter', 'alevel'];
const tasksOf = (level) => LESSONS[level].tasks;
const allTasks = () => TASKED.flatMap(tasksOf);
test('Beginner and Normal lessons are task lists with the planned shape', () => {
  assert.deepEqual(tasksOf('starter').map((t) => t.type), ['guess', 'match', 'build', 'quake', 'why', 'memory']);
  assert.deepEqual(tasksOf('alevel').map((t) => t.type), ['guess', 'match', 'build', 'quake', 'why', 'crust', 'memory']);
  assert.deepEqual(LESSONS.undergrad.tasks.map((t) => t.type), ['guess', 'evidence', 'build', 'quake', 'why', 'memory']);
  assert.deepEqual(LESSONS.postgrad.tasks.map((t) => t.type), ['claim', 'evidence', 'quake', 'why', 'memory']);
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
  const u = LESSONS.undergrad.tasks.find((t) => t.type === 'build'); // Intermediate leaves out the side-by-side oceanic crust
  assert.deepEqual(u.items, buildOrder('undergrad', EARTH.undergrad.parts).filter((id) => u.layers.includes(id)));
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

test('Intermediate and Advanced: every task cites, memory names boundaries, evidence answers are boundaries', () => {
  for (const level of ['undergrad', 'postgrad']) for (const t of LESSONS[level].tasks) {
    assert.ok(t.where && t.refs.length, t.id);
    const kinds = (ids) => new Set(ids.map((id) => EARTH[level].parts.find((p) => p.id === id).kind));
    if (t.type === 'memory') assert.deepEqual([...kinds(t.items)], ['boundary'], t.id);
    if (t.type === 'evidence') assert.deepEqual([...kinds(t.items.map((k) => t.asks[k].answer))], ['boundary'], t.id);
  }
});
test('lesson check catches bad upper-level tasks', () => {
  const bad = { undergrad: { tasks: [
    { id: 'u-x', type: 'why', q: 'q', options: ['a'], answer: 0, explain: 'x' },
    { id: 'u-e', type: 'evidence', items: ['k'], choices: ['cmb'], asks: { k: { q: 'q', answer: 'icb' } }, explain: 'x', where: 'w', refs: ['nope'] },
    { id: 'u-c', type: 'claim', items: ['p'], pairs: { p: { focus: 'llsvp' } }, explain: 'x', where: 'w', refs: ['prem1981'] },
  ] } };
  const errors = checkContent(EARTH, REFS, {}, bad).errors.join('\n');
  for (const re of [/u-x: no citation/, /answer "icb" is not a choice/, /unknown reference "nope"/, /pair "p" has no part/]) assert.match(errors, re);
});
