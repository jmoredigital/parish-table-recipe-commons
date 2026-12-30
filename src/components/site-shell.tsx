import { Link } from "@tanstack/react-router";
import { Search, UsersRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { parishLine, site } from "@/config/site";
import { asset } from "@/lib/base";
import { CookbookMark } from "./cookbook-mark";

/** The current year, worked out when the page is built and again in the browser, so it rolls over on January 1. */
function useYear() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);
  return year;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const year = useYear();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur-md print:hidden">
        <div className="safe-area-x mx-auto grid min-h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Link to="/" className="flex min-h-12 min-w-0 items-center gap-2.5 font-display text-lg font-semibold leading-tight sm:text-xl" aria-label={`${site.title} home`}>
            {site.logo ? (
              <img src={asset(site.logo)} alt="" aria-hidden="true" width={248} height={376} className="h-11 w-auto shrink-0" />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <CookbookMark className="size-6" />
              </span>
            )}
            <span className="min-w-0">{site.title}</span>
          </Link>
          <nav aria-label="Main" className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              to="/contributors/"
              aria-label="Contributors"
              title="Contributors"
              className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-soft transition-colors hover:bg-surface sm:w-auto sm:gap-2 sm:px-4 sm:font-semibold"
            >
              <UsersRound className="size-5" />
              <span className="hidden text-small sm:inline">Contributors</span>
            </Link>
            <Link
              to="/search/"
              aria-label="Search recipes"
              title="Search recipes"
              className="flex size-12 items-center justify-center rounded-full border border-border bg-surface-soft transition-colors hover:bg-surface"
            >
              <Search className="size-5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="safe-area-x mx-auto w-full max-w-6xl flex-1 pb-16 pt-6 sm:pt-10 print:max-w-none print:p-0">{children}</main>

      <footer className="border-t border-border bg-surface-soft pb-safe print:hidden">
        <div className="safe-area-x mx-auto max-w-6xl py-8">
          <p className="font-display text-xl font-semibold">{site.title}</p>
          <p className="mt-1 text-small text-muted-foreground">Recipes shared by the women of {site.parishName}.</p>
          <p className="mt-1 text-small text-muted-foreground">{parishLine}</p>
          <div className="mt-6 space-y-1 border-t border-border pt-5 text-small text-muted-foreground">
            <p>
              © <span suppressHydrationWarning>{year}</span> {site.copyrightName}. All rights reserved.
            </p>
            <p>
              <a href={site.credit.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-primary-hover">
                {site.credit.label}
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
