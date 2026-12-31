// Read-only helpers over the recipe data: categories, contributors, times.
import { categories, type Category, type CategoryName } from "../data/categories";
import { recipes } from "../data/recipes";
import type { Recipe } from "../data/types";

export type CookbookRecipe = Recipe<CategoryName>;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const allRecipes: readonly CookbookRecipe[] = recipes;

// Old contributor addresses stay as static redirects after the name correction.
export const legacyContributorPaths = ["/contributors/leonor-lee", "/contributor/leonor-lee"] as const;
export const findRecipe = (id: string) => allRecipes.find((r) => r.id === id);
export const findCategory = (slug: string): Category | undefined => categories.find((c) => c.slug === slug);
export const categoryOf = (recipe: CookbookRecipe): Category | undefined =>
  categories.find((c) => c.name === recipe.category);
/** Lists inside a chapter or a kitchen read A to Z by title, like a cookbook index. */
export const byTitle = <R extends { title: string }>(list: readonly R[]): R[] =>
  [...list].sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
export const recipesIn = (name: CategoryName) => byTitle(allRecipes.filter((r) => r.category === name));

/** Newest first: recipes are added at the bottom of src/data/recipes.ts. */
export const recentRecipes = (count: number) => [...allRecipes].reverse().slice(0, count);

export interface Contributor {
  name: string;
  slug: string;
  recipes: CookbookRecipe[];
}

/** Everyone who shared a recipe, A to Z by name as printed. */
export function contributors(): Contributor[] {
  const map = new Map<string, Contributor>();
  for (const recipe of allRecipes) {
    const name = recipe.contributor.trim();
    const slug = slugify(name);
    const found = map.get(slug);
    if (found) found.recipes.push(recipe);
    else map.set(slug, { name, slug, recipes: [recipe] });
  }
  for (const person of map.values()) person.recipes = byTitle(person.recipes);
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}
export const findContributor = (slug: string) => contributors().find((c) => c.slug === slug);

export function totalMinutes(recipe: Pick<Recipe, "prepMinutes" | "cookMinutes" | "totalMinutes">): number | null {
  if (recipe.totalMinutes != null) return recipe.totalMinutes;
  if (recipe.prepMinutes == null && recipe.cookMinutes == null) return null;
  return (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0);
}

/** 75 -> "1 hr 15 min", 60 -> "1 hr", 20 -> "20 min". */
export function formatMinutes(minutes: number | null | undefined): string {
  if (minutes == null) return "—";
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

/** The lower number of a recipe's servings (what the size buttons multiply), or null when nobody knows. */
export const baseServings = (recipe: Pick<Recipe, "servings">): number | null =>
  recipe.servings == null ? null : Array.isArray(recipe.servings) ? recipe.servings[0] : recipe.servings;

export const countLabel = (n: number) => `${n} recipe${n === 1 ? "" : "s"}`;

/** Every page address the static build prerenders. */
export function allPaths(): string[] {
  return [
    "/",
    "/search",
    "/not-found",
    "/contributors",
    ...categories.map((c) => `/category/${c.slug}`),
    ...contributors().map((c) => `/contributors/${c.slug}`),
    // The same pages under the singular address, for links typed or shared that way (canonical: /contributors/).
    ...contributors().map((c) => `/contributor/${c.slug}`),
    ...legacyContributorPaths,
    ...allRecipes.map((r) => `/recipes/${r.id}`),
  ];
}
