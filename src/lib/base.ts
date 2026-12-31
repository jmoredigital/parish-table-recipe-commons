// The one place the app reads its base path. Vite sets BASE_URL from `base`
// (BASE_PATH in the environment, "/" by default) — see base-path.ts at the project root.
const BASE = import.meta.env.BASE_URL || "/";

/** Base path without a trailing slash: "" at a domain root, "/holy-trinity-cookbook" under a sub-path. */
export const basePath = BASE.replace(/\/+$/, "");

/**
 * Bump this whenever a file in `public` changes (a new logo, a new photo) so browsers
 * that kept the old copy fetch the new one instead of showing the stale file.
 */
const ASSET_VERSION = "5";

/** Address of a file in the public folder: asset("photos/pie.jpg") -> "/holy-trinity-cookbook/photos/pie.jpg?v=5". */
export const asset = (path: string) => `${basePath}/${path.replace(/^\/+/, "")}?v=${ASSET_VERSION}`;
