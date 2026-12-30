/**
 * The cookbook's chapters.
 *
 * - To change the order on the home page, move the lines.
 * - `name` is what a recipe's `category` must match exactly.
 * - `slug` is the page address (/category/<slug>/); keep it lowercase with dashes, and avoid changing it once the site is live.
 */
export const categories = [
  {
    name: "Appetizers & Snacks",
    slug: "appetizers-snacks",
    description: "Dips, nibbles and small bites to start things off.",
  },
  {
    name: "Breads & Breakfast",
    slug: "breads-breakfast",
    description: "Loaves, muffins, rolls and good mornings.",
  },
  {
    name: "Soups & Salads",
    slug: "soups-salads",
    description: "Warm pots and fresh bowls.",
  },
  {
    name: "Main Dishes",
    slug: "main-dishes",
    description: "Casseroles, roasts and weeknight suppers.",
  },
  {
    name: "Sides",
    slug: "sides",
    description: "Vegetables, potatoes and everything that goes alongside.",
  },
  {
    name: "Desserts",
    slug: "desserts",
    description: "Cakes, pies, puddings and sweet endings.",
  },
  {
    name: "Cookies & Bars",
    slug: "cookies-bars",
    description: "Cookie-jar favourites and pans of bars.",
  },
  {
    name: "Drinks",
    slug: "drinks",
    description: "Punches, teas and something warm for a cold day.",
  },
  {
    name: "Holiday & Feast Days",
    slug: "holiday-feast-days",
    description: "Recipes for Christmas, Easter and the days we celebrate together.",
  },
] as const satisfies readonly { name: string; slug: string; description: string }[];

export type Category = (typeof categories)[number];
export type CategoryName = Category["name"];
