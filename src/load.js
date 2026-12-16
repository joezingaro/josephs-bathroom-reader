// Reads the settings and everything in content/ from disk.
import { readFile, readdir } from 'node:fs/promises';
import config from '../site.config.js';
import { scheduleStories } from './schedule.js';
import { parseStory } from './story.js';

const CONTENT = new URL('../content/', import.meta.url);
export const SCHEDULE_FILE = new URL('schedule.json', CONTENT);

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
export const IMAGES_FILE = new URL('images.json', CONTENT);
export const loadImages = () => readJson(IMAGES_FILE);
export const loadSchedule = () => readJson(SCHEDULE_FILE);

export async function loadStories() {
  const files = (await readdir(new URL('stories/', CONTENT))).filter((name) => name.endsWith('.md')).sort();
  return Promise.all(files.map(async (name) =>
    parseStory(name.slice(0, -3), await readFile(new URL(`stories/${name}`, CONTENT), 'utf8'), config)));
}

export async function loadSite() {
  return {
    config,
    stories: scheduleStories(await loadStories(), await loadSchedule()),
    images: await loadImages(),
    facts: await readJson(new URL('facts.json', CONTENT)),
  };
}
