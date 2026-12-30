/**
 * ============================================================================
 *  HOLY TRINITY PARISH COOKBOOK — ALL THE RECIPES LIVE IN THIS ONE FILE
 * ============================================================================
 *
 *  HOW TO ADD A RECIPE
 *  1. Copy one whole recipe below, from its opening `{` to its closing `},`.
 *  2. Paste it at the BOTTOM of the list, just above the final `];`.
 *     (The newest recipes — the ones lowest in this file — show first under
 *     "Recently added" on the home page.)
 *  3. Change the details:
 *       id           unique, lowercase, dashes instead of spaces: "aunt-marys-apple-pie"
 *       title        "Aunt Mary's Apple Pie"
 *       contributor  her name as she would like it printed: "Mary Kowalski"
 *       category     exactly one of the names in src/data/categories.ts
 *       servings     a number: 8
 *       yield        optional words: "1 pie", "24 cookies"
 *       prepMinutes / cookMinutes   optional numbers
 *       ingredients  one line each:
 *                      { quantity: 1.5, unit: "cup", item: "sugar" }
 *                      { quantity: 2, item: "large eggs", note: "beaten" }
 *                      { quantity: [2, 3], unit: "tbsp", item: "milk" }      (a range: 2 to 3)
 *                      { item: "salt and pepper", note: "to taste" }          (no amount)
 *                      { quantity: 1, unit: "cup", item: "powdered sugar", group: "For the frosting" }
 *                    Amounts are plain numbers: ½ is 0.5, ¼ is 0.25, ¾ is 0.75,
 *                    ⅓ is 1 / 3, ⅔ is 2 / 3, 1½ is 1.5. The site prints them as ½, ⅓ and so on.
 *                    Units allowed: tsp, tbsp, cup, fl oz, pint, quart, gallon, oz, lb, g, kg, ml, l,
 *                    pinch, dash, clove, can, package, stick, piece, whole, slice, stalk, sprig,
 *                    bunch, head, jar, envelope. Leave `unit` out for things you just count (eggs, onions).
 *       steps        one piece of text per step, in order. Write oven temperatures as 350°F
 *                    so the Metric switch can show them in °C.
 *       notes        optional tips
 *       source       optional, e.g. "From my grandmother's recipe box"
 *       photo        "photos/apple-pie.jpg" after putting the picture in public/photos, or null
 *       tags         optional search words: ["thanksgiving", "make ahead"]
 *  4. Delete the four sample recipes once real ones are in. Everything marked
 *     `sample: true` shows a "Sample recipe — will be replaced" label; with no
 *     samples left, the labels disappear by themselves.
 *
 *  The site checks this file every time it is built. If an id is used twice, a
 *  category or unit is misspelled, or a step is empty, the build stops and says
 *  which recipe to fix.
 * ============================================================================
 */
import type { CategoryName } from "./categories";
import type { Recipe } from "./types";

