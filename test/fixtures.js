// Shared test data, so no test depends on the real stories or settings.
export const config = {
  title: 'Test Site',
  tagline: 'Tagline',
  lang: 'en-CA',
  wordsPerMinute: 200,
  categories: [
    { id: 'science', name: 'Science', colour: '#123456' },
    { id: 'art', name: 'Art & Music', colour: '#654321' },
  ],
  lengths: [
    { id: 'short', name: 'Short', blurb: 'Quick', maxWords: 10 },
    { id: 'long', name: 'Long', blurb: 'Slow', maxWords: Infinity },
  ],
};

export function rawStory(overrides = {}, body = 'One *small* paragraph.\n\n> Big | box') {
  const fields = {
    title: 'A Title', dek: 'A dek.', category: 'science',
    'clue category': 'Testing', clue: 'This is a clue', response: 'What is a test?',
    sources: 'Marie Curie; Radium', ...overrides,
  };
  const head = Object.entries(fields)
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}: ${value}`).join('\n');
  return `---\n${head}\n---\n\n${body}\n`;
}

export const facts = [
  { text: 'Fact one.', source: 'Radium' },
  { text: 'Fact two.', source: 'Polonium' },
];
