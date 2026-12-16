// Checks the real stories, facts and settings, so a typo fails before publishing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listImages } from '../src/markdown.js';
import { checkLayout } from '../src/standard.js';
import { loadSite } from '../src/load.js';

const { config, stories, facts } = await loadSite();

test('category and length ids are unique', () => {
  for (const list of [config.categories, config.lengths]) {
    assert.equal(new Set(list.map(({ id }) => id)).size, list.length);
  }
});
test('every category has at least one story', () => {
  for (const category of config.categories) assert.ok(stories.some((s) => s.category === category), category.name);
});
test('every fact has text and a source', () => {
  assert.ok(facts.length > 0);
  for (const fact of facts) assert.ok(fact.text && fact.source, JSON.stringify(fact));
});
test('clues and their categories do not give away the response', () => {
  for (const { slug, category, clue, response } of stories.flatMap(({ slug, clues }) => clues.map((c) => ({ slug, ...c })))) {
    const answer = response.replace(/^(who|what|where) (is|are|was|were) (the |an? )?/i, '').replace(/\?$/, '').toLowerCase();
    assert.ok(!`${category} ${clue}`.toLowerCase().includes(answer), slug);
  }
});
test('every story follows the layout standard', () => {
  const problems = stories.flatMap((story) => checkLayout(story, config.breaks).map((problem) => `${story.slug} ${problem}`));
  assert.deepEqual(problems, []);
});
test('no picture is used twice', () => {
  const files = stories.flatMap(({ parts }) => parts.flatMap(listImages));
  assert.deepEqual(files.filter((file, i) => files.indexOf(file) !== i), []);
});
