import { Search, X } from "lucide-react";
import { useRef } from "react";
import { EmptyState } from "./page-header";
import { RecipeGrid } from "./recipe-card";
import { allRecipes, countLabel } from "@/lib/cookbook";
import { searchRecipes } from "@/lib/search";

/**
 * The search field. Typing filters instantly; pressing Search / Enter on a phone keyboard
 * submits the form, which only blurs the field so the keyboard goes away.
 */
export function SearchBox({ value, onChange, id = "recipe-search" }: { value: string; onChange: (q: string) => void; id?: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      action="."
      onSubmit={(e) => {
        e.preventDefault();
        input.current?.blur();
      }}
      className="relative"
    >
      <label htmlFor={id} className="sr-only">
        Search recipes
      </label>
      <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        ref={input}
        id={id}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by recipe, cook or ingredient"
        className="h-14 w-full rounded-full border border-input bg-popover pl-13 pr-14 text-foreground placeholder:text-muted-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
          className="absolute right-1 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="size-5" />
        </button>
      )}
    </form>
  );
}

/** Results for a query. The area keeps a steady height so the page does not jump while typing. */
export function SearchResults({ query, idle }: { query: string; idle?: React.ReactNode }) {
  const q = query.trim();
  const found = q ? searchRecipes(allRecipes, q) : [];
  return (
    <section aria-label="Search results" className="results-area">
      <p role="status" aria-live="polite" className="mb-5 min-h-7 font-semibold">
        {q ? (found.length ? `${countLabel(found.length)} for “${q}”` : `No recipes found for “${q}”`) : ""}
      </p>
      {q ? (
        found.length ? (
          <RecipeGrid recipes={found} />
        ) : (
          <EmptyState>Try a shorter word, an ingredient such as “butter”, or the name of the cook.</EmptyState>
        )
      ) : (
        idle
      )}
    </section>
  );
}
