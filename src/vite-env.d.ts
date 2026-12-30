/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public origin of the deployed site, e.g. https://example.github.io (no sub-path). */
  readonly VITE_SITE_URL?: string;
}
