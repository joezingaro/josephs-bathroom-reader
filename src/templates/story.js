import { html } from '../html.js';
import { renderMarkdown } from '../markdown.js';
import { accent, licenceLink, paths, sourceLink, storyMeta, surpriseButton } from './components.js';

const RATINGS = [[1, 'Bad'], [2, 'Okay'], [3, 'Great']];

const list = (items) => items.map((item, i) => html`${i > 0 && (i === items.length - 1 ? ' and ' : ', ')}${item}`);

/** The next story in the same category, or in the whole library if it is the only one. */
function nextStory(stories, story) {
  const siblings = stories.filter(({ category }) => category === story.category);
  const pool = siblings.length > 1 ? siblings : stories;
  return pool[(pool.indexOf(story) + 1) % pool.length];
}

const ratingForm = ({ slug }) => html`<fieldset class="rating" data-rate="${slug}" hidden>
    <legend>How was it?</legend>${RATINGS.map(([value, label]) => html`
    <label><input type="radio" name="rating" value="${value}"><span><b>${value}</b> ${label}</span></label>`)}
  </fieldset>`;

const clueCards = (clues) => html`  <section class="clues" aria-label="Quiz">
    <label class="switch" data-buzzer-switch hidden><input type="checkbox" role="switch"> Buzzer game</label>${clues.map(({ category, clue, response }) => html`
    <div class="clue">
      <h2>${category}</h2>
      <p>${clue}</p>
      <details><summary>Show the response</summary><p>${response}</p></details>
      <button type="button" class="bar" data-buzzer hidden></button>
      <p class="bar" data-answer hidden><strong>${response}</strong> <span data-result></span></p>
    </div>`)}
  </section>`;

const factBox = (facts) => facts.length > 0 && html`<section class="fact-box" aria-labelledby="fact-box">
    <h2 id="fact-box">Fact box</h2>
    <dl>${facts.map(({ value, label }) => html`
      <div><dt>${value}</dt><dd>${label}</dd></div>`)}
    </dl>
  </section>`;

export const storyPage = (ctx, story) => {
  const next = nextStory(ctx.stories, story);
  return {
    title: story.title,
    description: story.dek,
    content: html`<article ${accent(story.category)}>
  <header class="banner">
    ${storyMeta(story)}
    <h1>${story.title}</h1>
    <p class="dek">${story.dek}</p>
  </header>
${story.parts.map((part, i) => html`  <div class="body">
${renderMarkdown(part, ctx.images)}
  </div>
${clueCards(i < story.parts.length - 1 ? [story.clues[i]] : story.clues.slice(i))}
`)}  ${factBox(story.facts)}
  ${ratingForm(story)}
  <div class="onward">
    <a rel="next" href="${ctx.link(paths.story(next))}"><span>Next</span> ${next.title}</a>
    ${surpriseButton()}
  </div>
  <p class="sources">Adapted from Wikipedia: ${list(story.sources.map(sourceLink))}. Text under ${licenceLink()}.</p>
</article>`,
  };
};
