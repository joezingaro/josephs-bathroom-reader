import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickOther } from '../public/pick.js';

test('never picks the page you are on', () => {
  for (const r of [0, 0.5, 0.999]) assert.notEqual(pickOther(['a', 'b', 'c'], 'b', () => r), 'b');
});
test('can reach every other item', () => {
  assert.equal(pickOther(['a', 'b', 'c'], 'b', () => 0), 'a');
  assert.equal(pickOther(['a', 'b', 'c'], 'b', () => 0.999), 'c');
});
test('returns undefined when there is nowhere else to go', () => {
  assert.equal(pickOther(['a'], 'a'), undefined);
});
