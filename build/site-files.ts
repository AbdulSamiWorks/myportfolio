import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Plugin } from "vite";
import { PAPERS, doiUrl } from "../src/content/papers.ts";
import { MAIN_PICTURE, PAGES, type PageInfo } from "../src/content/pages.ts";
import { PROJECTS } from "../src/content/work.ts";
import { SIDES } from "../src/content/sides.ts";
import { SITE, SOCIALS } from "../src/content/site.ts";

const PAGE_LIST: PageInfo[] = Object.values(PAGES);

/**
 * LinkedIn, WhatsApp and most crawlers don't run JavaScript, so a single-page
 * app shows them the same title for every link. This plugin writes one small
 * HTML file per page with its own title and description, plus the sitemap,
 * robots.txt and llms.txt, all from the same content the pages use.
 */
export function siteFiles(): Plugin {
  let outDir = "dist";
  return {
    name: "site-files",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    // Before Vite reads the links in the file: %SITE_URL% is not a real address.
    transformIndexHtml: {
      order: "pre",
      handler: (html) => fillPage(html, PAGES.home),
    },
    async closeBundle() {
      let home: string;
      try {
        home = await readFile(join(outDir, "index.html"), "utf8");
      } catch {
        return; // `vite dev` has no output folder
      }
      for (const page of PAGE_LIST) {
        if (page.path === "/") continue;
        const folder = join(outDir, page.path);
        await mkdir(folder, { recursive: true });
        await writeFile(join(folder, "index.html"), swapPage(home, page));
      }
      await writeFile(join(outDir, "robots.txt"), robots());
      await writeFile(join(outDir, "sitemap.xml"), sitemap());
      await writeFile(join(outDir, "llms.txt"), llms());
    },
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pageUrl(page: PageInfo): string {
  return page.path === "/" ? `${SITE.url}/` : `${SITE.url}${page.path}`;
}

function fillPage(html: string, page: PageInfo): string {
  return html
    .replaceAll("%TITLE%", escapeHtml(page.title))
    .replaceAll("%DESCRIPTION%", escapeHtml(page.description))
    .replaceAll("%PAGE_URL%", pageUrl(page))
    .replaceAll("%PICTURE%", `${SITE.url}${MAIN_PICTURE.src}`)
    .replaceAll("%PICTURE_ALT%", escapeHtml(MAIN_PICTURE.alt))
    .replaceAll("%SITE_URL%", SITE.url)
    .replace("%STRUCTURED_DATA%", JSON.stringify(structuredData(), null, 2));
}

/** Turns the finished home page into the page for another address. */
function swapPage(homeHtml: string, page: PageInfo): string {
  const picture = page.picture ?? MAIN_PICTURE;
  return homeHtml
    .replaceAll(`${SITE.url}${MAIN_PICTURE.src}`, `${SITE.url}${picture.src}`)
    .replaceAll(escapeHtml(MAIN_PICTURE.alt), escapeHtml(picture.alt))
    .replaceAll(escapeHtml(PAGES.home.title), escapeHtml(page.title))
    .replaceAll(escapeHtml(PAGES.home.description), escapeHtml(page.description))
    .replace(`rel="canonical" href="${pageUrl(PAGES.home)}"`, `rel="canonical" href="${pageUrl(page)}"`)
    .replace(
      `property="og:url" content="${pageUrl(PAGES.home)}"`,
      `property="og:url" content="${pageUrl(page)}"`,
    );
}

function structuredData(): object {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE.url}/#person`,
        name: SITE.name,
        url: `${SITE.url}/`,
        image: `${SITE.url}${SITE.portrait}`,
        jobTitle: SITE.role,
        description: SITE.description,
        email: `mailto:${SITE.email}`,
        worksFor: { "@type": "Organization", name: SITE.employer },
        alumniOf: { "@type": "CollegeOrUniversity", name: "Iqra University" },
        address: {
          "@type": "PostalAddress",
          addressLocality: SITE.city,
          addressCountry: "PK",
        },
        knowsAbout: [
          "Large language models",
          "Retrieval-augmented generation",
          "Federated learning",
          "Python",
          "PyTorch",
          "LangChain",
          "TypeScript",
          "React",
        ],
        sameAs: [SOCIALS.github, SOCIALS.linkedin, SOCIALS.medium, SOCIALS.peerlist],
      },
      ...PAPERS.map((paper) => ({
        "@type": "ScholarlyArticle",
        headline: paper.title,
        datePublished: String(paper.year),
        isPartOf: { "@type": "Periodical", name: paper.journal },
        author: paper.authors.map((name) => ({ "@type": "Person", name })),
        sameAs: doiUrl(paper),
      })),
    ],
  };
}

function robots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`;
}

function sitemap(): string {
  const urls = PAGE_LIST.map((page) => `  <url><loc>${pageUrl(page)}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** A plain-text summary for AI assistants: https://llmstxt.org */
function llms(): string {
  const projects = PROJECTS.map(
    (project) => `- **${project.name}**: ${project.summary} (${project.proof.join("; ")})`,
  ).join("\n");
  const papers = PAPERS.map(
    (paper) =>
      `- "${paper.title}", ${paper.journal}, ${paper.year}. First author. ${paper.finding} ${doiUrl(paper)}`,
  ).join("\n");
  const pages = PAGE_LIST.map((page) => `- [${page.title}](${pageUrl(page)}): ${page.description}`).join(
    "\n",
  );
  return `# ${SITE.name}

> ${SITE.role} at ${SITE.employer}, ${SITE.city}, ${SITE.country}. ${SITE.description}

## Projects
${projects}

## Papers
${papers}

## Pages
${pages}

## Contact
- Email: ${SITE.email}
- GitHub: ${SOCIALS.github}
- LinkedIn: ${SOCIALS.linkedin}
- Résumé: ${SITE.url}${SITE.resume}
- Research CV: ${SITE.url}${SIDES.research.cv.href}
`;
}
