import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTROLS, bandFor, controlsFor, EARTHQUAKE, WHOLE_EARTH } from '../src/content/earth/playground.js';
import { REFS } from '../src/content/references.js';

test('every control is well formed', () => {
  for (const [id, c] of Object.entries(CONTROLS)) {
    assert.ok(c.min < c.max && c.step > 0, id);
    if (c.real) assert.ok(c.real.value >= c.min && c.real.value <= c.max, `${id} real value out of range`);
    const ends = c.bands.map((b) => b.below);
    assert.deepEqual(ends, [...ends].sort((a, b) => a - b), `${id} bands out of order`);
    assert.equal(ends.at(-1), Infinity, `${id} last band must be open`);
    for (const b of c.bands) if (b.title) {
      assert.ok(b.text && b.where && b.refs?.length, `${id}/${b.title} needs text and a source`);
      for (const r of b.refs) assert.ok(REFS[r], `${r} is not in REFS`);
      assert.doesNotMatch(b.title, /[:;]/, `${b.title} has a colon or semicolon`);
    }
  }
});
test('bandFor picks exactly one band, edges belong to the band above', () => {
  const c = { bands: [{ below: 0, title: 'cold' }, { below: 10, title: null }, { below: Infinity, title: 'hot' }] };
  assert.equal(bandFor(c, -1).title, 'cold');
  assert.equal(bandFor(c, 0).title, null);
  assert.equal(bandFor(c, 9.99).title, null);
  assert.equal(bandFor(c, 10).title, 'hot');
});
test('controls are offered by part, earthquake first', () => {
  assert.deepEqual(controlsFor(EARTHQUAKE), ['quake-magnitude', 'quake-depth']);
  assert.deepEqual(controlsFor('outer-core'), ['outer-core-temp']);
  assert.deepEqual(controlsFor('crust'), ['crust-thickness']);
  assert.deepEqual(controlsFor(WHOLE_EARTH), ['day-length']);
  assert.deepEqual(controlsFor('inner-core'), []);
});
test('every control has kind, drives, label and a real-value sentence', () => {
  for (const [id, c] of Object.entries(CONTROLS)) {
    assert.ok(['absolute', 'change', 'stops'].includes(c.kind), id);
    if (c.kind === 'stops') assert.equal(c.stops.length, c.max - c.min + 1, `${id} needs one name per step`);
    assert.ok(['shock-magnitude', 'shock-depth', 'flow', 'convect', 'spin', 'thickness'].includes(c.drives), id);
    assert.ok(c.label && !/[:;]|mission/i.test(c.label), `${id} label`);
    if (c.real) assert.ok(c.real.text, id);
  }
  assert.equal(CONTROLS['quake-magnitude'].real, null);
  assert.equal(CONTROLS['outer-core-temp'].bands[0].effect, 'freeze');
});

test('no placeholder text ships, and today shows no card', () => {
  for (const [id, c] of Object.entries(CONTROLS)) {
    for (const b of c.bands) for (const k of ['title', 'text', 'example']) assert.doesNotMatch(String(b[k] ?? ''), /placeholder|TODO/i, `${id} ${k}`);
    if (c.real) {
      assert.equal(bandFor(c, c.real.value).title, null, `${id} shows a card at today's value`);
      assert.ok(c.real.where && c.real.refs?.every((r) => REFS[r]), `${id} today's value needs a source`);
    }
    for (const b of c.bands) if (Number.isFinite(b.below)) {
      const k = (b.below - c.min) / c.step;
      assert.ok(Math.abs(k - Math.round(k)) < 1e-9 || c.kind === 'stops', `${id} edge ${b.below} is off the step grid`);
    }
  }
});

test('slider values read plainly and snap to the step', async () => {
  const { formatValue, snap, startValues } = await import('../src/ui/playground.js');
  assert.equal(formatValue(CONTROLS['mantle-temp'], 0), 'Today');
  assert.equal(formatValue(CONTROLS['mantle-temp'], 300), '+300 K');
  assert.equal(formatValue(CONTROLS['mantle-temp'], -300), '−300 K');
  assert.equal(formatValue(CONTROLS['quake-magnitude'], 9), 'M 9.0');
  assert.equal(formatValue(CONTROLS['quake-depth'], 700), '700 km');
  assert.equal(formatValue(CONTROLS['outer-core-temp'], -3), 'Frozen');
  assert.equal(formatValue(CONTROLS['outer-core-temp'], 0), 'Today');
  assert.equal(snap(CONTROLS['quake-magnitude'], 6.000000000000001), 6);
  assert.equal(bandFor(CONTROLS['quake-magnitude'], snap(CONTROLS['quake-magnitude'], 5.99999999)).title, 'Strong');
  const v = startValues();
  assert.equal(v['outer-core-temp'], 0);
  assert.ok(v['quake-magnitude'] >= 4 && v['quake-magnitude'] <= 9.5);
});

test('the model reacts: frozen core stops, hotter moves faster, bigger quakes look bigger', async () => {
  const { rateFor, heatFor } = await import('../src/content/earth/playground.js');
  const { shockLook } = await import('../src/ui/shockView.js');
  const core = CONTROLS['outer-core-temp'], mantle = CONTROLS['mantle-temp'];
  assert.equal(rateFor(core, 0), 1);
  assert.equal(rateFor(core, -3), 0); // frozen
  assert.ok(rateFor(core, -1) < 1 && rateFor(core, -1) > 0);
  assert.ok(rateFor(core, 2) > rateFor(core, 1));
  assert.equal(rateFor(mantle, 0), 1);
  assert.ok(rateFor(mantle, 300) > 1 && rateFor(mantle, -300) > 0);
  assert.equal(heatFor(mantle, 0), 0);
  assert.equal(heatFor(mantle, 300), 1);
  assert.equal(heatFor(core, -3), -1);
  const [a, b, c] = [4, 6, 9].map(shockLook);
  assert.ok(a.rippleKm < b.rippleKm && b.rippleKm < c.rippleKm);
  assert.ok(a.glow < b.glow && b.glow < c.glow);
  assert.ok(a.rings <= b.rings && b.rings <= c.rings);
});

test('a shorter day spins the model faster, a thicker crust draws thicker', async () => {
  const { rateFor } = await import('../src/content/earth/playground.js');
  const day = CONTROLS['day-length'], crust = CONTROLS['crust-thickness'];
  assert.equal(rateFor(day, 24), 1);
  assert.ok(rateFor(day, 21.5) > 1 && rateFor(day, 30) < 1);
  assert.equal(rateFor(crust, 40), 1);
  assert.equal(rateFor(crust, 70), 70 / 40);
  assert.equal(bandFor(day, 21.5).title, 'Like 620 million years ago');
  assert.equal(bandFor(crust, 70).title, 'Like Tibet');
});
