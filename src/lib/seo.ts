import { site } from "../config/site";
import { basePath } from "./base";

/** Page <head> entries: title, description, Open Graph and (when the site address is known) canonical link. */
export function pageHead({ title, description, path }: { title?: string; description?: string; path: string }) {
  const fullTitle = title ? `${title} — ${site.title}` : site.title;
  const text = description ?? site.description;
  const clean = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}/`;
  const url = site.siteUrl ? `${site.siteUrl}${basePath}${clean}` : null;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: text },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: text },
      { property: "og:type", content: path.startsWith("/recipes/") ? "article" : "website" },
      { property: "og:site_name", content: site.title },
      { name: "twitter:card", content: "summary" },
      ...(url
        ? [
            { property: "og:url", content: url },
            // Link previews need a full address, so the picture is only added when the site address is known.
            { property: "og:image", content: `${site.siteUrl}${basePath}/icon-512.png` },
            { name: "twitter:image", content: `${site.siteUrl}${basePath}/icon-512.png` },
          ]
        : []),
    ],
    links: url ? [{ rel: "canonical", href: url }] : [],
  };
}
