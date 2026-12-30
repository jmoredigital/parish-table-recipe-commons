// Checks src/data/recipes.ts. Used by the build (which stops on any problem) and by the tests.
import { UNITS } from "../data/types";

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const isAmount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/** Returns one plain-English message per problem; an empty list means the data is fine. */
export function validateRecipes(recipes: readonly unknown[], categoryNames: readonly string[]): string[] {
  const problems: string[] = [];
  const seen = new Map<string, number>();
  const units = new Set<string>(UNITS);

  recipes.forEach((raw, index) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const where = isText(r["title"]) ? `"${r["title"]}"` : isText(r["id"]) ? `"${r["id"]}"` : `Recipe #${index + 1}`;
    const say = (message: string) => problems.push(`${where}: ${message}`);

    const id = r["id"];
    if (!isText(id)) say("is missing an id.");
    else if (!ID.test(id)) say(`id "${id}" must be lowercase letters and numbers joined by dashes, like "apple-pie".`);
    else if (seen.has(id)) say(`id "${id}" is already used by recipe #${seen.get(id)! + 1}. Every id must be different.`);
    else seen.set(id, index);

    if (!isText(r["title"])) say("is missing a title.");
    if (!isText(r["contributor"])) say("is missing a contributor name.");

    const category = r["category"];
    if (!isText(category) || !categoryNames.includes(category)) {
      say(`category "${String(category)}" is not in src/data/categories.ts. Use one of: ${categoryNames.join(", ")}.`);
    }

    if (!isAmount(r["servings"])) say("servings must be a number greater than 0.");
    for (const key of ["prepMinutes", "cookMinutes"] as const) {
      const v = r[key];
      if (v != null && !(typeof v === "number" && Number.isFinite(v) && v >= 0)) say(`${key} must be a number of minutes.`);
    }

    const ingredients = r["ingredients"];
    if (!Array.isArray(ingredients) || ingredients.length === 0) say("needs at least one ingredient.");
    else {
      ingredients.forEach((rawIngredient, i) => {
        const x = (rawIngredient ?? {}) as Record<string, unknown>;
        const line = `ingredient ${i + 1}${isText(x["item"]) ? ` (${x["item"]})` : ""}`;
        if (!isText(x["item"])) say(`${line} is missing its item name.`);
        const unit = x["unit"];
        if (unit != null && !(typeof unit === "string" && units.has(unit))) {
          say(`${line} has the unknown unit "${String(unit)}". Allowed units: ${UNITS.join(", ")}.`);
        }
        const q = x["quantity"];
        if (q != null) {
          if (Array.isArray(q)) {
            if (q.length !== 2 || !isAmount(q[0]) || !isAmount(q[1]) || q[0] >= q[1]) {
              say(`${line} has a range that should be two rising numbers, like [2, 3].`);
            }
          } else if (!isAmount(q)) say(`${line} has a quantity that is not a number greater than 0.`);
        } else if (unit != null) say(`${line} has a unit but no quantity.`);
      });
    }

    const steps = r["steps"];
    if (!Array.isArray(steps) || steps.length === 0) say("needs at least one step.");
    else steps.forEach((s, i) => { if (!isText(s)) say(`step ${i + 1} is empty.`); });

    const photo = r["photo"];
    if (photo != null && !(isText(photo) && /^photos\/[^/].*\.(jpe?g|png|webp|avif)$/i.test(photo))) {
      say(`photo should look like "photos/my-picture.jpg" (a file in public/photos), or null.`);
    }
    const tags = r["tags"];
    if (tags != null && !(Array.isArray(tags) && tags.every(isText))) say("tags must be a list of words.");
  });

  return problems;
}

/** Throws one readable error listing every problem. */
export function assertValidRecipes(recipes: readonly unknown[], categoryNames: readonly string[]): void {
  const problems = validateRecipes(recipes, categoryNames);
  if (problems.length === 0) return;
  throw new Error(
    `\n\nThe cookbook data in src/data/recipes.ts has ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n\n` +
      problems.map((p) => `  • ${p}`).join("\n") +
      "\n\nFix the recipe(s) above and build again.\n",
  );
}
