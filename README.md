# Abdul Sami's portfolio

My site, hand-built with React, TypeScript and Tailwind. Two things in it are worth a look at the
code:

- **A neural network that trains while you watch.** Five pretend hospitals each hold one slice of a
  picture of an eye. They train one shared model and never swap their records. Unplug a hospital and
  the model goes blind in that part. Remove the server and they pass what they learned straight to
  each other. It is real federated averaging on a 564-weight network, in `src/federated/`.
- **A site that dresses for the day.** Snow settles on the cards in winter. Lanterns come out in
  Ramadan, and it rains here when it rains near you. Ramadan and Eid come from the Islamic calendar
  in the browser, so nobody has to update them. The code is in `src/season/`.

## See another day

Add `?scene=` to the address: `new-year`, `ramadan`, `eid-al-fitr`, `eid-al-adha`,
`independence-day`, `christmas`, `winter`, `spring`, `summer`, `autumn`, `rain` or `snow`. The button
in the top bar does the same, and turns everything off.

## Change something

| To change | Edit |
| --- | --- |
| Name, role, email, links, the site's address | `src/content/site.ts` |
| Projects and live products | `src/content/work.ts` |
| Papers | `src/content/papers.ts` |
| Jobs, skills, degree, hackathons, articles | `src/content/about.ts` |
| Certificates | `src/content/certificates.ts`, with pictures in `public/certificates/` |
| Page titles and link previews | `src/content/pages.ts` |
| Résumé | `public/Abdul-Sami-Resume.pdf` |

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

The tests need Node 22.6 or newer. Vercel deploys every push to `main`. The weather comes from `api/sky.js`, which
asks [Open-Meteo](https://open-meteo.com) about the visitor's rough area and stores nothing.

## Credits

[Dela Gothic One](https://fonts.google.com/specimen/Dela+Gothic+One),
[Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and
[Noto Nastaliq Urdu](https://fonts.google.com/noto/specimen/Noto+Nastaliq+Urdu), all under the SIL
Open Font License. Icons by [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org).
