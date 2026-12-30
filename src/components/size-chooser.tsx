import { Button } from "@/components/ui/button";
import { SIZES, sizeLabel, sizeName } from "@/lib/units";

/** ½× 1× 2× 3× buttons. Display only: the recipe itself never changes. */
export function SizeChooser({ factor, onChange, className = "" }: { factor: number; onChange: (m: number) => void; className?: string }) {
  return (
    <div role="radiogroup" aria-label="Recipe size" className={`flex w-fit rounded-full border border-border bg-surface-soft p-1 text-small font-semibold ${className}`}>
      {SIZES.map((m) => {
        const on = Math.abs(factor - m) < 0.001;
        return (
          <Button
            variant="ghost"
            key={m}
            role="radio"
            aria-checked={on}
            aria-label={`${sizeLabel(m)}, ${sizeName(m)}`}
            onClick={() => onChange(m)}
            className={`min-h-12 min-w-12 rounded-full px-3 ${on ? "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed" : ""}`}
          >
            {sizeLabel(m)}
          </Button>
        );
      })}
    </div>
  );
}
