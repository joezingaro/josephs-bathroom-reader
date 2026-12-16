// The one place for site-wide settings. Add, rename, recolour or remove a
// category here and the menu, pages and validation all follow.
export default {
  title: "Joseph's Bathroom Reader",
  tagline: 'A true story every day, and a library for when you need longer.',
  lang: 'en-CA',
  wordsPerMinute: 220,

  categories: [
    { id: 'world-history', name: 'World History', colour: '#b3372b' },
    { id: 'geography', name: 'Geography', colour: '#1f6f8b' },
    { id: 'literature', name: 'Literature', colour: '#7a4b94' },
    { id: 'science', name: 'Science', colour: '#2f7d4f' },
    { id: 'art-music', name: 'Art & Music', colour: '#b0570f' },
    { id: 'myth-religion', name: 'Mythology & Religion', colour: '#3d55a5' },
    { id: 'word-origins', name: 'Word Origins', colour: '#a23468' },
  ],

  // Pictures and side stories per story, and the words of text needed between
  // any two breaks (pictures, side stories and clues).
  breaks: { max: 2, minWordsBetween: 80 },

  // Checked in order; a story gets the first length whose maxWords it fits.
  lengths: [
    { id: 'short', name: 'Short', blurb: 'About 3 minutes', maxWords: 715 },
    { id: 'medium', name: 'Medium', blurb: '3 to 4 minutes', maxWords: 800 },
    { id: 'long', name: 'Long', blurb: '4 minutes or more', maxWords: Infinity },
  ],
};
