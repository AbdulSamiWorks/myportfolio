import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { build as bundle } from "esbuild";
import { build, type Plugin } from "vite";
import { PAPERS, doiUrl } from "../src/content/papers.ts";
import { MAIN_PICTURE, NOT_FOUND, PAGES, type PageInfo } from "../src/content/pages.ts";
import { PROJECTS } from "../src/content/work.ts";
import { SIDES } from "../src/content/sides.ts";
import { SITE, SOCIALS } from "../src/content/site.ts";
import { PLACES, type Place, type PlaceId } from "../src/match/places.ts";
import { SKILLS } from "../src/match/skills.ts";

const PAGE_LIST: PageInfo[] = Object.values(PAGES);

/** The file in src/routes that draws each page, so its code can be fetched early. */
const ROUTES: Record<string, string> = {
  [PAGES.home.path]: "Home",
  [PAGES.work.path]: "Work",
  [PAGES.research.path]: "Research",
  [PAGES.certificates.path]: "Certificates",
  [PAGES.about.path]: "About",
  [PAGES.contact.path]: "Contact",
  [PAGES.links.path]: "Links",
  [NOT_FOUND.path]: "NotFound",
};

/**
 * Writes every page out as finished HTML. A phone on a slow connection can read
 * it before any JavaScript has arrived, and so can LinkedIn, WhatsApp, search
 * engines and AI assistants, which mostly don't run JavaScript at all. The
 * sitemap, robots.txt and llms.txt come from the same content.
 */
export function siteFiles(): Plugin {
  let outDir = "dist";
  /** For each route, the files its page needs. */
  const needs = new Map<string, string[]>();
  let font = "";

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
    writeBundle(_, files) {
      for (const file of Object.values(files)) {
        if (file.type === "asset") {
          if (/latin-wght-normal.*\.woff2$/.test(file.fileName)) font = file.fileName;
          continue;
        }
        const route = file.facadeModuleId?.match(/\/src\/routes\/(\w+)\.tsx$/)?.[1];
        const shared = file.imports.filter((name) => !isEntry(files[name]));
        if (route) needs.set(route, [file.fileName, ...shared]);
      }
    },
    async closeBundle() {
      let home: string;
      try {
        home = await readFile(join(outDir, "index.html"), "utf8");
      } catch {
        return; // `vite dev` has no output folder
      }
      const [renderPage, firstPaint] = await Promise.all([pageRenderer(), firstPaintScript()]);
      for (const page of [...PAGE_LIST, NOT_FOUND]) {
        const head = pageHead(firstPaint, font, needs.get(ROUTES[page.path]) ?? []);
        const body = await renderPage(page.path);
        // Functions, because "$&" in a replacement string would mean something else.
        const html = swapPage(home, page)
          .replace('<meta charset="UTF-8" />', (charset) => charset + head)
          .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
        await writePage(outDir, page, html);
      }
      await writeFile(join(outDir, "robots.txt"), robots());
      await writeFile(join(outDir, "sitemap.xml"), sitemap());
      await writeFile(join(outDir, "llms.txt"), llms());
    },
  };
}

function isEntry(file: { type: string; isEntry?: boolean } | undefined): boolean {
  return file?.type === "chunk" && file.isEntry === true;
}

/** Builds the app once more for Node, and returns the function that draws a page. */
async function pageRenderer(): Promise<(path: string) => Promise<string>> {
  const outDir = resolve("node_modules/.tmp/pages");
  await build({
    configFile: false,
    logLevel: "warn",
    plugins: [react()],
    build: { ssr: "src/server.tsx", outDir, emptyOutDir: true },
    ssr: { noExternal: true },
  });
  const { renderPage } = await import(pathToFileURL(join(outDir, "server.js")).href);
  return renderPage;
}

/** src/season/first-paint.ts as one short line of plain JavaScript. */
async function firstPaintScript(): Promise<string> {
  const result = await bundle({
    entryPoints: ["src/season/first-paint.ts"],
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2020",
    write: false,
  });
  return result.outputFiles[0].text.trim();
}

/** What a finished page needs in its head, most urgent first. */
function pageHead(firstPaint: string, font: string, files: string[]): string {
  const allowed = `'sha256-${createHash("sha256").update(firstPaint).digest("base64")}'`;
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${allowed}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self' https://api.crossref.org https://api.web3forms.com",
    "object-src 'none'",
    "base-uri 'self'",
  ].join("; ");
  const early = files.map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`);
  return [
    "",
    `<meta http-equiv="Content-Security-Policy" content="${policy}" />`,
    `<script>${firstPaint}</script>`,
    `<link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin />`,
    ...early,
  ].join("\n    ");
}

/** /about becomes about/index.html. The page for unknown addresses has to be 404.html. */
async function writePage(outDir: string, page: PageInfo, html: string): Promise<void> {
  if (page === NOT_FOUND) return writeFile(join(outDir, "404.html"), html);
  const folder = join(outDir, page.path);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "index.html"), html);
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

/** Gives the page its own title, description, picture and address. */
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
    (project) =>
      `- **${project.name}**: ${project.title}. ${project.summary} (${(project.flow ?? project.numbers?.map(({ value, what }) => `${value} ${what}`) ?? []).join("; ")})`,
  ).join("\n");
  const papers = PAPERS.map(
    (paper) =>
      `- "${paper.title}", ${paper.journal}, ${paper.year}. First author. ${paper.finding} ${doiUrl(paper)}`,
  ).join("\n");
  const skills = (Object.entries(PLACES) as [PlaceId, Place][])
    .map(([id, { title, fact, href }]) => {
      const shown = SKILLS.flatMap(({ name, proof }) => {
        const detail = proof?.[id];
        return detail === undefined ? [] : [detail ? `${name} (${detail})` : name];
      });
      const address = href.startsWith("http") ? href : `${SITE.url}${href}`;
      return `- [${title}](${address}), ${fact}: ${shown.join(", ")}`;
    })
    .join("\n");
  const pages = PAGE_LIST.map((page) => `- [${page.title}](${pageUrl(page)}): ${page.description}`).join(
    "\n",
  );
  return `# ${SITE.name}

> ${SITE.role} at ${SITE.employer}, ${SITE.city}, ${SITE.country}. ${SITE.description}

## Projects
${projects}

## Papers
${papers}

## Skills, and where to check each one
${skills}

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
