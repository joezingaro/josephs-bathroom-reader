// Everything that knows about Wikimedia Commons: picture links, credits and licences.
const SITE = 'https://commons.wikimedia.org';
const FREE = /^(public domain|pd|cc0|cc by(-sa)? \d)/i;
export const IMAGE_WIDTH = 960;

export const imageUrl = (file) => `${SITE}/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${IMAGE_WIDTH}`;
export const imagePage = (file) => `${SITE}/wiki/File:${encodeURIComponent(file)}`;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#039': "'", nbsp: ' ' };
const plain = (html = '') => html
  .replace(/<[^>]+>/g, '')
  .replace(/&(#?\w+);/g, (whole, name) => ENTITIES[name] ?? whole)
  .replace(/\s+/g, ' ')
  .trim();

const BATCH = 50; // the most the API takes in one request

const LONGEST_CREDIT = 90; // the credit links to the picture's page, which has the rest

function readAuthor(author) {
  if (!author || /unknown/i.test(author)) return 'Unknown author';
  return author.length > LONGEST_CREDIT ? 'see credit on Commons' : author;
}

function readDetails(file, page) {
  const info = page?.imageinfo?.[0];
  if (!info) throw new Error(`No picture on Commons called "${file}"`);
  const licence = plain(info.extmetadata.LicenseShortName?.value);
  if (!FREE.test(licence)) throw new Error(`"${file}" is not free to reuse (${licence || 'no licence given'})`);
  return { author: readAuthor(plain(info.extmetadata.Artist?.value)), licence, width: info.width, height: info.height };
}

/** Looks up many pictures at once. Returns { details, problems }. */
export async function fetchImageDetails(files, fetcher = fetch) {
  const details = {};
  const problems = [];
  for (let i = 0; i < files.length; i += BATCH) {
    const batch = files.slice(i, i + BATCH);
    const query = new URLSearchParams({
      action: 'query', prop: 'imageinfo', iiprop: 'size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist',
      format: 'json', formatversion: '2', titles: batch.map((file) => `File:${file}`).join('|'),
    });
    const response = await fetcher(`${SITE}/w/api.php?${query}`, { headers: { 'User-Agent': 'story-source-reader/0.1' } });
    if (!response.ok) throw new Error(`Commons request failed (${response.status}). Wait a minute and try again.`);
    const pages = new Map((await response.json()).query.pages.map((page) => [page.title, page]));
    for (const file of batch) {
      try { details[file] = readDetails(file, pages.get(`File:${file}`)); } catch (error) { problems.push(error.message); }
    }
  }
  return { details, problems };
}
