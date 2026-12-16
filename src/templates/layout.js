// The frame around every page. Each page supplies { title, description, content }.
import { html } from '../html.js';
import { licenceLink, menuLink, paths, sourceLink, surpriseButton } from './components.js';

export const layout = (ctx, { title, description, content }) => html`<!doctype html>
<html lang="${ctx.config.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title && `${title} · `}${ctx.config.title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="${ctx.link('style.css')}">
<script src="${ctx.link('theme.js')}"></script>
<script type="module" src="${ctx.link('app.js')}"></script>
</head>
<body data-stories="${JSON.stringify(ctx.stories.map((story) => ctx.link(paths.story(story))))}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <a class="site-title" href="${ctx.link(paths.home)}">${ctx.config.title}</a>
  <nav class="menu" aria-label="Main">
    ${menuLink(ctx, paths.home, 'Today')}
    ${menuLink(ctx, paths.calendar, 'Calendar')}
    ${menuLink(ctx, paths.library, 'Library')}
    ${surpriseButton()}
  </nav>
  <button type="button" data-theme-switch hidden></button>
</header>
<main id="main">
${content}
</main>
<footer>
  <aside class="fact" aria-labelledby="fact">
    <h2 id="fact">Random fact</h2>
    <p>${ctx.fact.text}</p>
    <p class="source">Source: ${sourceLink(ctx.fact.source)}</p>
  </aside>
  <p>Adapted from Wikipedia and shared under ${licenceLink()}. <a href="${ctx.link(paths.about)}">About this site</a></p>
</footer>
</body>
</html>
`;
