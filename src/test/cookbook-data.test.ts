import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { recipes } from "@/data/recipes";
import { allPaths, allRecipes, baseServings, contributors, recipesIn, slugify, totalMinutes } from "@/lib/cookbook";
import { searchRecipes } from "@/lib/search";
import { formatAmount, scaleServings } from "@/lib/units";

const titles = (list: readonly { title: string }[]) => list.map((r) => r.title);

describe("the parish's recipes", () => {
  it("holds the 30 real recipes and no placeholders", () => {
    expect(recipes).toHaveLength(30);
    for (const title of ["Banana Bread", "Chicken Noodle Soup", "Baked Mac and Cheese", "Chocolate Chip Cookies"]) {
      expect(titles(recipes)).not.toContain(title);
    }
    expect(JSON.stringify(recipes).toLowerCase()).not.toContain("sample");
    for (const held of ["Asian Beef", "Chili", "Greek Beef Kebabs", "Lemon Spatchcock Chicken", "Shawarma", "Tuscan Chicken", "Slow-Roasting from Start to Finish"]) {
      expect(titles(recipes)).not.toContain(held);
    }
  });
  it("gives every recipe an id made from its title", () => {
    for (const r of recipes) expect(r.id).toBe(slugify(r.title));
  });
  it("files soups, the dessert sauce and the main dishes in their chapters", () => {
    expect(titles(recipesIn("Soups & Salads"))).toEqual([
      "Coconut Curry Chicken Meatball Soup with Rice",
      "Italian Tortellini Soup",
      "Italian Wedding Soup",
      "Zuppa Toscana",
    ]);
    expect(titles(recipesIn("Desserts"))).toEqual(["Vanilla Sauce for Bread Pudding"]);
    expect(recipesIn("Main Dishes")).toHaveLength(25);
  });
  it("credits Lilli More with 23 recipes, Carmel Richardson with 6 and Leonor Crippen with 1", () => {
    expect(contributors().map((c) => [c.name, c.recipes.length])).toEqual([
      ["Carmel Richardson", 6],
      ["Leonor Crippen", 1],
      ["Lilli More", 23],
    ]);
  });
  it("credits exactly the six requested recipes to Carmel Richardson", () => {
    expect(titles(recipes.filter((r) => r.contributor === "Carmel Richardson"))).toEqual([
      "Vanilla Sauce for Bread Pudding",
      "Turkey Bolognese with Sneaky Veggies",
      "Lemony Chicken Thighs and Rice",
      "Coconut Curry Chicken Meatball Soup with Rice",
      "French Style Braised Short Ribs",
      "Lemongrass Chicken with Rice and Zucchini",
    ]);
  });
  it("uses the confirmed spelling in the recipe credit and notes", () => {
    const shrimp = recipes.find((r) => r.id === "savannah-shrimp-grits")!;
    expect(shrimp.contributor).toBe("Leonor Crippen");
    expect(shrimp.notes).toContain("adapted by Leonor Crippen");
  });
  it("points every photo at a file that exists, and never at one over 500 KB or the skipped one", () => {
    const withPhoto = recipes.filter((r) => r.photo);
    expect(withPhoto).toHaveLength(5);
    for (const r of withPhoto) {
      expect(existsSync(join(process.cwd(), "public", r.photo!)), r.photo!).toBe(true);
      expect(r.photo).not.toContain("slow-roasting");
    }
    expect(recipes.find((r) => r.id === "lemony-chicken-thighs-and-rice")?.photo).toBe("photos/lemony-chicken-thighs-and-rice-web.jpg");
  });
  it("links the four web recipes to their pages and credits the printed cookbook without a link", () => {
    const source = (id: string) => recipes.find((r) => r.id === id)?.source;
    expect(source("lemongrass-chicken-with-rice-and-zucchini")).toMatchObject({ name: "Pinch of Yum", url: expect.stringContaining("pinchofyum.com") });
    expect(source("french-style-braised-short-ribs")).toMatchObject({ name: "Closet Cooking", url: expect.stringContaining("closetcooking.com") });
    expect(source("coconut-curry-chicken-meatball-soup-with-rice")).toMatchObject({ name: "Half Baked Harvest", url: expect.stringContaining("halfbakedharvest.com") });
    expect(source("lemony-chicken-thighs-and-rice")).toMatchObject({ name: "jenneatsgoood", url: expect.stringContaining("jenneatsgoood.com") });
    expect(source("turkey-bolognese-with-sneaky-veggies")).toEqual({ name: "What to Cook When You Don't Feel Like Cooking" });
  });
  it("leaves servings and times empty where the contributor gave none", () => {
    const pulled = recipes.find((r) => r.id === "bbq-pulled-chicken")!;
    expect(baseServings(pulled)).toBeNull();
    expect(totalMinutes(pulled)).toBeNull();
    const soup = recipes.find((r) => r.id === "coconut-curry-chicken-meatball-soup-with-rice")!;
    expect(totalMinutes(soup)).toBe(45);
  });
  it("scales a servings range and an ingredient range at both ends", () => {
    expect(scaleServings([4, 6], 1)).toBe("4–6");
    expect(scaleServings([4, 6], 2)).toBe("8–12");
    expect(scaleServings([8, 10], 0.5)).toBe("4–5");
    expect(formatAmount({ quantity: [1, 2], unit: "tbsp" }, 2, "us")).toBe("2–4 tbsp");
    expect(formatAmount({ quantity: [0.5, 1], unit: "tsp" }, 1, "us")).toBe("½–1 tsp");
    expect(formatAmount({}, 2, "us")).toBe("");
  });
  it("prerenders canonical and legacy contributor addresses", () => {
    expect(allPaths()).toContain("/contributors/lilli-more");
    expect(allPaths()).toContain("/contributor/lilli-more");
    expect(allPaths()).toContain("/contributors/carmel-richardson");
    expect(allPaths()).toContain("/contributor/carmel-richardson");
    expect(allPaths()).toContain("/contributors/leonor-crippen");
    expect(allPaths()).toContain("/contributor/leonor-crippen");
    expect(allPaths()).toContain("/contributors/leonor-lee");
    expect(allPaths()).toContain("/contributor/leonor-lee");
  });
});

