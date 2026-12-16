// The layout every published story follows, so breaks are spread out evenly:
// a picture or side story early on, a clue halfway, perhaps one more picture or
// side story, and the last clue at the end. Limits are in site.config.js.
import { countWords, parseBlocks } from './markdown.js';

const FACTS = { min: 3, max: 5 };

const isBreak = ({ type }) => type === 'image' || type === 'side';

/** Returns a list of problems; an empty list means the story fits. */
export function checkLayout({ parts, clues, facts }, { max, minWordsBetween }) {
  const problems = [];
  if (clues.length !== 2) problems.push(`needs two clues, not ${clues.length}`);
  else if (parts.length !== 2) problems.push('needs a [clue] line about halfway');

  if (facts.length < FACTS.min || facts.length > FACTS.max) problems.push(`needs ${FACTS.min} to ${FACTS.max} facts for the fact box, not ${facts.length}`);

  const halves = parts.map(parseBlocks);
  if (!halves[0].some(isBreak)) problems.push('needs a picture or side story in the first half');
  const total = halves.flat().filter(isBreak).length;
  if (total > max) problems.push(`has ${total} pictures and side stories: use at most ${max}`);

  let words = 0;
  const reachBreak = (name) => {
    if (words < minWordsBetween) problems.push(`has only ${words} words of text between ${name} and the break before it: needs ${minWordsBetween}`);
    words = 0;
  };
  for (const blocks of halves) {
    for (const block of blocks) {
      if (isBreak(block)) reachBreak(block.type === 'image' ? `picture "${block.file}"` : `side story "${block.title}"`);
      else words += countWords(block.text);
    }
    reachBreak('a clue');
  }
  return problems;
}
