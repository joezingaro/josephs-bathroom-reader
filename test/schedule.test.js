import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extendOrder, scheduleStories } from '../src/schedule.js';

const make = (slug, category) => ({ slug, category });
const a1 = make('a1', 'a'), a2 = make('a2', 'a'), a3 = make('a3', 'a'), b1 = make('b1', 'b'), b2 = make('b2', 'b');

test('puts stories in order, one per day', () => {
  const result = scheduleStories([a1, b1], { start: '2026-12-31', order: ['b1', 'a1'] });
  assert.deepEqual(result.map(({ slug, date }) => [slug, date]), [['b1', '2026-12-31'], ['a1', '2027-01-01']]);
});
test('rejects missing, unknown and repeated stories, and says what to do', () => {
  assert.throws(() => scheduleStories([a1, b1], { start: '2026-01-01', order: ['a1'] }), /b1.*npm run schedule/);
  assert.throws(() => scheduleStories([a1], { start: '2026-01-01', order: ['a1', 'zz'] }), /zz/);
  assert.throws(() => scheduleStories([a1], { start: '2026-01-01', order: ['a1', 'a1'] }), /a1/);
});
test('extendOrder keeps existing days and adds new stories after them', () => {
  const order = extendOrder(['b1', 'a1'], [a1, a2, b1, b2]);
  assert.deepEqual(order.slice(0, 2), ['b1', 'a1']);
  assert.deepEqual([...order].sort(), ['a1', 'a2', 'b1', 'b2']);
});
test('extendOrder avoids the same category two days running', () => {
  assert.deepEqual(extendOrder([], [a1, a2, a3, b1, b2]).map((s) => s[0]), ['a', 'b', 'a', 'b', 'a']);
});
