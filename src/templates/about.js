import { html } from '../html.js';
import { licenceLink } from './components.js';

export const aboutPage = (ctx) => ({
  title: 'About',
  description: `About ${ctx.config.title}`,
  content: html`<article>
  <h1>About</h1>
  <div class="body">
    <p>${ctx.config.title} is a true story every day, with a library for when you need longer. Each one has two quiz clues and a fact box.</p>
    <p>The stories are written with the help of AI from Wikipedia articles. Every story names and links the articles it came from, so you can check a fact or read further. Wikipedia can be wrong, and so can a retelling.</p>
    <p>The pictures are free ones from Wikimedia Commons, loaded from its servers. Each has its own credit and licence, and a link to its page.</p>
    <p>Wikipedia's text is shared under ${licenceLink()}, and so are the stories here: you may reuse them if you give credit and share under the same terms.</p>
  </div>
</article>`,
});
