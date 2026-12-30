import { Link } from "@tanstack/react-router";
import { Clock3, UsersRound } from "lucide-react";
import { formatMinutes, slugify, totalMinutes, type CookbookRecipe } from "@/lib/cookbook";
import { scaleServings } from "@/lib/units";
import { RecipeImage } from "./recipe-image";

/**
 * A recipe tile. The whole tile opens the recipe (the title link is stretched over it);
 * the contributor's name sits above that and opens her page instead.
 */
export function RecipeCard({ recipe, priority = false }: { recipe: CookbookRecipe; priority?: boolean }) {
  const total = totalMinutes(recipe);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 active:scale-[0.99]">
      <RecipeImage recipe={recipe} priority={priority} zoom className="aspect-[4/3]" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-display text-[20px] font-semibold leading-snug">
          <Link to="/recipes/$id/" params={{ id: recipe.id }} className="after:absolute after:inset-0 after:rounded-2xl">
            {recipe.title}
          </Link>
        </h3>
        <p className="text-small text-muted-foreground">
          From the kitchen of{" "}
          <Link
            to="/contributors/$slug/"
            params={{ slug: slugify(recipe.contributor) }}
            className="relative z-10 -my-3 inline-block py-3 font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            {recipe.contributor}
          </Link>
        </p>
        {(total != null || recipe.servings != null) && (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1 text-small text-muted-foreground">
            {total != null && (
              <span className="flex items-center gap-1.5">
                <Clock3 className="size-4 shrink-0" />
                {formatMinutes(total)}
              </span>
            )}
            {recipe.servings != null && (
              <span className="ml-auto flex items-center gap-1.5 rounded-full bg-surface-soft px-3 py-1 text-xs font-semibold text-foreground">
                <UsersRound className="size-3.5 shrink-0" />
                Serves {scaleServings(recipe.servings, 1)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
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
