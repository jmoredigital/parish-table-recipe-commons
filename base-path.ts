/**
 * THE ONE PLACE THE BASE PATH IS READ.
 *
 * The site can live at a domain root ("/") or under a sub-path such as GitHub Pages'
 * https://<user>.github.io/<repo>/ ("/<repo>/"). Set the BASE_PATH environment variable when building;
 * it defaults to "/". Both Vite configs pass this to Vite's `base`, and the app reads it back from
 * import.meta.env.BASE_URL (src/lib/base.ts) for the router, links, images and icons.
 */
export function readBasePath(env: Record<string, string | undefined> = process.env): string {
  const raw = (env["BASE_PATH"] ?? "").trim();
  if (!raw || raw === "/") return "/";
  return `/${raw.replace(/^\/+|\/+$/g, "")}/`;
}
