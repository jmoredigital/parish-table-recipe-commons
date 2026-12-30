import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChefHat, Clock3, Flame, Minus, Plus, Printer, Timer, UsersRound } from "lucide-react";
import { useState } from "react";
import { CookMode } from "@/components/cook-mode";
import { IngredientList } from "@/components/ingredient-list";
import { BackLink } from "@/components/page-header";
import { SAMPLE_NOTE } from "@/components/recipe-card";
import { RecipeImage } from "@/components/recipe-image";
import { SizeChooser } from "@/components/size-chooser";
import { Button } from "@/components/ui/button";
import { categoryOf, findRecipe, formatMinutes, slugify, totalMinutes, type CookbookRecipe } from "@/lib/cookbook";
import { useIngredientChecks, useUnitPreference } from "@/lib/device-storage";
import { pageHead } from "@/lib/seo";
import { convertTemperatures, formatFraction, scaleServings, scaleYield, sizeLabel, sizeName } from "@/lib/units";

export const Route = createFileRoute("/recipes/$id")({
  loader: ({ params }) => {
    if (!findRecipe(params.id)) throw notFound();
  },
  head: ({ params }) => {
    const recipe = findRecipe(params.id);
    return recipe
      ? pageHead({
          title: recipe.title,
          description: recipe.description
            ? `${recipe.description} ${recipe.sample ? "A sample recipe" : `From the kitchen of ${recipe.contributor}`} in the Holy Trinity Parish Cookbook.`
            : `${recipe.title}, ${recipe.sample ? "a sample recipe" : `from the kitchen of ${recipe.contributor}`} in the Holy Trinity Parish Cookbook.`,
          path: `/recipes/${recipe.id}`,
        })
      : pageHead({ title: "Recipe not found", path: "/" });
  },
  component: RecipeRoute,
});

function RecipeRoute() {
  const { id } = Route.useParams();
  const recipe = findRecipe(id);
  if (!recipe) return null;
  return <RecipeDetail key={recipe.id} recipe={recipe} />;
}

const MAX_SERVINGS = 99;

