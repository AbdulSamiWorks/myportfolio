# Abdul Sami's portfolio

[![Check](https://github.com/AbdulSamiWorks/myportfolio/actions/workflows/check.yml/badge.svg)](https://github.com/AbdulSamiWorks/myportfolio/actions/workflows/check.yml)

My site, hand-built with React, TypeScript and Tailwind. It has two front doors:

| Link | For | Opens with |
| --- | --- | --- |
| `/` | Software and AI roles. Use it in a job CV. | Live products, projects, and an app you can try to break |
| `/research` | Professors and labs. Use it in a research CV. | Published papers, and a model that trains while you watch |

Whoever comes in through the research door keeps the research CV button on every page. What differs
between the two is in `src/content/sides.ts`.

## A link for each application

On either page, paste a job post and press **Make a link for this post**. The link opens the site
with that company's own list at the top: what I can show, where to check it, and what is missing. For
example `/?for=AI+Engineer+at+Acme&ask=python.rag.kubernetes`.

## Worth a look in the code

- **A reader for job posts** (`src/match/`). It marks every skill that has proof on this site and
  picks the fewest places that cover them all. It runs in the browser and sends nothing. The tests
  hold the traps from real posts: "medical insurance" isn't medical AI, "react quickly" isn't React,
  and a bachelor's degree doesn't pass for a master's.
- **Pages that are ready before the code is** (`build/site-files.ts`). The build writes every page
  out as finished HTML, so a slow phone can read it in under a second and search engines see all of
  it. Then React takes over the same page.
- **An app under load** (`src/traffic/`). Shoppers go through a load balancer, three servers, a
  cache and a database. Crash a server, send a rush or turn the cache off. Every request is
  simulated one by one, so the waits on screen are measured.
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
in the top bar does the same. It can also stop everything that moves.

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
Open Font License. Icons by [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org).
