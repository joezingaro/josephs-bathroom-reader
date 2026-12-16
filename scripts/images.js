// Looks up the credit, licence and size of every picture the stories use, and
// keeps them in content/images.json. Reports pictures that are not free to reuse.
import { writeFile } from 'node:fs/promises';
import { fetchImageDetails } from '../src/commons.js';
import { IMAGES_FILE, loadImages, loadStories } from '../src/load.js';
import { listImages } from '../src/markdown.js';

const known = await loadImages();
const files = [...new Set((await loadStories()).flatMap(({ parts }) => parts.flatMap(listImages)))].sort();
const { details, problems } = await fetchImageDetails(files.filter((file) => !known[file]));
const all = Object.fromEntries(files.map((file) => [file, known[file] ?? details[file]]).filter(([, found]) => found));
await writeFile(IMAGES_FILE, `${JSON.stringify(all, null, 2)}\n`);
for (const problem of problems) console.error(problem);
console.log(`${Object.keys(all).length} pictures on file`);
process.exitCode = problems.length ? 1 : 0;
