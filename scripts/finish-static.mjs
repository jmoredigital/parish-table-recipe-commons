// Runs after `vite build --config vite.static.config.ts`.
// Checks the prerendered site in dist/client and adds what a static host needs:
// .nojekyll, robots.txt and a sitemap.xml built from the pages that were actually prerendered.
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const out = join(process.cwd(), "dist", "client");
const fail = (message) => {
  console.error(`\n[build:static] ${message}\n`);
  process.exit(1);
};

if (!existsSync(join(out, "index.html"))) fail("dist/client/index.html is missing — the prerender step did not run.");
if (!existsSync(join(out, "404.html"))) fail("dist/client/404.html (the fallback for deep links) is missing.");

// Every prerendered page, as a path ending in "/" relative to the site root.
const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name === "index.html") {
      const rel = relative(out, dir).split(sep).join("/");
      pages.push({ path: rel ? `${rel}/` : "", html: readFileSync(full, "utf8") });
    }
  }
})(out);
pages.sort((a, b) => a.path.localeCompare(b.path));

// The base path is read back from the built home page (its favicon link), so it is never typed twice.
const home = pages.find((p) => p.path === "")?.html ?? "";
const icon = home.match(/<link[^>]+href="([^"]*)favicon\.(?:svg|png)(?:\?[^"]*)?"/);
if (!icon) fail("Could not find the favicon link in the built home page.");
const base = icon[1] || "/";

// Nothing in the built pages may point outside the base path.
const stray = new Set();
for (const page of pages) {
  for (const m of page.html.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
    if (!m[1].startsWith(base)) stray.add(`${page.path || "(home)"} -> ${m[1]}`);
  }
}
if (stray.size) fail(`These links ignore the base path "${base}":\n  ${[...stray].slice(0, 20).join("\n  ")}`);

writeFileSync(join(out, ".nojekyll"), "");

// Photos that no recipe uses (originals kept in public/photos for later) are left out of the deployed site.
const photoDir = join(out, "photos");
if (existsSync(photoDir)) {
  let code = pages.map((p) => p.html).join("\n");
  (function read(dir) {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) read(full);
      else if (/\.(?:js|mjs)$/.test(name)) code += readFileSync(full, "utf8");
    }
  })(out);
  const dropped = readdirSync(photoDir).filter((name) => !code.includes(`photos/${name}`));
  for (const name of dropped) rmSync(join(photoDir, name));
  if (dropped.length) console.log(`[build:static] Left out ${dropped.length} unused file(s) from photos/: ${dropped.join(", ")}`);
}

const noindex = /<meta[^>]+name="robots"[^>]+noindex/i.test(home);
const origin = (process.env.VITE_SITE_URL || process.env.SITE_URL || "").replace(/\/+$/, "");
const robots = ["User-agent: *", noindex ? "Disallow: /" : "Allow: /"];

if (noindex) {
  console.log("[build:static] noindex is on in src/config/site.ts: robots.txt disallows everything and no sitemap is written.");
} else if (!origin) {
  console.warn(
    "[build:static] No sitemap.xml written: set VITE_SITE_URL (e.g. https://your-name.github.io) so it can list full addresses. The GitHub workflow sets it automatically.",
  );
} else {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    // /contributor/<name>/ is a second address for /contributors/<name>/ (its canonical), so only the latter is listed.
    .filter((p) => p.path !== "not-found/" && !p.path.startsWith("contributor/") && !/<meta[^>]+name="robots"[^>]+noindex/i.test(p.html))
    .map((p) => `  <url><loc>${origin}${base}${p.path}</loc><lastmod>${today}</lastmod></url>`);
  writeFileSync(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
  );
  robots.push("", `Sitemap: ${origin}${base}sitemap.xml`);
  console.log(`[build:static] sitemap.xml lists ${urls.length} pages under ${origin}${base}`);
}
writeFileSync(join(out, "robots.txt"), `${robots.join("\n")}\n`);

console.log(`[build:static] Ready: dist/client (${pages.length} pages, base path "${base}"). Preview it with: bun run preview:static`);

// Unknown addresses load the real prerendered not-found page, avoiding a mismatched hydration
// between the SPA shell (built at home) and a missing route. Known recipe/category links stay intact.
const fallbackFile = join(out, "404.html");
const known = pages.map(p => base + p.path);
const guard = `<script>if(!${JSON.stringify(known)}.includes(location.pathname.replace(/\\/?$/, '/')))location.replace(${JSON.stringify(base + "not-found/")});</script>`;
writeFileSync(fallbackFile, readFileSync(fallbackFile, "utf8").replace("<head>", "<head>" + guard));
