import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysAgo, dayNumber, localDate, stateFor } from '../public/days.js';

test('localDate uses the reader\'s own calendar day, even late at night', () => {
  assert.equal(localDate(new Date(2026, 11, 5, 23, 59)), '2026-12-05');
});
test('addDays and dayNumber cross months, years and clock changes', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(dayNumber('2026-12-16', '2026-12-16'), 0);
  assert.equal(dayNumber('2026-12-16', '2027-01-01'), 16);
  assert.equal(dayNumber('2027-03-13', '2027-03-15'), 2);
});
test('daysAgo says when a story last had its day', () => {
  assert.equal(daysAgo(2, 2, 5), 0);
  assert.equal(daysAgo(0, 2, 5), 2);
  assert.equal(daysAgo(3, 2, 5), null);
});
test('the first story shows before the start, and the list repeats after the end', () => {
  assert.equal(daysAgo(0, -3, 5), 0);
  assert.equal(daysAgo(0, 5, 5), 0);
  assert.equal(daysAgo(4, 5, 5), 1);
});
test('stateFor names each stage', () => {
  assert.deepEqual([null, 0, 1, 6, 7].map(stateFor), ['future', 'today', 'recent', 'recent', 'past']);
});
