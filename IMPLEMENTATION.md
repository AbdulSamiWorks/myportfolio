# Portfolio Overhaul — Implementation Log

A comprehensive rebuild of the portfolio: a unified design system, full SEO/GEO
infrastructure, code-splitting, new pages, a real contact form, and fixes for
every known content/logic bug. This document is the record of what changed and
how to configure it.

> Live domain: **https://abdulsami.xyz** · Stack: Vite + React 18 + TypeScript + Tailwind + Framer Motion · Deploy: Vercel
> Build status: ✅ `npm run build` passes; every route is code-split into its own chunk.

---

## 1. Design system (new, unified)

The site previously mixed two clashing visual languages. It now runs on **one
refined neobrutalist system** driven by tokens.

- **`tailwind.config.js`** — added tokens: colors (`cream`, `ink`, `accent`,
  `accent.soft`, `sun`), `boxShadow` (`neo`, `neo-lg`, `neo-xl`, `neo-sun`),
  and keyframes/animations (`marquee`, `fade-up`, `float`).
- **`src/index.css`** — base layer (smooth scroll, custom scrollbar, focus-visible
  rings, text selection), `prefers-reduced-motion` support, and reusable
  component classes:
  - `.neo-btn`, `.neo-btn-outline`, `.neo-btn-accent` — consistent buttons
  - `.neo-card`, `.neo-card-hover` — consistent cards
  - `.neo-chip` — tags/labels
  - `.heading-underline`, `.page-shell`, `.page-inner` — layout primitives

Use these classes everywhere instead of re-declaring borders/shadows ad hoc.

---

## 2. Single source of truth — `src/lib/site.ts`

All identity, links, contact, and headline metrics now live in one file
(`SITE`, `SOCIALS`, `METRICS`, `WEB3FORMS_ACCESS_KEY`). **Never hardcode an
email or social URL in a component again** — import from here.

---

## 3. SEO (search engines)

- **`index.html`** — full `<head>`: description, keywords, author, canonical
  (`abdulsami.xyz`), theme-color, Open Graph, Twitter cards.
- **`src/Components/Seo/Seo.tsx`** — dependency-free per-route head manager.
  Every page sets a unique `<title>` + description + canonical + OG/Twitter on
  navigation. Wired into all pages.
- **`public/robots.txt`** — allows search + AI crawlers, points to sitemap.
- **`public/sitemap.xml`** — all routes with priorities.
- **`public/site.webmanifest`** — PWA/manifest metadata + icons.

## 4. GEO / AEO (AI answer engines)

- **JSON-LD in `index.html`** — `Person` schema (job title, `knowsAbout`,
  `alumniOf`, `sameAs`) **and** a `ScholarlyArticle` schema for the IEEE Access
  paper. This is how ChatGPT / Perplexity / Google AI recognize you as an entity
  and can cite the publication.
- **`public/llms.txt`** — a plain-text, factual brief for LLM crawlers.

> Note: the app is still client-rendered. JSON-LD + meta + llms.txt already
> deliver most of the GEO value. For maximum coverage, the next step is
> prerendering (e.g. `vite-react-ssg`) — see §10.

---

## 5. Performance

- **Code-splitting** — `src/main.tsx` now lazy-loads every route with
  `React.lazy` + `Suspense` and a branded loader. Initial JS dropped ~20%;
  each page is its own chunk.
- **Images** — `loading="lazy"` + `decoding="async"` + explicit dimensions on
  key images to reduce layout shift.
- **Removed auto-playing background music** (downloaded audio + intrusive
  autoplay-on-click) — unprofessional for this audience.
- Cards/animations respect `prefers-reduced-motion`.

---

## 6. Pages & components rebuilt

