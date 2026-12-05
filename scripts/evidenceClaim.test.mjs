import { test } from 'node:test';
import assert from 'node:assert/strict';

// Just enough DOM and scene for the evidence and claim tasks.
class El {
  constructor(tag) {
    const cls = new Set();
    Object.assign(this, { tag, children: [], attrs: {}, dataset: {}, style: { setProperty() {} }, hidden: false, disabled: false });
    this.classList = { add: (c) => cls.add(c), remove: (c) => cls.delete(c), toggle: (c, on) => (on ?? !cls.has(c) ? cls.add(c) : cls.delete(c)), has: (c) => cls.has(c) };
  }
  get textContent() { return this.text ?? this.children.map((c) => c.textContent).join(''); }
  set textContent(t) { this.text = t; this.children = []; }
  append(...n) { this.children.push(...n); }
  appendChild(n) { this.children.push(n); return n; }
  replaceChildren(...n) { this.text = undefined; this.children = n; }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  focus() {}
  all() { return this.children.flatMap((c) => (c instanceof El ? [c, ...c.all()] : [])); }
  querySelectorAll(sel) { return this.all().filter((c) => c.tag === sel.replace(/[:[].*/, '')); }
  querySelector(sel) {
    const id = sel.match(/data-id="([^"]+)"/)?.[1];
    return this.querySelectorAll(sel).find((c) => (id ? c.dataset.id === id : !/:not\(:disabled\)/.test(sel) || !c.disabled)) ?? null;
  }
}
globalThis.document = { createElement: (t) => new El(t), createTextNode: (s) => ({ textContent: s }) };
globalThis.innerWidth = 1280;
const ids = ['moho', 'd410', 'cmb', 'icb'];
const scene = {
  parts: ids.map((id) => ({ id, kind: 'boundary', title: id })), autoSpin: true, explodeTarget: 0, scaleTarget: 1,
  pullTarget: { clone() { return this; }, copy() {}, set() {} }, sel: -1,
  setSel(i) { this.sel = i; }, setHover() {}, clearPartXf() {}, snapPartXf() {}, snapView() {},
};
const texts = (host) => host.all().map((n) => n.textContent).join(' ');
const btn = (host, text) => host.querySelectorAll('button').find((b) => b.textContent === text);

const { run: evidence } = await import('../src/ui/activities/evidence.js');
const eTask = {
  id: 'u-evidence', type: 'evidence', items: ['stop', 'back'], choices: ['moho', 'd410', 'cmb', 'icb'], explain: 'Boundaries are jumps.',
  asks: {
    stop: { view: 'vs', q: 'Where do S waves stop?', answer: 'cmb', hint: 'Speed 0 means liquid.', explain: 'The outer core is liquid.' },
    back: { view: 'density', q: 'Where do they come back?', answer: 'icb', hint: 'Deeper.', explain: 'The inner core is solid.' },
  },
};

test('evidence: each ask sets its data view, a wrong first pick gives the hint and is missed, the view goes back after', async () => {
  const views = [], host = new El('div');
  const done = evidence(host, eTask, { scene, dataView: (v) => views.push(v) });
  btn(host, 'moho').onclick();
  assert.match(texts(host), /Speed 0 means liquid/);
  btn(host, 'cmb').onclick();
  assert.match(texts(host), /Right this time/);
  assert.equal(scene.sel, ids.indexOf('cmb'));
  btn(host, 'Next').onclick();
  btn(host, 'icb').onclick();
  assert.match(texts(host), /inner core is solid.*Boundaries are jumps/);
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: false, missed: ['stop'] });
  assert.deepEqual(views, ['vs', 'density', null]);
});
test('evidence: two wrong picks reveal the answer, and a pick on the model counts', async () => {
  let picker, host = new El('div');
  const done = evidence(host, { ...eTask, items: ['stop'] }, { scene, onPick: (fn) => (picker = fn), offPick() {} });
  picker(ids.indexOf('moho'));
  picker(ids.indexOf('d410'));
  assert.match(texts(host), /The answer is the cmb/);
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: false, missed: ['stop'] });
});

const { run: claim } = await import('../src/ui/activities/claim.js');
const cTask = {
  id: 'a-claim', type: 'claim', items: ['w', 's'], explain: 'Each claim rests on evidence.',
  pairs: { w: { focus: 'd410', observation: 'Water in a diamond', claim: 'Wet zone' }, s: { focus: 'd410', observation: 'Travel times', claim: 'Slabs stall' } },
};

test('claim: right pairs lock, a wrong claim gives a hint and the item is missed', async () => {
  const shown = [], host = new El('div');
  const done = claim(host, cTask, { scene, show: (s) => shown.push(s.focus) });
  btn(host, 'Water in a diamond').onclick();
  btn(host, 'Slabs stall').onclick();
  assert.match(texts(host), /Not quite/);
  btn(host, 'Wet zone').onclick();
  assert.ok(btn(host, 'Wet zone').disabled);
  btn(host, 'Travel times').onclick();
  btn(host, 'Slabs stall').onclick();
  assert.match(texts(host), /Each claim rests on evidence/);
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: false, missed: ['w'] });
  assert.deepEqual(shown, ['d410', 'd410']);
});
test('claim: a review asks one observation but keeps every claim', async () => {
  const host = new El('div');
  const done = claim(host, { ...cTask, items: ['s'] }, { scene });
  assert.equal(btn(host, 'Water in a diamond'), undefined);
  assert.ok(btn(host, 'Wet zone'));
  btn(host, 'Travel times').onclick();
  btn(host, 'Slabs stall').onclick();
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: true, missed: [] });
});
test('claim: an abort resolves with nothing missed', async () => {
  const ac = new AbortController();
  const done = claim(new El('div'), cTask, { scene, signal: ac.signal });
  ac.abort();
  assert.deepEqual(await done, { right: false, missed: [] });
});
