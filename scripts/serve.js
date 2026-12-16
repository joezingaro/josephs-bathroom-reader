// Builds the site, then previews dist/ at http://localhost:4173.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import './build.js';

const DIST = new URL('../dist/', import.meta.url);
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript' };
const PORT = process.env.PORT ?? 4173;

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost'); // also collapses any ../
  const path = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
  try {
    const body = await readFile(new URL(`.${path}`, DIST));
    response.writeHead(200, { 'Content-Type': TYPES[path.split('.').pop()] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(PORT, 'localhost', () => console.log(`Preview: http://localhost:${PORT}`));
