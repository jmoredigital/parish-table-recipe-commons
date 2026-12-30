import { describe, expect, it } from "vitest";
import { categories } from "@/data/categories";
import { recipes } from "@/data/recipes";
import { assertValidRecipes, validateRecipes } from "@/lib/validate-recipes";

const names = categories.map((c) => c.name);
const good = {
  id: "apple-pie",
  title: "Apple Pie",
  contributor: "Mary Example",
  category: "Desserts",
  servings: 8,
  ingredients: [{ quantity: 6, item: "apples" }, { quantity: 1, unit: "cup", item: "sugar" }, { item: "salt" }],
  steps: ["Peel the apples.", "Bake."],
};

describe("recipe data check", () => {
  it("accepts the recipes that ship with the site", () => {
    expect(validateRecipes(recipes, names)).toEqual([]);
  });
  it("accepts a well-formed recipe", () => {
    expect(validateRecipes([good], names)).toEqual([]);
    expect(() => assertValidRecipes([good], names)).not.toThrow();
  });
  it("rejects a repeated id", () => {
    const problems = validateRecipes([good, { ...good, title: "Second Pie" }], names);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('"Second Pie"');
    expect(problems[0]).toContain("already used");
  });
  it("rejects an id that is not a kebab slug", () => {
    expect(validateRecipes([{ ...good, id: "Apple Pie" }], names)[0]).toContain("lowercase");
  });
  it("rejects an unknown category", () => {
    expect(validateRecipes([{ ...good, category: "Deserts" }], names)[0]).toContain('category "Deserts"');
  });
  it("rejects an unknown unit", () => {
    const bad = { ...good, ingredients: [{ quantity: 1, unit: "cups", item: "sugar" }] };
    expect(validateRecipes([bad], names)[0]).toContain('unknown unit "cups"');
  });
  it("rejects empty steps and missing steps", () => {
    expect(validateRecipes([{ ...good, steps: ["Mix.", "   "] }], names)[0]).toContain("step 2 is empty");
    expect(validateRecipes([{ ...good, steps: [] }], names)[0]).toContain("at least one step");
  });
  it("rejects bad quantities, servings and photos", () => {
    expect(validateRecipes([{ ...good, servings: 0 }], names)[0]).toContain("servings");
    expect(validateRecipes([{ ...good, ingredients: [{ quantity: [3, 2], item: "eggs" }] }], names)[0]).toContain("range");
    expect(validateRecipes([{ ...good, ingredients: [{ quantity: "2", item: "eggs" }] }], names)[0]).toContain("quantity");
    expect(validateRecipes([{ ...good, photo: "/pie.jpg" }], names)[0]).toContain("photo");
  });
  it("lets servings and times be left out, and accepts a servings range", () => {
    const { servings: _servings, ...bare } = good;
    expect(validateRecipes([bare], names)).toEqual([]);
    expect(validateRecipes([{ ...good, servings: [4, 6] }], names)).toEqual([]);
    expect(validateRecipes([{ ...good, servings: [6, 4] }], names)[0]).toContain("servings");
    expect(validateRecipes([{ ...good, totalMinutes: "45" }], names)[0]).toContain("totalMinutes");
  });
  it("checks the source credit", () => {
    expect(validateRecipes([{ ...good, source: { name: "Pinch of Yum", url: "https://pinchofyum.com/x" } }], names)).toEqual([]);
    expect(validateRecipes([{ ...good, source: { name: "A printed cookbook" } }], names)).toEqual([]);
    expect(validateRecipes([{ ...good, source: "Pinch of Yum" }], names)[0]).toContain("source");
    expect(validateRecipes([{ ...good, source: { name: "Site", url: "pinchofyum.com" } }], names)[0]).toContain("https://");
  });
  it("stops the build with one message that lists every problem", () => {
    const bad = [{ ...good, category: "Nope", steps: [""] }];
    expect(() => assertValidRecipes(bad, names)).toThrow(/2 problems[\s\S]*category "Nope"[\s\S]*step 1 is empty/);
  });
});