function RecipeDetail({ recipe }: { recipe: CookbookRecipe }) {
  const [cooking, setCooking] = useState(false);
  const [step, setStep] = useState(0);
  // Resizing is display-only: one multiplier drives the amounts, the servings line, cook mode and the printout.
  const [factor, setFactor] = useState(1);
  const [units, setUnits] = useUnitPreference();
  const checks = useIngredientChecks(recipe.id, recipe.ingredients.length);
  const category = categoryOf(recipe);

  const base = recipe.servings;
  const servings = base * factor;
  const setServings = (n: number) => setFactor(n / base);
  const steps = recipe.steps.map((s) => convertTemperatures(s, units));
  const total = totalMinutes(recipe);
  const stats = [
    { icon: Clock3, label: "Prep", value: formatMinutes(recipe.prepMinutes) },
    { icon: Flame, label: "Cook", value: formatMinutes(recipe.cookMinutes) },
    { icon: Timer, label: "Total", value: formatMinutes(total) },
    { icon: UsersRound, label: "Serves", value: scaleServings(base, factor) },
  ];
  const makes = recipe.yield ? scaleYield(recipe.yield, factor) : null;
  const sizeNote = `${factor === 1 ? "Full recipe" : `${sizeLabel(factor)} recipe`} · serves ${scaleServings(base, factor)}${makes ? ` · makes ${makes}` : ""} · ${units === "metric" ? "metric" : "US"} measures`;

  return (
    <article className="mx-auto max-w-5xl pb-24 print:max-w-none print:pb-0">
      {cooking && (
        <CookMode
          recipe={recipe}
          step={step}
          setStep={setStep}
          onClose={() => setCooking(false)}
          factor={factor}
          onScale={setFactor}
          units={units}
          checked={checks.checked}
          onToggle={checks.toggle}
          onClearChecks={checks.clear}
        />
      )}

      {category ? (
        <Link to="/category/$slug/" params={{ slug: category.slug }} className="mb-4 inline-flex min-h-12 items-center gap-2 font-semibold text-primary underline-offset-4 hover:text-primary-hover hover:underline print:hidden">
          ← {category.name}
        </Link>
      ) : (
        <BackLink />
      )}

      <RecipeImage recipe={recipe} alt={recipe.title} priority className="aspect-[4/3] w-full rounded-3xl sm:aspect-[16/9] print:hidden" />

      <header className="mt-7 max-w-3xl print:mt-0">
        <h1 className="text-display print:text-[22pt]">{recipe.title}</h1>
        {recipe.sample ? (
          <p className="mt-3 inline-block rounded-full bg-surface px-4 py-1.5 text-small font-semibold print:bg-transparent print:px-0">{SAMPLE_NOTE}</p>
        ) : (
          <p className="mt-3 text-lg">
            From the kitchen of{" "}
            <Link to="/contributors/$slug/" params={{ slug: slugify(recipe.contributor) }} className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
              {recipe.contributor}
            </Link>
          </p>
        )}
        {recipe.description && <p className="mt-4 text-lg text-muted-foreground print:hidden">{recipe.description}</p>}
        <p className="mt-1 hidden text-[11pt] print:block">{sizeNote}</p>
      </header>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:max-w-2xl sm:grid-cols-4 print:hidden">
        {stats.map(({ icon: Icon, label, value }) => (
          <li key={label} className="min-w-0 rounded-2xl bg-surface px-3 py-3 sm:px-4">
            <span className="flex items-center gap-1.5 text-small font-semibold text-muted-foreground">
              <Icon className="size-4 shrink-0" />
              {label}
            </span>
            <span className="mt-0.5 block font-semibold">{value}</span>
          </li>
        ))}
      </ul>
      {makes && (
        <p className="mt-3 text-muted-foreground print:hidden">
          Makes <span className="font-semibold text-foreground">{makes}</span>
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <Button variant="tactile" onClick={() => { setStep(0); setCooking(true); }} className="h-14 rounded-2xl px-6 text-lg">
          <ChefHat className="size-5" />
          Start cooking
        </Button>
        <Button variant="outline" onClick={() => window.print()} className="h-14 rounded-2xl bg-surface-soft px-6 text-lg">
          <Printer className="size-5" />
          Print
        </Button>
      </div>

      <div className="mt-12 grid gap-12 md:grid-cols-[0.85fr_1.15fr] print:mt-5 print:block">
        <section aria-labelledby="ingredients-heading">
          <h2 id="ingredients-heading" className="text-h2 mb-4 print:mb-2 print:text-[15pt]">
            Ingredients
          </h2>
          <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
            <SizeChooser factor={factor} onChange={setFactor} />
            <div role="group" aria-label="Servings" className="flex items-center rounded-full border border-border bg-surface-soft">
              <button type="button" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(Math.max(1, Math.ceil(servings) - 1))} className="flex size-12 items-center justify-center rounded-full disabled:opacity-40">
                <Minus className="size-4" />
              </button>
              <span className="min-w-20 text-center text-small font-semibold" aria-live="polite">
                {formatFraction(servings)} serving{Math.abs(servings - 1) < 0.01 ? "" : "s"}
              </span>
              <button type="button" aria-label="More servings" disabled={servings >= MAX_SERVINGS} onClick={() => setServings(Math.min(MAX_SERVINGS, Math.floor(servings) + 1))} className="flex size-12 items-center justify-center rounded-full disabled:opacity-40">
                <Plus className="size-4" />
              </button>
            </div>
            <div role="radiogroup" aria-label="Units" className="flex rounded-full border border-border bg-surface-soft p-1 text-small font-semibold">
              {(["us", "metric"] as const).map((u) => (
                <Button variant="ghost" key={u} role="radio" aria-checked={units === u} onClick={() => setUnits(u)} className={`min-h-12 rounded-full px-4 ${units === u ? "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed" : ""}`}>
                  {u === "us" ? "US" : "Metric"}
                </Button>
              ))}
            </div>
          </div>
          {factor !== 1 && (
            <p className="mb-3 text-small text-muted-foreground print:hidden" role="status">
              Showing a {sizeName(factor)}{sizeName(factor) === "resized" ? " recipe" : ""}. Amounts written inside the steps stay as the cook wrote them.
            </p>
          )}
          <IngredientList ingredients={recipe.ingredients} factor={factor} units={units} checked={checks.checked} onToggle={checks.toggle} />
          <div className="mt-2 min-h-12 print:hidden">
            {checks.checked.size > 0 && (
              <Button variant="ghost" onClick={checks.clear} className="min-h-12 rounded-full px-3 text-base text-primary underline underline-offset-4 hover:text-primary-hover">
                Clear checks
              </Button>
            )}
          </div>
        </section>

        <section aria-labelledby="method-heading" className="print:mt-5">
          <h2 id="method-heading" className="text-h2 mb-5 print:mb-2 print:text-[15pt]">
            Method
          </h2>
          <ol className="space-y-7 print:space-y-2">
            {steps.map((text, i) => (
              <li key={i} className="print-avoid-break flex gap-4 print:gap-2">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface font-display text-lg font-semibold print:size-auto print:bg-transparent print:font-sans print:text-[12pt]">
                  {i + 1}
                  <span className="hidden print:inline">.</span>
                </span>
                <p className="min-w-0 pt-1.5 text-lg leading-relaxed print:pt-0 print:text-[12pt] print:leading-normal">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {recipe.notes && (
        <section className="mt-10 max-w-3xl rounded-2xl bg-surface-soft p-5 print:hidden sm:p-6">
          <h2 className="text-h3 mb-2">Notes</h2>
          <p className="whitespace-pre-wrap">{recipe.notes}</p>
        </section>
      )}
      {recipe.source && <p className="mt-6 max-w-3xl text-small text-muted-foreground print:hidden">Source: {recipe.source}</p>}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-safe backdrop-blur-md print:hidden">
        <div className="safe-area-x mx-auto max-w-3xl py-3">
          <button
            type="button"
            onClick={() => { setStep(0); setCooking(true); }}
            className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-primary text-lg font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-hover active:bg-primary-pressed active:translate-y-0"
          >
            <ChefHat className="size-6" />
            Start cooking
          </button>
        </div>
      </div>
    </article>
  );
}
