import { Check } from "lucide-react";
import type { Ingredient } from "@/data/types";
import { ingredientLine, formatAmount, type UnitSystem } from "@/lib/units";

/** Tappable ingredient lines with check-off. Used on the recipe page and in cook mode's drawer. */
export function IngredientList({
  ingredients,
  factor,
  units,
  checked,
  onToggle,
  large = false,
}: {
  ingredients: readonly Ingredient[];
  factor: number;
  units: UnitSystem;
  checked: ReadonlySet<number>;
  onToggle: (index: number) => void;
  large?: boolean;
}) {
  // Keep the original position of each ingredient (that is what a check is saved against) while grouping.
  const groups: { name: string | null; rows: { ingredient: Ingredient; index: number }[] }[] = [];
  ingredients.forEach((ingredient, index) => {
    const name = ingredient.group ?? null;
    const last = groups[groups.length - 1];
    if (last && last.name === name) last.rows.push({ ingredient, index });
    else groups.push({ name, rows: [{ ingredient, index }] });
  });
  return (
    <div className="space-y-4">
      {groups.map((group, g) => (
        <div key={g} className="print-avoid-break">
          {group.name && <h3 className="mb-1 px-2 font-sans text-base font-semibold print:px-0">{group.name}</h3>}
          <ul className="space-y-1 print:space-y-0">
            {group.rows.map(({ ingredient, index }) => {
              const on = checked.has(index);
              const amount = formatAmount(ingredient, factor, units);
              return (
                <li key={index}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-label={ingredientLine(ingredient, factor, units)}
                    aria-checked={on}
                    onClick={() => onToggle(index)}
                    className={`flex min-h-12 w-full items-start gap-3 rounded-xl px-2 py-3 text-left transition-opacity hover:bg-surface-soft active:bg-surface-soft print:min-h-0 print:px-0 print:py-1 print:opacity-100 ${large ? "text-lg" : ""} ${on ? "opacity-50" : ""}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 print:mt-1 print:size-3.5 print:rounded-sm print:border ${on ? "border-primary bg-primary text-primary-foreground print:bg-transparent" : "border-line"}`}
                    >
                      {on && <Check className="size-4 print:hidden" strokeWidth={3} />}
                    </span>
                    <span className={`min-w-0 ${on ? "line-through print:[text-decoration:none]" : ""}`}>
                      {amount && <strong className="mr-2 font-semibold">{amount}</strong>}
                      <span className="text-muted-foreground print:text-foreground">
                        {ingredient.item}
                        {ingredient.note ? `, ${ingredient.note}` : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
