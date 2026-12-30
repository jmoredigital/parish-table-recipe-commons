/**
 * The static build for GitHub Pages (and any plain file host): `bun run build:static`.
 *
 * Every page is prerendered to real HTML under dist/client, a 404.html app shell catches any other
 * address, and nothing runs on a server. BASE_PATH sets the sub-path (see base-path.ts).
 */
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { readBasePath } from "./base-path";
import { cookbookDataCheck } from "./cookbook-data-check";
import { allPaths } from "./src/lib/cookbook";

export default defineConfig({
  base: readBasePath(),
  plugins: [
    cookbookDataCheck(),
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
      pages: allPaths().map((path) => {
        if (allPaths().length > 10000) throw new Error("The cookbook is too large to prerender: maximum 10,000 pages.");
        return { path: readBasePath().replace(/\/$/, "") + path };
      }),
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        // Every page is listed in `pages` above (src/lib/cookbook.ts → allPaths), so no crawling is needed.
        crawlLinks: false,
        // /recipes/banana-bread -> recipes/banana-bread/index.html, served at /recipes/banana-bread/
        autoSubfolderIndex: true,
        failOnError: true,
      },
      // The app shell, written as 404.html: GitHub Pages serves it for any address without its own file,
      // and the router then shows the right page (or the not-found page).
      spa: { enabled: true, maskPath: "/search?__shell=true", prerender: { outputPath: "/404.html" } },
    }),
    viteReact(),
  ],
});
