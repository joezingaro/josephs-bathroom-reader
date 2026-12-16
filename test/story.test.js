import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStory } from '../src/story.js';
import { config, rawStory } from './fixtures.js';

const BOX = '> Big | small\n\n'; // a side story of two words
const parse = (raw) => parseStory('a-slug', raw, config);

test('reads fields and resolves the category from config', () => {
  const story = parse(rawStory());
  assert.equal(story.slug, 'a-slug');
  assert.equal(story.title, 'A Title');
  assert.equal(story.category, config.categories[0]);
  assert.deepEqual(story.sources, ['Marie Curie', 'Radium']);
});
test('keeps colons inside values', () => {
  assert.equal(parse(rawStory({ title: 'Ink: A Story' })).title, 'Ink: A Story');
});
test('works out length and minutes from the word count', () => {
  assert.equal(parse(rawStory()).length.id, 'short');
  const long = parse(rawStory({}, BOX + 'word '.repeat(500)));
  assert.equal(long.length.id, 'long');
  assert.equal(long.minutes, 3);
  assert.equal(parse(rawStory()).minutes, 1);
});
test('length boundary is inclusive', () => {
  assert.equal(parse(rawStory({}, BOX + 'word '.repeat(8))).length.id, 'short');
  assert.equal(parse(rawStory({}, BOX + 'word '.repeat(9))).length.id, 'long');
});
for (const field of ['title', 'dek', 'category', 'clue category', 'clue', 'response', 'sources']) {
  test(`rejects a story with no ${field}`, () => {
    assert.throws(() => parse(rawStory({ [field]: null })), new RegExp(`a-slug.*${field}`));
  });
}
test('rejects unknown categories, missing headers and empty bodies', () => {
  assert.throws(() => parse(rawStory({ category: 'nope' })), /a-slug.*nope/);
  assert.throws(() => parse('just text'), /a-slug.*header/);
  assert.throws(() => parse(rawStory({}, '')), /a-slug.*body/);
});
test('accepts Windows line endings', () => {
  assert.equal(parse(rawStory().replaceAll('\n', '\r\n')).title, 'A Title');
});
test('a story has one clue, and may have more', () => {
  assert.deepEqual(parse(rawStory()).clues, [{ category: 'Testing', clue: 'This is a clue', response: 'What is a test?' }]);
  const two = parse(rawStory({ 'clue category 2': 'More', 'clue 2': 'Another', 'response 2': 'What is more?' }));
  assert.deepEqual(two.clues[1], { category: 'More', clue: 'Another', response: 'What is more?' });
});
test('rejects an extra clue with no category or response', () => {
  assert.throws(() => parse(rawStory({ 'clue category 2': 'More', 'clue 2': 'Another' })), /a-slug.*response 2/);
  assert.throws(() => parse(rawStory({ 'clue 2': 'Another', 'response 2': 'What?' })), /a-slug.*clue category 2/);
});
const twoClues = { 'clue category 2': 'More', 'clue 2': 'Another', 'response 2': 'What is more?' };
test('a [clue] line splits the body, and is not counted as a word', () => {
  const story = parse(rawStory(twoClues, '> Big | box\n\nOne.\n\n[clue]\n\nTwo.'));
  assert.deepEqual(story.parts, ['> Big | box\n\nOne.', 'Two.']);
  assert.equal(story.words, 4);
  assert.equal(parse(rawStory()).parts.length, 1);
});
test('rejects a [clue] line that would leave no clue for the end', () => {
  assert.throws(() => parse(rawStory({}, '> Big | box\n\n[clue]\n\nTwo.')), /a-slug.*\[clue\]/);
});
test('reads numbered facts in order, each a value and what it means', () => {
  const story = parse(rawStory({ 'fact 1': '1917 | The year', 'fact 2': '5 | How many | there were' }));
  assert.deepEqual(story.facts, [{ value: '1917', label: 'The year' }, { value: '5', label: 'How many | there were' }]);
  assert.deepEqual(parse(rawStory()).facts, []);
  assert.throws(() => parse(rawStory({ 'fact 1': 'No bar' })), /a-slug.*fact 1/);
});
