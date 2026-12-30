import { describe, expect, it } from "vitest";
import {
  convertTemperatures,
  formatAmount,
  formatFraction,
  ingredientLine,
  scaleServings,
  scaleYield,
} from "@/lib/units";

describe("kitchen fractions", () => {
  it("prints the fractions a cook expects", () => {
    expect(formatFraction(0.5)).toBe("½");
    expect(formatFraction(1 / 3)).toBe("⅓");
    expect(formatFraction(0.25)).toBe("¼");
    expect(formatFraction(0.75)).toBe("¾");
    expect(formatFraction(1.5)).toBe("1½");
    expect(formatFraction(2)).toBe("2");
    expect(formatFraction(2 / 3)).toBe("⅔");
    expect(formatFraction(2.25)).toBe("2¼");
  });
  it("rounds up to the next whole number when the fraction is nearly one", () => {
    expect(formatFraction(1.98)).toBe("2");
  });
});

describe("scaling", () => {
  it("halves ½ cup to ¼ cup", () => {
    expect(formatAmount({ quantity: 0.5, unit: "cup" }, 0.5, "us")).toBe("¼ cup");
  });
  it("turns small cup amounts into spoons", () => {
    expect(formatAmount({ quantity: 0.25, unit: "cup" }, 0.5, "us")).toBe("2 tbsp");
    expect(formatAmount({ quantity: 1 / 3, unit: "cup" }, 0.5, "us")).toBe("2 tbsp + 2 tsp");
    expect(formatAmount({ quantity: 1, unit: "tbsp" }, 0.5, "us")).toBe("1½ tsp");
  });
  it("halves the amounts the owner checks by hand", () => {
    expect(formatAmount({ quantity: 1, unit: "cup" }, 0.5, "us")).toBe("½ cup");
    expect(ingredientLine({ quantity: 3, item: "eggs" }, 0.5, "us")).toBe("1½ eggs");
  });
  it("never shows less than one pinch or dash", () => {
    expect(formatAmount({ quantity: 1, unit: "pinch" }, 0.5, "us")).toBe("1 pinch");
    expect(formatAmount({ quantity: 1, unit: "dash" }, 0.5, "metric")).toBe("1 dash");
    expect(formatAmount({ quantity: 1, unit: "pinch" }, 3, "us")).toBe("3 pinches");
  });
  it("doubles and triples with plural cups", () => {
    expect(formatAmount({ quantity: 0.75, unit: "cup" }, 2, "us")).toBe("1½ cups");
    expect(formatAmount({ quantity: 1.5, unit: "cup" }, 3, "us")).toBe("4½ cups");
    expect(formatAmount({ quantity: 1, unit: "tsp" }, 3, "us")).toBe("3 tsp");
  });
  it("leaves the recipe as written at 1×", () => {
    expect(formatAmount({ quantity: 2.25, unit: "cup" }, 1, "us")).toBe("2¼ cups");
    expect(formatAmount({ quantity: 4, unit: "tbsp" }, 1, "us")).toBe("4 tbsp");
    expect(formatAmount({ quantity: 12, unit: "oz" }, 1, "us")).toBe("12 oz");
  });
  it("scales both ends of a range", () => {
    expect(formatAmount({ quantity: [2, 3], unit: "tbsp" }, 2, "us")).toBe("4–6 tbsp");
    expect(formatAmount({ quantity: [1, 1.5], unit: "tsp" }, 2, "us")).toBe("2–3 tsp");
    expect(formatAmount({ quantity: [2, 3] }, 0.5, "us")).toBe("1–1½");
  });
  it("scales counted things without converting them", () => {
    expect(formatAmount({ quantity: 2, unit: "clove" }, 2, "us")).toBe("4 cloves");
    expect(formatAmount({ quantity: 2, unit: "clove" }, 2, "metric")).toBe("4 cloves");
    expect(formatAmount({ quantity: 1, unit: "can" }, 1, "metric")).toBe("1 can");
    expect(formatAmount({ quantity: 2, unit: "stick" }, 0.5, "metric")).toBe("1 stick");
    expect(formatAmount({ quantity: 3 }, 2, "metric")).toBe("6");
  });
  it("leaves ingredients with no quantity as written", () => {
    expect(formatAmount({}, 3, "us")).toBe("");
    expect(ingredientLine({ item: "black pepper", note: "to taste" }, 3, "metric")).toBe("black pepper, to taste");
  });
  it("moves ounces up to pounds when it is tidy", () => {
    expect(formatAmount({ quantity: 8, unit: "oz" }, 2, "us")).toBe("1 lb");
    expect(formatAmount({ quantity: 12, unit: "oz" }, 2, "us")).toBe("1½ lb");
    expect(formatAmount({ quantity: 6, unit: "oz" }, 2, "us")).toBe("12 oz");
    expect(formatAmount({ quantity: 1, unit: "lb" }, 0.5, "us")).toBe("½ lb");
  });
  it("scales servings and yield", () => {
    expect(scaleServings(6, 0.5)).toBe("3");
    expect(scaleServings(8, 3)).toBe("24");
    expect(scaleYield("48 cookies", 0.5)).toBe("24 cookies");
    expect(scaleYield("1 loaf", 2)).toBe("2 loaves");
    expect(scaleYield("2 to 3 dozen", 2)).toBe("4 to 6 dozen");
    expect(scaleYield("One 9-inch pie", 1)).toBe("One 9-inch pie");
    expect(scaleYield("A big pot", 2)).toBe("A big pot");
  });
});

