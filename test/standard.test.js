import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLayout } from '../src/standard.js';

const breaks = { max: 2, minWordsBetween: 3 };
const clues = [{}, {}];
const facts = [{}, {}, {}];
const check = (parts, c = clues, f = facts) => checkLayout({ parts, clues: c, facts: f }, breaks);
const image = '![a | b](c.jpg)';
const side = '> Title | Words.';

test('accepts a photo, the halfway clue, a side story, then the last clue', () => {
  assert.deepEqual(check([`One two three.\n\n${image}\n\nFour five six.`, `One two three.\n\n${side}\n\nFour five six.`]), []);
});
test('wants two clues, with one of them partway', () => {
  assert.match(check([`One two three.\n\n${image}\n\nFour five six.`], [{}])[0], /two clues/);
  assert.match(check([`One two three.\n\n${image}\n\nFour five six.`])[0], /\[clue\]/);
});
test('wants a photo or side story in the first half, and not too many', () => {
  assert.match(check(['One two three.', `One two three.\n\n${side}\n\nFour five six.`])[0], /first half/);
  const busy = `One two three.\n\n${image}\n\nOne two three.\n\n${side}\n\nOne two three.`;
  assert.match(check([busy, busy]).join(), /at most 2/);
});
test('wants enough text between any two breaks, clues included', () => {
  assert.match(check([`One two three.\n\n${image}\n\nFour.`, 'One two three.'])[0], /1 words? .*between/);
  assert.match(check([`One two three.\n\n${image}\n\nFour five six.`, `One two three.\n\n${side}\n\nFour.`])[0], /between/);
});
test('wants three to five facts', () => {
  const good = [`One two three.\n\n${image}\n\nFour five six.`, 'One two three.'];
  assert.match(check(good, clues, [{}])[0], /3 to 5 facts/);
  assert.match(check(good, clues, Array(6).fill({}))[0], /3 to 5 facts/);
});
