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
  /** How many people it serves: 8, or a range such as [4, 6]. Leave out when it is not known. */
  servings?: Quantity;
  /** What it makes, e.g. "24 cookies" or "1 loaf". */
  yield?: string;
  prepMinutes?: number;
  cookMinutes?: number;
  /** Only when the total is not simply prep + cook. */
  totalMinutes?: number;
  /** Words for a time that is not a plain number: "About 2 hours for the sauce". */
  timeNote?: string;
  ingredients: Ingredient[];
  steps: string[];
  notes?: string;
  /** Credit for where the recipe came from, shown as "Recipe from <name>" ("Adapted from <name>" with `adapted: true`). With `url` the name is a link. */
  source?: { name: string; url?: string; adapted?: boolean };
  /** A file in public/photos, written as "photos/apple-pie.jpg", or null for no photo. */
  photo?: string | null;
  tags?: string[];
}
