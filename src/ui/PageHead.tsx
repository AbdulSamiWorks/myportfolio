import { useEffect } from "react";
import { MAIN_PICTURE, type PageInfo } from "../content/pages.ts";
import { SITE } from "../content/site.ts";

function setAttribute(selector: string, attribute: string, value: string): void {
  document.head.querySelector(selector)?.setAttribute(attribute, value);
}

/** Keeps the tab title and link preview right while moving between pages. */
export function PageHead({ page }: { page: PageInfo }) {
  useEffect(() => {
    const url = `${SITE.url}${page.path}`;
    const picture = page.picture ?? MAIN_PICTURE;
    document.title = page.title;
    setAttribute('meta[name="description"]', "content", page.description);
    setAttribute('link[rel="canonical"]', "href", url);
    setAttribute('meta[property="og:url"]', "content", url);
    setAttribute('meta[property="og:title"]', "content", page.title);
    setAttribute('meta[property="og:description"]', "content", page.description);
    setAttribute('meta[property="og:image"]', "content", `${SITE.url}${picture.src}`);
    setAttribute('meta[property="og:image:alt"]', "content", picture.alt);
    setAttribute('meta[name="twitter:image"]', "content", `${SITE.url}${picture.src}`);
    setAttribute('meta[name="twitter:title"]', "content", page.title);
    setAttribute('meta[name="twitter:description"]', "content", page.description);
  }, [page]);
  return null;
}
