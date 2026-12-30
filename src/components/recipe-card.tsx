import { Link } from "@tanstack/react-router";
import { Clock3, UsersRound } from "lucide-react";
import { formatMinutes, totalMinutes, type CookbookRecipe } from "@/lib/cookbook";
import { RecipeImage } from "./recipe-image";

export const SAMPLE_NOTE = "Sample recipe — will be replaced";

export function RecipeCard({ recipe, priority = false }: { recipe: CookbookRecipe; priority?: boolean }) {
  const total = totalMinutes(recipe);
  return (
    <Link
      to="/recipes/$id/"
      params={{ id: recipe.id }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 active:scale-[0.99]"
    >
      <RecipeImage recipe={recipe} priority={priority} zoom className="aspect-[4/3]" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-display text-[20px] font-semibold leading-snug">{recipe.title}</h3>
        <p className="text-small text-muted-foreground">
          {recipe.sample ? SAMPLE_NOTE : `From the kitchen of ${recipe.contributor}`}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-small text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-4 shrink-0" />
            {total == null ? "Time not given" : formatMinutes(total)}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-surface-soft px-3 py-1 text-xs font-semibold text-foreground">
            <UsersRound className="size-3.5 shrink-0" />
            Serves {recipe.servings}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function RecipeGrid({ recipes, priority = 0 }: { recipes: readonly CookbookRecipe[]; priority?: number }) {
  return (
    <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe, i) => (
        <li key={recipe.id} className="min-w-0">
          <RecipeCard recipe={recipe} priority={i < priority} />
        </li>
      ))}
    </ul>
  );
}
