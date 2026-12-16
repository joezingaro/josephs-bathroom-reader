# Joseph's Bathroom Reader

A true story every day, drawn from Wikipedia, plus a library sorted by reading time. Designed for phones first. A static site with no dependencies beyond Node 22 or newer.

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs every test, including checks on the real stories |
| `npm run serve` | Builds the site and previews it at http://localhost:4173 |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run schedule` | Gives new stories the next free days |
| `npm run images` | Looks up credits for any new pictures |
| `npm run check -- my-story` | Checks one or more stories and shows their length |
| `npm run source -- "Article title"` | Prints a Wikipedia article to write from |

## Where to change things

| To change | Edit |
| --- | --- |
| Site name, categories, colours, length groups | `site.config.js` |
| A story | its file in `content/stories/` |
| Which story appears on which day | `content/schedule.json` |
| Picture credits (filled in for you) | `content/images.json` |
| The random facts in the footer | `content/facts.json` |
| The frame around every page | `src/templates/layout.js` |
| One kind of page | its file in `src/templates/` |
| Pieces used on several pages | `src/templates/components.js` |
| Which pages exist | `src/pages.js` |
| Looks | `public/style.css` |
| What happens in the browser (today's date, ratings, surprises) | `public/app.js` and the small modules it imports |
| The buzzer game: its rules, and how it appears on the page | `public/buzzer.js` and `public/quiz.js` |
| Light and dark mode | `public/theme.js` |

## Adding a story

Add `content/stories/my-story.md`. The file name becomes the web address. Every field is required, and reading time and length group are worked out for you.

```
---
title: A Title
dek: One sentence that makes you want to read it.
category: science
clue category: A Jeopardy-style category, playful if it fits
clue: A clue about the first half of the story
response: What is the answer?
clue category 2: Another category
clue 2: A clue about the second half
response 2: Who is the answer?
fact 1: 1917 | The year it happened
fact 2: 1,782 | People killed, at least
fact 3: 2.9 kilotons | The force of the blast
sources: First Wikipedia Article; Second Wikipedia Article
---

Paragraphs, separated by blank lines. *Italics* and **bold** work.

![What the picture shows, for people who cannot see it | The caption.](Exact file name on Wikimedia Commons.jpg)

## A subhead

More paragraphs.

[clue]

## Another subhead

> A side story's title | One to three sentences that tell a tiny extra story.

More paragraphs.
```

Then run `npm run images` (looks up picture credits), `npm run check -- my-story` and `npm run schedule` (gives it a day).

## The layout standard

Breaks are spread evenly through the text and never sit back to back. `npm test` enforces this; the limits are in `site.config.js`.

1. **Early in the first half:** a picture. If there is no good free one, a side story.
2. **About halfway:** `[clue]`, which shows the first clue. It is about the half just read.
3. **In the second half:** one more picture or side story, only if there is room. Many stories are better without it.
4. **The end:** the second clue, about the second half, then the fact box.

There must be at least 80 words of text before the first break and between any two breaks.

- **Pictures** come from Wikimedia Commons and must be free to reuse. The caption should tell the reader something that is not in the story. Avoid plain portraits when something more interesting exists.
- **Side stories** are related but separate: something new, with its own small payoff. Never a lone number or a repeat of the text.
- **The fact box** is a recap for Jeopardy: three to five of the story's most important facts, such as years, numbers, names and places. Each is a short value, a bar and what it means. Every one must already be in the story.
- **Clues** should sound like the real show and have one clear answer, found in the story. Neither the clue nor its category may contain the answer.

## Editorial rules

- Every fact, caption and side story comes from the Wikipedia articles listed in `sources`, or from the picture's own description. Retell in fresh words.
- **If accounts differ, say so.** Do not pick one version and state it as fact. Give it to whoever tells it ("by his own account"), or mention the other version. Being brief is no excuse.
- Favour things that come up on Jeopardy.
- No American history or presidents as subjects. Americans may appear in wider world stories.
- Lean slightly Canadian, and use Canadian spelling.

## Style

- **Reader:** a curious adult, at magazine level.
- **Voice:** plain, dry and warm. Short sentences. Let the fact be the joke. No clichés or fake suspense.
- **Opening:** start in the middle of a scene, not with background.
- **Length:** 600 to 950 words, or 450 to 700 for smaller subjects such as word origins. Use the room for people, causes, mistakes and what happened afterwards, not padding.
- **Subheads:** three to five, short and plain.
- **Salty material:** fine, if it is accurate. Do not tone down real quotes.
- **Honesty:** say when something is disputed or a legend. Busting a myth makes a good ending.
- **Indigenous and religious traditions:** say whose tradition it is, and treat it with respect.

## Story of the day

`content/schedule.json` holds a start date and an ordered list: one story per day. New stories go on the end, so past days never change. The reader's own clock decides what today is. If the list runs out, it starts again from the top.

The schedule controls what is featured, not what is available: every story is always in the library.

Ratings, the best buzzer time and the buzzer switch are stored in the reader's browser, on that device only.

## Working on the code

Write a failing test first, then the code. Anything used twice lives in one place. Stories adapt Wikipedia text, so they are shared under CC BY-SA 4.0.

## Publishing

`.github/workflows/pages.yml` tests, builds and publishes each push to `main`. Once, on GitHub, set Settings > Pages > Source to "GitHub Actions".