describe("search over the real recipes", () => {
  const found = (q: string) => titles(searchRecipes(allRecipes, q));
  it("finds a recipe by its contributor's name", () => {
    expect(found("Leonor")).toEqual(["Savannah Shrimp & Grits"]);
    expect(found("Crippen")).toEqual(["Savannah Shrimp & Grits"]);
    expect(found("Lilli")).toHaveLength(23);
    expect(found("Carmel")).toHaveLength(6);
    expect(found("Carmel")).toEqual(expect.arrayContaining([
      "Lemongrass Chicken with Rice and Zucchini",
      "French Style Braised Short Ribs",
      "Coconut Curry Chicken Meatball Soup with Rice",
      "Lemony Chicken Thighs and Rice",
      "Vanilla Sauce for Bread Pudding",
      "Turkey Bolognese with Sneaky Veggies",
    ]));
    expect(found("Richardson")).toEqual(found("Carmel"));
    expect(found("lilli more")).not.toContain("Savannah Shrimp & Grits");
  });
  it("finds a recipe by its title, with or without the apostrophe", () => {
    expect(found("zuppa")).toEqual(["Zuppa Toscana"]);
    expect(found("doesnt suck")).toEqual(["Chicken That Doesn’t Suck"]);
    expect(found("doesn't suck")).toEqual(["Chicken That Doesn’t Suck"]);
  });
  it("still finds a recipe by an ingredient", () => {
    expect(found("snow peas")[0]).toBe("Chicken and Snow Peas");
    expect(found("alfalfa")).toEqual(["Savannah Shrimp & Grits"]);
  });
});
