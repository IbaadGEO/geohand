import { test } from 'node:test';
import assert from 'node:assert/strict';

// Just enough DOM for richEl and the quake task.
class El {
  constructor(tag) { Object.assign(this, { tag, children: [], attrs: {}, dataset: {}, classList: { add() {}, toggle() {} }, hidden: false, disabled: false }); }
  get textContent() { return this.text ?? this.children.map((c) => c.textContent).join(''); }
  set textContent(t) { this.text = t; this.children = []; }
  append(...n) { this.children.push(...n); }
  appendChild(n) { this.children.push(n); return n; }
  replaceChildren(...n) { this.text = undefined; this.children = n; }
  setAttribute(k, v) { this.attrs[k] = v; }
  focus() {}
  all() { return this.children.flatMap((c) => (c instanceof El ? [c, ...c.all()] : [])); }
  querySelectorAll(sel) { return this.all().filter((c) => c.tag === sel); }
}
globalThis.innerWidth = 1440;
globalThis.document = { createElement: (t) => new El(t), createTextNode: (s) => ({ textContent: s }) };
const { run } = await import('../src/ui/activities/quake.js');
(await import('../src/ui/richText.js')).setPlain(true); // Beginner and Normal hide citations, as main.js sets

const task = { id: 'b-quake', type: 'quake', items: ['explain'] };
const btn = (host, text) => host.querySelectorAll('button').find((b) => b.textContent === text);
const text = (host) => host.all().map((n) => n.textContent).join(' ');
function setup(signal) {
  const log = [];
  const scene = {
    explodeTarget: 0,
    parts: [{ id: 'mantle', name: 'Mantle' }, { id: 'cmb', name: 'Core–mantle boundary' }, { id: 'outer-core', name: 'Outer core' }],
    autoSpin: false, scaleTarget: 1, pullTarget: { set() {}, clone() { return this; }, copy() {} },
    setTaskLook: (on) => log.push(`look ${on}`), setSel() {}, setHover() {}, isolate() {}, pullAside() {}, snapView() {}, clearPartXf: () => log.push('clearPartXf'),
  };
  let picker = null;
  const ctx = { scene, reduced: false, signal, quakeView: (on) => log.push(`quake ${on}`), onPick: (fn) => (picker = fn), offPick: () => (picker = null) };
  return { host: new El('div'), ctx, log, scene, pick: (i) => picker?.(i) };
}
function toExplain(s) {
  btn(s.host, 'The mantle').onclick(); // predict: never counts
  assert.equal(s.scene.explodeTarget, 1); // the task opens the Earth itself
  s.pick(0);
  assert.match(text(s.host), /That is the mantle\. Try again\./);
  btn(s.host, 'Show me').onclick();
  btn(s.host, 'See the evidence').onclick();
  assert.ok(s.log.includes('quake true'));
  assert.doesNotMatch(text(s.host), /Dziewonski|PREM/); // no citation at these levels
  btn(s.host, 'I have seen it').onclick();
}

test('quake task: predict, find by Show me, evidence, then the right answer is right', async () => {
  const s = setup();
  const done = run(s.host, task, s.ctx);
  toExplain(s);
  btn(s.host, 'It is liquid').onclick();
  assert.match(text(s.host), /You guessed the mantle/);
  btn(s.host, 'Next').onclick();
  assert.deepEqual(await done, { right: true, missed: [] });
  assert.deepEqual(s.log, ['look false', 'quake true', 'quake false', 'clearPartXf', 'look true']);
});
test('quake task: a wrong explain answer first is a miss', async () => {
  const s = setup();
  const done = run(s.host, task, s.ctx);
  toExplain(s);
  btn(s.host, 'It is hotter than the mantle').onclick();
  btn(s.host, 'It is liquid').onclick();
  btn(s.host, 'Next').onclick();
  assert.deepEqual(await done, { right: false, missed: ['explain'] });
});
test('quake task: a review of the explain item still starts at predict', () => {
  const s = setup();
  run(s.host, task, s.ctx);
  assert.ok(btn(s.host, 'The outer core'));
  assert.equal(btn(s.host, 'It is liquid'), undefined);
});
test('quake task: an abort resolves with nothing missed', async () => {
  const ac = new AbortController();
  const s = setup(ac.signal);
  const done = run(s.host, task, s.ctx);
  ac.abort();
  assert.deepEqual(await done, { right: false, missed: [] });
});
test('quake task: an abort after find clears the part transforms and leaves the view to the mode', async () => {
  const ac = new AbortController();
  const s = setup(ac.signal);
  const done = run(s.host, task, s.ctx);
  btn(s.host, 'The mantle').onclick();
  btn(s.host, 'Show me').onclick(); // the outer core is isolated and the Earth open
  btn(s.host, 'See the evidence').onclick();
  ac.abort();
  assert.deepEqual(await done, { right: false, missed: [] });
  assert.ok(s.log.includes('clearPartXf'));
  assert.ok(!s.log.includes('quake false') && !s.log.includes('look true')); // endTasks owns the view and the look
});
test('quake task: the find wording follows hands read at that step', () => {
  const s = setup();
  let hands = false;
  s.ctx.hands = () => hands;
  run(s.host, task, s.ctx);
  hands = true; // the camera came on after the task started
  btn(s.host, 'The mantle').onclick();
  assert.match(text(s.host), /Point at it and hold/);
});
