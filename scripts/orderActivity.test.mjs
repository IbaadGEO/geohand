import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shuffled } from '../src/ui/orderActivity.js';

test('shuffled keeps every item and never returns them already in order', () => {
  const items = ['a', 'b', 'c', 'd'];
  for (const r of [() => 0.999, () => 0, Math.random]) {
    const s = shuffled(items, r);
    assert.deepEqual([...s].sort(), items);
    assert.notDeepEqual(s, items);
  }
});