| Area | What changed |
|---|---|
| **Header** | Consolidated, sticky pill nav with a **scroll-progress bar**, animated logo, refined active states, accessible mobile menu that auto-closes on navigation. Added **Research** to nav. |
| **Footer** | Three-column layout (brand / explore / connect), all data from constants. |
| **Home** (`App.tsx` + `Home.tsx`) | New hero (badge, headline, social buttons), **metrics strip**, **tech marquee**, **featured-publication callout**, achievements, and a "What I do" focus grid. Removed the old nav-duplicate card grid. |
| **About** | Real narrative, sticky portrait + quick-facts (education/location/email), focus-area chips, CTAs. |
| **Projects** | **Category filter + live search + tag chips**, branded placeholders for projects without screenshots, richer accessible modal (focus-safe, Esc/overlay close, real links). Data restructured with `category`/`tags` and honest links (no dead `#`). |
| **Research** (new) | First-class **Research & Publications** page featuring the IEEE Access paper + the federated-learning thesis, with abstracts, tags, and research interests. |
| **Services** | Repositioned from generic web-agency copy to **AI/ML + LLM + research + full-stack** offerings; honest metrics; internal links fixed. |
| **Contact** | **Real form** with validation, honeypot, success/error states, and Web3Forms integration (graceful `mailto` fallback). Replaces the old single button. |
| **Certifications** | Broken placeholder images (`https://your-link/...`) now render a clean fallback card instead of grey "No Image" boxes. |
| **Linktree** | Trimmed likely-dead socials (YouTube/Instagram), wired to constants, restyled. |
| **404** (new) | Branded not-found page; wired as the `*` catch-all route. |
| **ScrollToTop** (new) | Resets scroll on every route change. |

---

## 7. Fork-footprint & content fixes (now fully clean)

- Replaced the template author's email (`tejasnasre120@…`) in the contact and
  events CTAs; standardized on **abdulsami34421@gmail.com**.
- Deleted the large commented-out template data block in `achievementsData.ts`.
- Removed 2 fake placeholder blog posts.
- Fixed Skills icons (missing MS SQL Server icon; Zustand had a Rust icon).
- Fixed Experience labels ("COMPLETED" → "CURRENT"; "Companies: 1" → organization count).
- Converted internal `<a href>` links to `<Link>` (no more full-page reloads).
- README corrected (Vercel, correct handles).

---

## 8. Accessibility

- Skip-to-content link in the layout.
- `focus-visible` outlines globally; `aria-label`s on icon buttons and inputs.
- Projects modal: `role="dialog"`, `aria-modal`, overlay/Esc close.
- Descriptive `alt` text (name + role) instead of "Developer Portrait".

---

## 9. Configuration you should finish

1. **Contact form sending** — get a free key at https://web3forms.com and paste
   it into `WEB3FORMS_ACCESS_KEY` in `src/lib/site.ts`. Until then, the form
   gracefully opens the visitor's mail client.
2. **OG image** — currently the avatar. For best link previews, design a
   1200×630 branded card and update the `og:image` / `twitter:image` URLs in
   `index.html`.
3. **Favicons** — currently a remote Cloudinary URL. Optionally generate a real
   favicon set (realfavicongenerator.net) into `public/`.
4. **Project screenshots** — projects without images show a branded placeholder.
   Add real screenshots (Cloudinary) and set `image` in
   `src/Components/Project/projects.ts` to upgrade them.

---

## 10. Recommended next steps (optional, higher effort)

- **Prerendering / SSG** (`vite-react-ssg`) — serve real HTML per route for
  maximum SEO/GEO coverage (Bing + AI crawlers that don't run JS).
- **Dark mode** — tokens are in place; add a `dark:` theme + toggle.
- **Certifications** — group/paginate the 60+ entries with a search/filter
  (the data is large; consider featuring specializations).
- **Case studies** — turn 2–3 flagship projects into deep problem→approach→result pages.
- **Real blog** — once there are ≥3 posts, surface the blog more prominently.

See `PORTFOLIO_AUDIT.md` for the full original analysis and rationale.
