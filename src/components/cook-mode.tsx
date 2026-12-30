import { ChevronLeft, ChevronRight, ListChecks, Sun, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { IngredientList } from "@/components/ingredient-list";
import { SizeChooser } from "@/components/size-chooser";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Recipe } from "@/data/types";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { convertTemperatures, sizeName, type UnitSystem } from "@/lib/units";

/**
 * Full-screen cooking view: one step at a time in large type, Back / Next, swipe, arrow keys,
 * a progress bar and an ingredients drawer. The screen is kept awake where the browser allows it.
 */
export function CookMode({
  recipe,
  step,
  setStep,
  onClose,
  factor,
  onScale,
  units,
  checked,
  onToggle,
  onClearChecks,
}: {
  recipe: Recipe;
  step: number;
  setStep: (n: number) => void;
  onClose: () => void;
  factor: number;
  onScale: (factor: number) => void;
  units: UnitSystem;
  checked: ReadonlySet<number>;
  onToggle: (index: number) => void;
  onClearChecks: () => void;
}) {
  const total = recipe.steps.length;
  const [sheet, setSheet] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const steps = useMemo(() => recipe.steps.map((s) => convertTemperatures(s, units)), [recipe, units]);
  const go = (d: number) => setStep(Math.min(total - 1, Math.max(0, step + d)));
  useWakeLock(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // The page behind must not scroll. The lock goes on <html> so the sticky header keeps working afterwards.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cooking ${recipe.title}`}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background pt-[env(safe-area-inset-top)] print:hidden"
    >
      <div className="safe-area-x mx-auto w-full max-w-4xl shrink-0 pt-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Close cook mode" onClick={onClose} className="size-12 shrink-0 rounded-full">
            <X className="size-6" />
          </Button>
          <p className="min-w-0 flex-1 truncate font-semibold">{recipe.title}</p>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-soft" title="The screen stays on while you cook, where your phone allows it">
            <Sun className="size-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-3 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label="Recipe progress">
          {steps.map((_, i) => (
            <span key={i} aria-hidden="true" className={`h-1.5 min-w-0 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-surface"}`} />
          ))}
        </div>
        <p className="mt-2 font-semibold text-muted-foreground">
          Step {step + 1} of {total}
        </p>
      </div>

      <div
        className="safe-area-x mx-auto flex min-h-24 w-full max-w-4xl flex-1 flex-col overflow-y-auto py-4"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          const end = e.changedTouches[0];
          touch.current = null;
          if (!start || !end) return;
          const dx = end.clientX - start.x;
          const dy = end.clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
        }}
      >
        <p key={step} aria-live="polite" className="my-auto text-step animate-in fade-in slide-in-from-right-4 break-words text-foreground duration-300">
          {steps[step]}
        </p>
      </div>

      <div className="safe-area-x mx-auto w-full max-w-4xl shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <Button variant="outline" onClick={() => setSheet(true)} className="mb-3 h-12 w-full rounded-full bg-surface-soft px-5 text-base">
          <ListChecks className="size-5" />
          Ingredients
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" disabled={step === 0} onClick={() => go(-1)} className="h-16 rounded-xl px-2 text-lg">
            <ChevronLeft className="size-5" />
            Back
          </Button>
          {step === total - 1 ? (
            <Button variant="tactile" onClick={onClose} className="h-16 rounded-xl px-2 text-lg">
              Done cooking
            </Button>
          ) : (
            <Button variant="tactile" onClick={() => go(1)} className="h-16 rounded-xl px-2 text-lg">
              Next
              <ChevronRight className="size-5" />
            </Button>
          )}
        </div>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="bottom" className="pb-safe max-h-[80vh] overflow-y-auto rounded-t-3xl bg-background px-3 sm:px-6">
          <SheetHeader className="px-2 pr-12 text-left">
            <SheetTitle className="text-h2">Ingredients</SheetTitle>
            <SheetDescription>
              For {recipe.title}
              {factor !== 1 ? ` · ${sizeName(factor)}` : ""}
              {units === "metric" ? " · metric" : ""}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-3">
            <SizeChooser factor={factor} onChange={onScale} />
            {checked.size > 0 && (
              <Button variant="ghost" onClick={onClearChecks} className="min-h-12 rounded-full px-4 text-base text-primary underline underline-offset-4 hover:text-primary-hover">
                Clear checks
              </Button>
            )}
          </div>
          <div className="pb-6">
            <IngredientList ingredients={recipe.ingredients} factor={factor} units={units} checked={checked} onToggle={onToggle} large />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