export const recipes: Recipe<CategoryName>[] = [
  {
    id: "sample-banana-bread",
    title: "Banana Bread",
    contributor: "Sample recipe",
    category: "Breads & Breakfast",
    description: "A simple, moist loaf that uses up the bananas nobody wanted to eat.",
    servings: 10,
    yield: "1 loaf",
    prepMinutes: 15,
    cookMinutes: 60,
    ingredients: [
      { quantity: 3, item: "ripe bananas", note: "mashed" },
      { quantity: 1 / 3, unit: "cup", item: "butter", note: "melted" },
      { quantity: 0.75, unit: "cup", item: "sugar" },
      { quantity: 1, item: "large egg", note: "beaten" },
      { quantity: 1, unit: "tsp", item: "vanilla extract" },
      { quantity: 1, unit: "tsp", item: "baking soda" },
      { quantity: 1, unit: "pinch", item: "salt" },
      { quantity: 1.5, unit: "cup", item: "all-purpose flour" },
    ],
    steps: [
      "Heat the oven to 350°F. Butter a 9x5-inch loaf pan.",
      "In a large bowl, stir the melted butter into the mashed bananas.",
      "Mix in the sugar, egg and vanilla.",
      "Sprinkle the baking soda and salt over the batter and stir them in. Add the flour and mix just until no dry streaks remain.",
      "Pour the batter into the pan. Bake for 55 to 65 minutes, until a toothpick pushed into the centre comes out clean.",
      "Cool in the pan for 10 minutes, then turn out onto a rack to cool completely before slicing.",
    ],
    notes: "The riper the bananas, the sweeter the loaf. A handful of chopped walnuts or chocolate chips can be folded in with the flour.",
    photo: null,
    tags: ["quick bread", "breakfast", "freezes well"],
    sample: true,
  },
  {
    id: "sample-chicken-noodle-soup",
    title: "Chicken Noodle Soup",
    contributor: "Sample recipe",
    category: "Soups & Salads",
    description: "The pot you make when someone is under the weather.",
    servings: 6,
    prepMinutes: 15,
    cookMinutes: 35,
    ingredients: [
      { quantity: 1, unit: "tbsp", item: "olive oil" },
      { quantity: 1, item: "medium onion", note: "diced" },
      { quantity: 2, item: "carrots", note: "peeled and sliced" },
      { quantity: 2, unit: "stalk", item: "celery", note: "sliced" },
      { quantity: 2, unit: "clove", item: "garlic", note: "minced" },
      { quantity: 8, unit: "cup", item: "chicken broth" },
      { quantity: 1, unit: "lb", item: "boneless, skinless chicken breasts" },
      { quantity: 2, item: "bay leaves" },
      { quantity: 0.5, unit: "tsp", item: "dried thyme" },
      { quantity: 6, unit: "oz", item: "wide egg noodles" },
      { quantity: [1, 1.5], unit: "tsp", item: "salt", note: "to taste" },
      { item: "black pepper", note: "to taste" },
      { quantity: 2, unit: "tbsp", item: "fresh parsley", note: "chopped" },
    ],
    steps: [
      "Warm the oil in a large pot over medium heat. Add the onion, carrots and celery and cook for about 5 minutes, until they begin to soften.",
      "Stir in the garlic and cook for 30 seconds.",
      "Pour in the broth. Add the chicken, bay leaves and thyme. Bring to a boil, then lower the heat, cover and simmer for 15 to 20 minutes, until the chicken is cooked through.",
      "Lift the chicken out onto a plate and shred it with two forks.",
      "Bring the soup back to a boil and add the noodles. Cook for 6 to 8 minutes, until tender.",
      "Return the chicken to the pot. Take out the bay leaves, season with salt and pepper, and stir in the parsley.",
    ],
    notes: "The noodles soak up broth as the soup sits. Add a splash more broth when reheating.",
    photo: null,
    tags: ["comfort food", "one pot"],
    sample: true,
  },
  {
    id: "sample-baked-mac-and-cheese",
    title: "Baked Mac and Cheese",
    contributor: "Sample recipe",
    category: "Main Dishes",
    description: "Creamy underneath, golden and crisp on top.",
    servings: 8,
    prepMinutes: 20,
    cookMinutes: 30,
    ingredients: [
      { quantity: 1, unit: "lb", item: "elbow macaroni" },
      { quantity: 4, unit: "tbsp", item: "butter" },
      { quantity: 0.25, unit: "cup", item: "all-purpose flour" },
      { quantity: 3, unit: "cup", item: "milk" },
      { quantity: 0.5, unit: "tsp", item: "salt" },
      { quantity: 0.25, unit: "tsp", item: "black pepper" },
      { quantity: 0.5, unit: "tsp", item: "dry mustard" },
      { quantity: 12, unit: "oz", item: "sharp cheddar cheese", note: "shredded" },
      { quantity: 0.5, unit: "cup", item: "breadcrumbs", group: "For the topping" },
      { quantity: 2, unit: "tbsp", item: "butter", note: "melted", group: "For the topping" },
    ],
    steps: [
      "Heat the oven to 375°F. Butter a 9x13-inch baking dish.",
      "Cook the macaroni in salted boiling water until just tender, 1 minute less than the package says. Drain.",
      "Melt the butter in a large saucepan over medium heat. Whisk in the flour and cook for 1 minute.",
      "Slowly whisk in the milk. Cook, stirring, for 5 to 7 minutes, until the sauce thickens enough to coat a spoon. Stir in the salt, pepper and mustard.",
      "Take the pan off the heat and stir in the cheese, a handful at a time, until melted. Fold in the macaroni and pour everything into the baking dish.",
      "Toss the breadcrumbs with the melted butter and scatter them over the top.",
      "Bake for 25 to 30 minutes, until bubbling at the edges and golden on top. Let it rest for 5 minutes before serving.",
    ],
    photo: null,
    tags: ["potluck", "casserole", "kids"],
    sample: true,
  },
  {
    id: "sample-chocolate-chip-cookies",
    title: "Chocolate Chip Cookies",
    contributor: "Sample recipe",
    category: "Cookies & Bars",
    description: "Crisp at the edges, soft in the middle.",
    servings: 24,
    yield: "48 cookies",
    prepMinutes: 15,
    cookMinutes: 10,
    ingredients: [
      { quantity: 2.25, unit: "cup", item: "all-purpose flour" },
      { quantity: 1, unit: "tsp", item: "baking soda" },
      { quantity: 1, unit: "tsp", item: "salt" },
      { quantity: 2, unit: "stick", item: "butter", note: "softened" },
      { quantity: 0.75, unit: "cup", item: "granulated sugar" },
      { quantity: 0.75, unit: "cup", item: "brown sugar", note: "packed" },
      { quantity: 1, unit: "tsp", item: "vanilla extract" },
      { quantity: 2, item: "large eggs" },
      { quantity: 2, unit: "cup", item: "semi-sweet chocolate chips" },
    ],
    steps: [
      "Heat the oven to 375°F.",
      "In a small bowl, stir together the flour, baking soda and salt.",
      "In a large bowl, beat the butter, both sugars and the vanilla until creamy. Beat in the eggs one at a time.",
      "Gradually mix in the flour mixture, then stir in the chocolate chips.",
      "Drop rounded tablespoons of dough onto ungreased baking sheets, a couple of inches apart.",
      "Bake for 9 to 11 minutes, until golden brown. Cool on the sheets for 2 minutes, then move to a rack.",
    ],
    notes: "The dough keeps in the refrigerator for up to three days, and baked cookies freeze well.",
    photo: null,
    tags: ["bake sale", "christmas", "kids"],
    sample: true,
  },
];
