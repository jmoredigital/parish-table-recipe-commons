<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Static only.** No backend, Lovable Cloud, Supabase, auth, server functions, AI features, analytics, trackers or font CDNs. Why: the site is hosted free on GitHub Pages as plain files.
- **Base path comes from one place.** `base-path.ts` reads `BASE_PATH` for Vite's `base`; app code uses `basePath` / `asset()` from `src/lib/base.ts` and TanStack `<Link>`. Never hard-code a leading-slash URL to a page or public file. Why: the site must work under `/<repo>/` and at a domain root.
- **Every page is prerendered.** A new route must be added to `allPaths()` in `src/lib/cookbook.ts`; route `to` values end with a slash (`trailingSlash: "always"`). Why: deep links on GitHub Pages need a real `index.html`.
- **Two Vite configs.** `vite.config.ts` is for the Lovable preview; `vite.static.config.ts` + `scripts/finish-static.mjs` produce the deployable `dist/client`. Keep both using `readBasePath()` and `cookbookDataCheck()`.
- **Recipe data is the single source.** `src/data/recipes.ts` and `src/data/categories.ts` use relative imports only (they are loaded by the Vite config); `src/lib/validate-recipes.ts` must fail the build on bad data.
- **Typography.** No uppercase, `tracking-*` or `letter-spacing` label styling anywhere; fonts are Figtree and Fraunces via `@fontsource`. Why: More Digital standard.
- **Motion.** CSS transform/opacity only, IntersectionObserver for reveals, no animation libraries, and reduced motion must be respected.

- **Public files carry a version query.** `asset()` in `src/lib/base.ts` appends `?v=<ASSET_VERSION>`; bump `ASSET_VERSION` whenever a file in `public` changes. Why: browsers and the preview proxy keep the old copy of a same-named file (the logo recolour looked unchanged until the address changed).
