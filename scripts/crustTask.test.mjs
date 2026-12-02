import { test } from 'node:test';
import assert from 'node:assert/strict';

// Just enough DOM for the crust activity and richEl.
class El {
  constructor(tag) { Object.assign(this, { tag, children: [], attrs: {}, style: { setProperty() {} }, hidden: false, disabled: false }); }
  get textContent() { return this.text ?? this.children.map((c) => c.textContent).join(''); }
  set textContent(t) { this.text = t; this.children = []; }
  append(...n) { this.children.push(...n); }
  replaceChildren(...n) { this.text = undefined; this.children = n; }
  setAttribute(k, v) { this.attrs[k] = v; }
  focus() {}
  all() { return this.children.flatMap((c) => (c instanceof El ? [c, ...c.all()] : [])); }
  querySelectorAll(sel) { return this.all().filter((c) => c.tag === sel); }
}
globalThis.document = { createElement: (t) => new El(t), createTextNode: (s) => ({ textContent: s }) };
const { run } = await import('../src/ui/activities/crust.js');
const task = { id: 'n-crust', type: 'crust', q: 'Find the line', explain: 'The Moho marks the base of the crust.' };
const btn = (host, text) => host.querySelectorAll('button').find((b) => b.textContent === text);

test('crust task: Next only after the reveal, and Show the Moho is a miss', async () => {
  const host = new El('div');
  const done = run(host, task);
  assert.equal(btn(host, 'Next'), undefined);
  btn(host, 'Show the Moho').onclick();
  assert.match(host.all().map((n) => n.textContent).join(' '), /base of the crust/);
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: false, missed: ['n-crust'] });
});
test('crust task: picking both Moho lines is right', async () => {
  const host = new El('div');
  const done = run(host, task);
  // each column's correct line has the Moho depth as its top
  for (const b of host.querySelectorAll('button').filter((x) => x.className === 'boundary-choice' && /^(15\.5|84\.4)/.test(x.style.top))) b.onclick();
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: true, missed: [] });
});
test('crust task: a wrong pair first makes it a miss', async () => {
  const host = new El('div');
  const done = run(host, task);
  const lines = host.querySelectorAll('button').filter((x) => x.className === 'boundary-choice');
  const right = lines.filter((x) => /^(15\.5|84\.4)/.test(x.style.top));
  for (const b of lines.filter((x) => !right.includes(x))) b.onclick(); // both wrong: Try again
  for (const b of right) b.onclick();
  btn(host, 'Next').onclick();
  assert.deepEqual(await done, { right: false, missed: ['n-crust'] });
});
test('crust task: an abort resolves with nothing missed', async () => {
  const ac = new AbortController();
  const host = new El('div');
  const done = run(host, task, { signal: ac.signal });
  ac.abort();
  assert.deepEqual(await done, { right: false, missed: [] });
});
