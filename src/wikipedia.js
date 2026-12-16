// Everything that knows about Wikipedia: links, licence and fetching article text.
const SITE = 'https://en.wikipedia.org';

export const licence = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };

export const articleUrl = (title) => `${SITE}/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`;

export async function fetchArticle(title, fetcher = fetch) {
  const query = new URLSearchParams({
    action: 'query', prop: 'extracts', explaintext: '1', redirects: '1',
    format: 'json', formatversion: '2', titles: title,
  });
  const response = await fetcher(`${SITE}/w/api.php?${query}`, { headers: { 'User-Agent': 'story-source-reader/0.1' } });
  if (!response.ok) throw new Error(`Wikipedia request failed (${response.status}) for "${title}"`);
  const page = (await response.json()).query.pages[0];
  if (page.missing) throw new Error(`No Wikipedia article called "${title}"`);
  return { title: page.title, text: page.extract };
}
