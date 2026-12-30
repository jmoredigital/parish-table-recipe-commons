/**
 * The shapes used by src/data/recipes.ts and src/data/categories.ts.
 * You should not need to edit this file to add a recipe.
 */

/** Every unit an ingredient may use. To allow a new one, add it here and to UNIT_INFO in src/lib/units.ts. */
export const UNITS = [
  // volume
  "tsp",
  "tbsp",
  "cup",
  "fl oz",
  "pint",
  "quart",
  "gallon",
  "ml",
  "l",
  // weight
  "oz",
  "lb",
  "g",
  "kg",
  // counted things (never converted)
  "pinch",
  "dash",
  "clove",
  "can",
  "package",
  "stick",
  "piece",
  "whole",
  "slice",
  "stalk",
  "sprig",
  "bunch",
  "head",
  "jar",
  "envelope",
] as const;

export type Unit = (typeof UNITS)[number];

/** A single amount (1.5) or a range ([2, 3] means "2 to 3"). */
export type Quantity = number | [number, number];

export interface Ingredient {
  /** Leave out for things like "salt and pepper, to taste". */
  quantity?: Quantity;
  unit?: Unit;
  /** What it is: "all-purpose flour". */
  item: string;
  /** How it is prepared: "softened", "finely chopped". */
  note?: string;
  /** Optional heading, e.g. "For the frosting". Give the same group to every ingredient under it. */
  group?: string;
}

export interface Recipe<Category extends string = string> {
  /** Unique, lowercase, words joined by dashes: "grandmas-apple-pie". It becomes the page address. */
  id: string;
  title: string;
  /** Her name exactly as she would like it printed. */
  contributor: string;
  /** Must match a name in src/data/categories.ts exactly. */
  category: Category;
  description?: string;
  /** How many people it serves (a number, so it can be scaled). */
  servings: number;
  /** What it makes, e.g. "24 cookies" or "1 loaf". */
  yield?: string;
  prepMinutes?: number;
  cookMinutes?: number;
  ingredients: Ingredient[];
  steps: string[];
  notes?: string;
  /** Where the recipe came from, e.g. "Adapted from my mother's recipe card". */
  source?: string;
  /** A file in public/photos, written as "photos/apple-pie.jpg", or null for no photo. */
  photo?: string | null;
  tags?: string[];
  /** Only for the placeholder recipes that ship with the site. */
  sample?: boolean;
}
