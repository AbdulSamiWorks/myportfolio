# Abdul Sami's portfolio

[![Check](https://github.com/AbdulSamiWorks/myportfolio/actions/workflows/check.yml/badge.svg)](https://github.com/AbdulSamiWorks/myportfolio/actions/workflows/check.yml)

My site, hand-built with React, TypeScript and Tailwind. It has two front doors:

| Link | For | Opens with |
| --- | --- | --- |
| `/` | Software and AI roles. Use it in a job CV. | A live AI system you can question and try to break, and the systems I've built |
| `/research` | Professors and labs. Use it in a research CV. | Published papers, and a model that trains while you watch |

Whoever comes in through the research door keeps the research CV button on every page. What differs
between the two is in `src/content/sides.ts`.

## A link for each application

On either page, paste a job post and press **Make a link for this post**. The link opens the site
with that company's own list at the top: what I can show, where to check it, and what is missing. For
example `/?for=AI+Engineer+at+Acme&ask=python.rag.kubernetes`.

## Worth a look in the code

- **A search that understands questions** (`src/ask/`). The box at the top of the home page answers
  from about fifty short facts. It compares words (BM25), meaning and example questions, in your
  browser, with a table of 260 KB that loads when you start to type. 181 casual questions were
  written for it and 40 of them, picked by chance, were put away until the end: it got 28 right
  with its first answer and 35 within its first three. Words alone got 20. When it doesn't know, it
  says so. `src/ask/training/train.py` makes the table again in five seconds.
- **An AI app from the inside** (`src/live/`). That question then travels through a load balancer,
  three servers, a cache, a search and a model. Crash a server, send a rush or turn the cache off.
  Every question is simulated one by one, so the waits on screen are measured.
- **An exam that survives lost internet** (`src/systems/`). Cut the connection in the middle of a
  test. It follows the same rules as my real exam platform, and a test breaks the connection 400
  times to prove that no answer gets lost and none counts twice.
- **Small worlds, drawn by hand** (`src/world/`). The live system, the exam, the assistant and the five
  hospitals use one small kit for soft 3D blocks on a plain canvas: no library, no images. It takes
  the colours and trees of the day, and on every plate stands something that belongs to it: a
  snowman in winter, a lantern in Ramadan, a goat on Eid al-Adha, the flag on 14 August.
- **A reader for job posts** (`src/match/`). It marks every skill that has proof on this site and
  picks the fewest places that cover them all. It runs in the browser and sends nothing. The tests
  hold the traps from real posts: "medical insurance" isn't medical AI, "react quickly" isn't React,
  and a bachelor's degree doesn't pass for a master's.
- **Pages that are ready before the code is** (`build/site-files.ts`). The build writes every page
  out as finished HTML, so a slow phone can read it in under a second and search engines see all of
  it. Then React takes over the same page.
- **A neural network that trains in the browser** (`src/federated/`). Five pretend hospitals train
  one shared model and never swap their records, with a server or without one. It is real federated
  averaging on a 564-weight network.
- **A site that changes with the day** (`src/season/`). Soft snow settles in winter, and it rains
  here when it rains near you. Ramadan, both Eids, 14 August, Christmas and New Year each have their
  own small drawings. Islamic dates come from the calendar in the browser, so nobody updates them.
- **Twelve sets of colours** (`src/season/colours.css`). Every event and season has its own: one
  strong colour for buttons and links, three soft ones for the blocks, and a sky at the top of the
  page. A test checks that every word stays easy to read in all of them.

## See another day

Add `?scene=` to the address: `new-year`, `ramadan`, `eid-al-fitr`, `eid-al-adha`,
`independence-day`, `christmas`, `winter`, `spring`, `summer`, `autumn`, `rain` or `snow`. The button
in the top bar does the same. It can also turn off everything that moves, here and in the demos.

## Change something

| To change | Edit |
| --- | --- |
| Name, email, links, the site's address | `src/content/site.ts` |
| What the two front doors say | `src/content/sides.ts` |
| Projects and live products | `src/content/work.ts` |
| Papers | `src/content/papers.ts` |
| Jobs, how I work, skills, degree, hackathons, articles | `src/content/about.ts` |
| Certificates | `src/content/certificates.ts`, with pictures in `public/certificates/` |
| The skills a job post can ask for, and their proof | `src/match/skills.ts` |
| What the ask box can answer | `src/ask/passages.ts`, then run `src/ask/training/train.py` |
| Page titles and link previews | `src/content/pages.ts` |
| The colours of an event or a season | `src/season/colours.css` |
| Résumé and research CV | the two PDFs in `public/` |

The sitemap, link previews and `llms.txt` are made from these files on every build.

To let the contact form send by itself, get a free key at [web3forms.com](https://web3forms.com) and
paste it into `WEB3FORMS_ACCESS_KEY` in `src/content/site.ts`. Until then the form opens the
visitor's email app with the message ready.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

The tests need Node 22.6 or newer. GitHub runs them on every push, and Vercel deploys `main`. The weather comes from
`api/sky.js`, which asks [Open-Meteo](https://open-meteo.com) about the visitor's rough area and
stores nothing.

## Credits

[Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) and
[Noto Nastaliq Urdu](https://fonts.google.com/noto/specimen/Noto+Nastaliq+Urdu), both under the SIL
Open Font License. The ask box gets its sense of meaning from
[potion-base-8M](https://huggingface.co/minishlab/potion-base-8M) by Minish Lab, under the
[MIT licence](src/ask/training/LICENSE-potion-base-8M.txt). Icons by [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org).
