// Instant, in-the-browser recipe search across title, contributor, ingredients and tags.
import type { Recipe } from "../data/types";

/** Lowercase, accents removed, punctuation turned into spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type Entry = { title: string; all: string };
const index = new WeakMap<Recipe, Entry>();
function entryFor(recipe: Recipe): Entry {
  let entry = index.get(recipe);
  if (!entry) {
    const title = normalize(recipe.title);
    const parts = [recipe.title, recipe.contributor, ...recipe.ingredients.map((i) => i.item), ...(recipe.tags ?? [])];
    entry = { title, all: ` ${parts.map(normalize).join(" ")} ` };
    index.set(recipe, entry);
  }
  return entry;
}

/**
 * Recipes matching every word typed (words may be partial: "choc" finds chocolate).
 * Matches in the title come first; otherwise the cookbook's own order is kept. An empty query returns nothing.
 */
export function searchRecipes<R extends Recipe>(recipes: readonly R[], query: string): R[] {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return [];
  const hits: { recipe: R; rank: number; order: number }[] = [];
  recipes.forEach((recipe, order) => {
    const entry = entryFor(recipe);
    if (!words.every((w) => entry.all.includes(w))) return;
    const inTitle = words.filter((w) => entry.title.includes(w)).length;
    const starts = words.some((w) => ` ${entry.title}`.includes(` ${w}`)) ? 1 : 0;
    hits.push({ recipe, rank: inTitle * 2 + starts, order });
  });
  return hits.sort((a, b) => b.rank - a.rank || a.order - b.order).map((h) => h.recipe);
}
