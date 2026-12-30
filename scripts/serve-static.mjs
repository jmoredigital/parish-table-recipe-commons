// A tiny stand-in for GitHub Pages, to check the static build before pushing:
//   bun run build:static && bun run preview:static
// It serves dist/client under the same base path the site was built with, redirects folders to a
// trailing slash, and answers unknown addresses with 404.html (status 404) exactly as Pages does.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "dist", "client");
if (!existsSync(join(root, "index.html"))) {
  console.error("Run `bun run build:static` first.");
  process.exit(1);
}
const icon = readFileSync(join(root, "index.html"), "utf8").match(/<link[^>]+href="([^"]*)favicon\.(?:svg|png)(?:\?[^"]*)?"/);
const base = icon?.[1] || "/";
const port = Number(process.env.PORT || 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".json": "application/json",
};
const send = (res, status, file) => {
  res.writeHead(status, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
};

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let path = decodeURIComponent(url.pathname);
  if (base !== "/" && path === base.slice(0, -1)) {
    res.writeHead(301, { location: base + url.search });
    return res.end();
  }
  if (!path.startsWith(base)) {
    res.writeHead(404, { "content-type": "text/plain" });
    return res.end(`Nothing here. The site is at ${base}`);
  }
  // For testing the deep-link fallback: MISSING=/recipes/some-id/ pretends that page was never prerendered.
  if (process.env.MISSING && path.slice(base.length - 1) === process.env.MISSING) return send(res, 404, join(root, "404.html"));
  const rel = normalize(path.slice(base.length)).replace(/^(\.\.[/\\])+/, "");
  const file = join(root, rel);
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) {
      res.writeHead(301, { location: `${path}/${url.search}` });
      return res.end();
    }
    const index = join(file, "index.html");
    if (existsSync(index)) return send(res, 200, index);
  } else if (existsSync(file)) return send(res, 200, file);
  else if (existsSync(`${file}.html`)) return send(res, 200, `${file}.html`);
  send(res, 404, join(root, "404.html"));
}).listen(port, () => console.log(`Static preview: http://localhost:${port}${base}`));
