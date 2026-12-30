import { describe, expect, it } from "vitest";
import type { Recipe } from "@/data/types";
import { searchRecipes } from "@/lib/search";

const make = (r: Partial<Recipe> & { id: string; title: string }): Recipe => ({
  contributor: "Anna Nowak",
  category: "Desserts",
  servings: 4,
  ingredients: [{ item: "flour" }],
  steps: ["Mix."],
  ...r,
});
const book = [
  make({ id: "a", title: "Banana Bread", ingredients: [{ item: "ripe bananas" }, { item: "walnuts" }], tags: ["breakfast"] }),
  make({ id: "b", title: "Chicken Noodle Soup", contributor: "Maria Rossi", ingredients: [{ item: "chicken broth" }, { item: "celery" }] }),
  make({ id: "c", title: "Walnut Brownies", contributor: "Béatrice Côté", ingredients: [{ item: "cocoa" }, { item: "walnuts" }], tags: ["bake sale"] }),
];
const ids = (q: string) => searchRecipes(book, q).map((r) => r.id);

describe("recipe search", () => {
  it("returns nothing for an empty query", () => {
    expect(ids("")).toEqual([]);
    expect(ids("   ")).toEqual([]);
  });
  it("finds by title, ignoring case and partial words", () => {
    expect(ids("banana")).toEqual(["a"]);
    expect(ids("NOOD")).toEqual(["b"]);
  });
  it("finds by contributor, with or without accents", () => {
    expect(ids("rossi")).toEqual(["b"]);
    expect(ids("beatrice cote")).toEqual(["c"]);
  });
  it("finds by ingredient and puts title matches first", () => {
    expect(ids("walnut")).toEqual(["c", "a"]);
    expect(ids("celery")).toEqual(["b"]);
  });
  it("finds by tag", () => {
    expect(ids("bake sale")).toEqual(["c"]);
    expect(ids("breakfast")).toEqual(["a"]);
  });
  it("needs every word to match", () => {
    expect(ids("walnut cocoa")).toEqual(["c"]);
    expect(ids("banana soup")).toEqual([]);
  });
  it("does not search steps or notes", () => {
    expect(ids("mix")).toEqual([]);
  });
});
