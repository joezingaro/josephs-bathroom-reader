// Print a Wikipedia article as plain text, to write a story from.
// Usage: npm run source -- "Halifax Explosion"
import { articleUrl, fetchArticle } from '../src/wikipedia.js';

const title = process.argv.slice(2).join(' ');
if (!title) {
  console.error('Usage: npm run source -- "Article title"');
  process.exit(1);
}
const article = await fetchArticle(title);
console.log(`${article.title}\n${articleUrl(article.title)}\n\n${article.text}`);
