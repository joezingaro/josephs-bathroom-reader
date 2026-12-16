// Turns one story file into a validated story object. See README for the format.
import { countWords } from './markdown.js';

const REQUIRED = ['title', 'dek', 'category', 'clue category', 'clue', 'response', 'sources'];

function splitFile(text, fail) {
  const match = text.replaceAll('\r\n', '\n').match(/^---\n(.*?)\n---\n(.*)$/s);
  if (!match) fail('is missing its --- header ---');
  const fields = Object.fromEntries(match[1].split('\n').filter((line) => line.includes(':')).map((line) => {
    const colon = line.indexOf(':');
    return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
  }));
  return { fields, body: match[2].trim() };
}

/** "clue category", "clue" and "response", then optionally "clue category 2" and so on. */
function readClues(fields, fail) {
  const need = (name) => fields[name] || fail(`has no ${name}`);
  return Object.keys(fields).filter((name) => /^clue( \d+)?$/.test(name)).map((name) => {
    const number = name.slice('clue'.length);
    return { category: need(`clue category${number}`), clue: need(name), response: need(`response${number}`) };
  });
}

/** "fact 1: Value | What it means", and so on, for the fact box. */
function readFacts(fields, fail) {
  return Object.keys(fields).filter((name) => /^fact \d+$/.test(name)).map((name) => {
    const [value, ...rest] = fields[name].split(' | ');
    if (!rest.length) fail(`needs a "Value | What it means" in ${name}`);
    return { value, label: rest.join(' | ') };
  });
}

// A line reading [clue] puts the next clue at that point instead of at the end.
const CLUE_MARK = /\n+\[clue\]\n+/;

export function parseStory(slug, text, config) {
  const fail = (problem) => { throw new Error(`Story "${slug}" ${problem}`); };
  const { fields, body } = splitFile(text, fail);

  for (const name of REQUIRED) if (!fields[name]) fail(`has no ${name}`);
  if (!body) fail('has no body text');
  const category = config.categories.find(({ id }) => id === fields.category);
  if (!category) fail(`uses unknown category "${fields.category}"`);

  const clues = readClues(fields, fail);
  const parts = body.split(CLUE_MARK);
  if (parts.length > clues.length) fail('has too many [clue] lines: keep at least one clue for the end');

  const words = countWords(parts.join('\n\n'));
  return {
    slug,
    title: fields.title,
    dek: fields.dek,
    clues,
    facts: readFacts(fields, fail),
    parts,
    words,
    category,
    sources: fields.sources.split(';').map((source) => source.trim()).filter(Boolean),
    length: config.lengths.find(({ maxWords }) => words <= maxWords),
    minutes: Math.max(1, Math.round(words / config.wordsPerMinute)),
  };
}
