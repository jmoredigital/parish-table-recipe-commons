// Used by the Lovable preview. The GitHub Pages build uses vite.static.config.ts.
// @lovable.dev/vite-tanstack-config already includes TanStack Start, React, Tailwind, tsconfig paths
// and the rest — do not add those plugins here.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { readBasePath } from "./base-path";
import { cookbookDataCheck } from "./cookbook-data-check";

export default defineConfig({
  plugins: [cookbookDataCheck()],
  vite: { base: readBasePath() },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
});
