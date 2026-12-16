// Check named stories. Usage: npm run check -- halifax-explosion emu-war
import { readFile } from 'node:fs/promises';
import config from '../site.config.js';
import { checkLayout } from '../src/standard.js';
import { parseStory } from '../src/story.js';

for (const slug of process.argv.slice(2)) {
  try {
    const story = parseStory(slug, await readFile(new URL(`../content/stories/${slug}.md`, import.meta.url), 'utf8'), config);
    const problems = checkLayout(story, config.breaks);
    if (problems.length) throw new Error(`Story "${slug}" ${problems.join('; and ')}`);
    console.log(`ok   ${slug}: ${story.words} words, ${story.minutes} min`);
  } catch (error) {
    console.log(`FAIL ${error.message}`);
    process.exitCode = 1;
  }
}
