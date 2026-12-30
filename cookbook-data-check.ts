import type { Plugin } from "vite";
import { categories } from "./src/data/categories";
import { recipes } from "./src/data/recipes";
import { assertValidRecipes } from "./src/lib/validate-recipes";

/** Stops the build with a plain-English message when src/data/recipes.ts has a mistake. */
export function cookbookDataCheck(): Plugin {
  return {
    name: "cookbook-data-check",
    apply: "build",
    buildStart() {
      assertValidRecipes(recipes, categories.map((c) => c.name));
    },
  };
}
