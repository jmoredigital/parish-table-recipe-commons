import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { basePath } from "./lib/base";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // The site may live under a sub-path (GitHub Pages: /<repo>/). The base comes from Vite's `base`.
    basepath: basePath || "/",
    // Every page is prerendered to <path>/index.html, so links end with a slash and Pages never redirects.
    trailingSlash: "always",
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