describe("US to metric", () => {
  it("converts volume to millilitres and litres", () => {
    expect(formatAmount({ quantity: 1, unit: "cup" }, 1, "metric")).toBe("240 ml");
    expect(formatAmount({ quantity: 1, unit: "tsp" }, 1, "metric")).toBe("5 ml");
    expect(formatAmount({ quantity: 1, unit: "tbsp" }, 1, "metric")).toBe("15 ml");
    expect(formatAmount({ quantity: 8, unit: "cup" }, 1, "metric")).toBe("1.9 l");
    expect(formatAmount({ quantity: 1, unit: "quart" }, 1, "metric")).toBe("960 ml");
  });
  it("converts weight to grams and kilograms", () => {
    expect(formatAmount({ quantity: 6, unit: "oz" }, 1, "metric")).toBe("170 g");
    expect(formatAmount({ quantity: 1, unit: "lb" }, 1, "metric")).toBe("450 g");
    expect(formatAmount({ quantity: 3, unit: "lb" }, 1, "metric")).toBe("1.4 kg");
  });
  it("converts and scales together, ranges included", () => {
    expect(formatAmount({ quantity: 0.5, unit: "cup" }, 2, "metric")).toBe("240 ml");
    expect(formatAmount({ quantity: [1, 2], unit: "cup" }, 1, "metric")).toBe("240–480 ml");
  });
  it("converts oven temperatures in step text", () => {
    expect(convertTemperatures("Heat the oven to 350°F.", "metric")).toBe("Heat the oven to 175°C.");
    expect(convertTemperatures("Bake at 425 degrees F until golden.", "metric")).toBe("Bake at 220°C until golden.");
    expect(convertTemperatures("Bake at 350–375°F.", "metric")).toBe("Bake at 175–190°C.");
    expect(convertTemperatures("Heat the oven to 350°F.", "us")).toBe("Heat the oven to 350°F.");
    expect(convertTemperatures("Use a 9x13-inch pan for 25 minutes.", "metric")).toBe("Use a 9x13-inch pan for 25 minutes.");
  });
});

describe("metric to US", () => {
  it("converts volume back to cups and spoons", () => {
    expect(formatAmount({ quantity: 240, unit: "ml" }, 1, "us")).toBe("1 cup");
    expect(formatAmount({ quantity: 500, unit: "ml" }, 1, "us")).toBe("2 cups");
    expect(formatAmount({ quantity: 15, unit: "ml" }, 1, "us")).toBe("1 tbsp");
    expect(formatAmount({ quantity: 5, unit: "ml" }, 1, "us")).toBe("1 tsp");
    expect(formatAmount({ quantity: 1, unit: "l" }, 1, "us")).toBe("4¼ cups");
  });
  it("converts weight back to ounces and pounds", () => {
    expect(formatAmount({ quantity: 100, unit: "g" }, 1, "us")).toBe("3½ oz");
    expect(formatAmount({ quantity: 1, unit: "kg" }, 1, "us")).toBe("2¼ lb");
    expect(formatAmount({ quantity: 454, unit: "g" }, 1, "us")).toBe("1 lb");
  });
  it("keeps metric amounts exact in metric, and scales them", () => {
    expect(formatAmount({ quantity: 125, unit: "g" }, 1, "metric")).toBe("125 g");
    expect(formatAmount({ quantity: 12, unit: "g" }, 1, "metric")).toBe("12 g");
    expect(formatAmount({ quantity: 600, unit: "g" }, 2, "metric")).toBe("1.2 kg");
    expect(formatAmount({ quantity: 750, unit: "ml" }, 2, "metric")).toBe("1.5 l");
  });
  it("converts oven temperatures back", () => {
    expect(convertTemperatures("Bake at 180°C.", "us")).toBe("Bake at 350°F.");
    expect(convertTemperatures("Bake at 180°C.", "metric")).toBe("Bake at 180°C.");
  });
});
