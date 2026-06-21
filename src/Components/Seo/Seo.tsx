import { useEffect } from "react";
import { SITE } from "../../lib/site";

interface SeoProps {
  title: string;
  description?: string;
  path?: string;
}

/**
 * Dependency-free head manager. Updates <title>, meta description, canonical,
 * and OG/Twitter title/description on route change. Works for the CSR app and
 * keeps shared links accurate per page.
 */
const setMeta = (selector: string, attr: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    if (selector.includes("property=")) {
      el.setAttribute("property", selector.split('"')[1]);
    } else if (selector.includes("name=")) {
      el.setAttribute("name", selector.split('"')[1]);
    } else if (selector.startsWith("link")) {
      (el as HTMLLinkElement).rel = "canonical";
    }
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

const Seo: React.FC<SeoProps> = ({ title, description, path = "" }) => {
  const fullTitle =
    title === SITE.name ? `${SITE.name} — ${SITE.role}` : `${title} · ${SITE.name}`;
  const desc = description ?? SITE.shortBio;
  const url = `${SITE.domain}${path}`;

  useEffect(() => {
    document.title = fullTitle;
    setMeta('meta[name="description"]', "content", desc);
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", desc);
  }, [fullTitle, desc, url]);

  return null;
};

export default Seo;
