# Holy Trinity Parish Cookbook

A public, read-only recipe website where the women of Holy Trinity Parish share their recipes.

It is a **static site**: plain HTML, CSS and JavaScript files. There is no server, database, sign-in,
analytics or tracking, and the fonts are bundled with the site. It is hosted free on GitHub Pages.

## Where things live

| What | File |
| --- | --- |
| **All the recipes** | `src/data/recipes.ts` (instructions are at the top of the file) |
| The chapters (categories) and their order | `src/data/categories.ts` |
| Parish name, full name and address, book title, welcome text, logo, copyright name | `src/config/site.ts` |
| Recipe photos | `public/photos/` |
| Parish logo | `public/logo.png`, shown by `logo: "logo.png"` in `src/config/site.ts` (drop in a new file and change the name to swap it) |
| Browser-tab icon, phone home-screen icon, link-preview picture | `public/favicon.png` (32px, round), `public/apple-touch-icon.png` (180px), `public/icon-512.png` — the logo on the site's cream colour so it shows on dark tabs |
| Colours, fonts and type sizes | `src/styles.css` |
| GitHub Pages deployment | `.github/workflows/deploy.yml` |
| The one place the base path is read | `base-path.ts` |

## Adding a recipe

1. Open `src/data/recipes.ts`.
2. Copy an existing recipe, from its `{` to its `},`, and paste it at the **bottom** of the list (just above `];`).
   The recipes lowest in the file appear first under "Recently added".
3. Change the id (unique, lowercase-with-dashes), title, contributor, category, servings, ingredients and steps.
   Amounts are numbers: ½ is `0.5`, ⅓ is `1 / 3`, 1½ is `1.5`, a range is `[2, 3]`.
4. For a photo, put the picture in `public/photos/` and write `photo: "photos/your-file.jpg"`. Without one, the recipe shows the cookbook mark.
5. Commit and push to `main`. The site rebuilds and publishes itself in a couple of minutes.

Servings and times are optional: leave them out when the contributor did not give them and the page simply
does not show them. `servings` may be a range (`[4, 6]`). To credit where a recipe came from, add
`source: { name: "Pinch of Yum", url: "https://..." }` (the `url` is optional); it shows as "Recipe from Pinch of Yum" (add `adapted: true` for "Adapted from …").
Keep photos under 500 KB (about 1600px wide). A file in `public/photos/` that no recipe uses is left out of the built site.
After adding or replacing a file in `public`, raise `ASSET_VERSION` in `src/lib/base.ts` by one.

Each contributor has a page at `/contributors/<name>/` (also reachable at `/contributor/<name>/`), listed under
"Community" in the header. The current 30 recipes (Main Dishes 26, Soups & Salads 4) are credited to **Lilli More (23)**, **Carmel Richardson (6)**
and **Leonor Crippen (1)**.

**The build checks the data.** If an id is used twice, a category or unit is misspelled, or a step is empty,
the build stops with a message naming the recipe to fix, and the live site stays as it was.

## One-time GitHub setup

1. Create a repository on GitHub and push this project to its `main` branch.
2. In the repository go to **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab. The "Deploy to GitHub Pages" workflow runs on every push to `main`
   (or press **Run workflow** to start it by hand).
4. When it finishes, the site is at `https://<your-user>.github.io/<repository-name>/`.

Nothing else needs configuring: the workflow builds with `BASE_PATH=/<repository-name>/` and the Pages address automatically.

### Adding a custom domain later

1. **Settings → Pages → Custom domain**: enter the domain and follow GitHub's DNS instructions.
2. **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   - `BASE_PATH` = `/`
   - `SITE_URL` = `https://your-domain.org` (used for the sitemap and link previews)
3. Run the workflow again (Actions → Deploy to GitHub Pages → Run workflow).

Set `BASE_PATH` to `/` in the same way if the repository is named `<user>.github.io`.

Before the site goes onto the parish's own domain, check the footer: the copyright line should read
"© <this year> Holy Trinity Parish. All rights reserved." (the name comes from `copyrightName` in `src/config/site.ts`; the year updates itself).

## Working on it locally

Use [Bun](https://bun.sh) or npm; the commands are the same.

```sh
bun install            # or: npm install
bun run dev            # or: npm run dev            — live preview while editing
bunx vitest run        # or: npm test               — unit tests
bun run build:static   # or: npm run build:static   — builds the deployable folder: dist/client
bun run preview:static # or: npm run preview:static — serves dist/client the way GitHub Pages does
```

To build exactly as GitHub Pages will, for a repository named `holy-trinity-cookbook`:

```sh
BASE_PATH=/holy-trinity-cookbook/ VITE_SITE_URL=https://<your-user>.github.io bun run build:static
bun run preview:static   # then open http://localhost:4173/holy-trinity-cookbook/
```

`BASE_PATH` defaults to `/`. `VITE_SITE_URL` is only needed for `sitemap.xml` and link-preview addresses; without it the build still works and skips the sitemap.

## How the static build works

- `vite.static.config.ts` prerenders every page (home, search, each category, the contributor index, each contributor, each recipe) to its own `index.html`, so deep links and refreshes work on GitHub Pages.
- `404.html` is the app shell. GitHub Pages serves it for any address without its own file, and the site then shows the right page. Unknown addresses redirect to the prerendered not-found page.
- `scripts/finish-static.mjs` adds `.nojekyll`, `robots.txt` and `sitemap.xml` (built from the pages that were prerendered), and fails the build if any link ignores the base path.
- Search engines only read `robots.txt` at the root of a domain, so under `github.io/<repo>/` it takes effect once a custom domain is used. To ask search engines not to list the site at all, set `noindex: true` in `src/config/site.ts`.

## What visitors' devices remember

Only two things, kept in the browser on their own device and never sent anywhere: the US / Metric choice, and which ingredients are ticked off for each recipe.
