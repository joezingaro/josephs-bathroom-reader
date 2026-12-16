// Writes the finished site to dist/.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { loadSite } from '../src/load.js';
import { buildPages } from '../src/pages.js';

const DIST = new URL('../dist/', import.meta.url);

export async function build() {
  const pages = buildPages(await loadSite());
  await rm(DIST, { recursive: true, force: true });
  await cp(new URL('../public/', import.meta.url), DIST, { recursive: true });
  for (const [path, content] of pages) {
    const file = new URL(path, DIST);
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, content);
  }
  return pages.size;
}

console.log(`Built ${await build()} pages in dist/`);
