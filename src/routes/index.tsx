import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, UsersRound } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BookIntro } from "@/components/book-intro";
import { HeroHead } from "@/components/hero-head";
import { RecipeGrid } from "@/components/recipe-card";
import { Reveal } from "@/components/reveal";
import { SearchBox, SearchResults } from "@/components/search-box";
import { site } from "@/config/site";
import { categories } from "@/data/categories";
import { allRecipes, contributors, countLabel, recentRecipes, recipesIn } from "@/lib/cookbook";
import { asset } from "@/lib/base";
import { INTRO_HEAD_SCRIPT } from "@/lib/book-intro";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => {
    const head = pageHead({ path: "/" });
    return {
      ...head,
      // The opening book shows the logo twice (cover and last page), so it is fetched early.
      links: [
        ...head.links,
        ...(site.logo ? [{ rel: "preload", as: "image", href: asset(site.logo) }] : []),
      ],
      scripts: [
        // Shows the opening book before anything is painted, on every load of home (not under reduced motion).
        { children: INTRO_HEAD_SCRIPT },
        // Only what the parish has confirmed: its name and street address.
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: site.parishFullName,
            address: {
              "@type": "PostalAddress",
              streetAddress: site.address.street,
              addressLocality: site.address.city,
              addressRegion: site.address.state,
            },
          }),
        },
      ],
    };
  },
  component: Cover,
});

const TILTS = ["-4deg", "3deg", "-2deg", "4deg", "-3deg", "2deg"];

function Cover() {
  const [query, setQuery] = useState("");
  // Entrance animations play once. 0: everything animates in; 1: the logo, name and title are already
  // in place (the opening book set them down); 2: all plain, so clearing a search does not replay them.
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const settle = useRef<number | undefined>(undefined);
  const settleLater = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => setStage(2), 2600);
  };
  useEffect(() => {
    // While the opening book plays it reports back through onIntroDone instead.
    if (!document.documentElement.classList.contains("intro-on")) settleLater();
    return () => window.clearTimeout(settle.current);
  }, []);
  const onIntroDone = (skipped: boolean) => {
    if (skipped) {
      window.clearTimeout(settle.current);
      setStage(2);
    } else {
      setStage(1);
      settleLater();
    }
  };
  const intro = stage < 2;
  const rise = intro ? "rise-in " : "";
  const searching = query.trim().length > 0;
  const recent = recentRecipes(site.recentCount);
  const people = contributors();
  const hasSamples = allRecipes.some((r) => r.sample);

  return (
    <div>
      <BookIntro onDone={onIntroDone} />
      <section
        data-hero-page
        className="hero-page mb-10 px-5 pb-8 pt-8 text-center sm:mb-12 sm:px-10 sm:pb-12 sm:pt-12"
      >
        <span className="hero-ribbon" aria-hidden="true" />
        <div data-hero-head className="mx-auto max-w-2xl">
          <HeroHead animated={stage === 0} />
        </div>
        <div
          className={`${rise}mx-auto mt-5 max-w-2xl`}
          style={{ "--delay": "260ms" } as CSSProperties}
        >
          <p className="text-lg text-muted-foreground">{site.welcome}</p>
          {site.welcomeIsPlaceholder && (
            <p className="mt-2 text-small text-muted-foreground">
              Placeholder welcome — the parish’s own words will go here.
            </p>
          )}
        </div>
        <div
          className={`${rise}mx-auto mt-7 max-w-2xl text-left`}
          style={{ "--delay": "380ms" } as CSSProperties}
        >
          <SearchBox value={query} onChange={setQuery} />
        </div>
      </section>

      {searching ? (
        <SearchResults query={query} />
      ) : (
        <div className="results-area space-y-14">
          <section aria-labelledby="categories-heading">
            <h2 id="categories-heading" className="text-h2 mb-5">
              Browse by category
            </h2>
            <ul className="grid grid-cols-1 gap-4 overflow-clip py-1 min-[480px]:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, i) => {
                const count = recipesIn(category.name).length;
                return (
                  <li
                    key={category.slug}
                    className={`min-w-0 ${intro ? "deal-in" : ""}`}
                    style={
                      {
                        "--delay": `${520 + i * 75}ms`,
                        "--deal-tilt": TILTS[i % TILTS.length],
                      } as CSSProperties
                    }
                  >
                    <Link
                      to="/category/$slug/"
                      params={{ slug: category.slug }}
                      className="group flex h-full min-h-28 flex-col rounded-2xl border border-border bg-surface p-5 transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 active:scale-[0.99]"
                    >
                      <h3 className="text-h3">{category.name}</h3>
                      <p className="mt-1 text-small text-muted-foreground">
                        {category.description}
                      </p>
                      <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-small font-semibold">
                        <span className="rounded-full bg-surface-soft px-3 py-1">
                          {count === 0 ? "No recipes yet" : countLabel(count)}
                        </span>
                        <ArrowRight
                          className="size-5 shrink-0 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <Reveal>
            <section aria-labelledby="recent-heading">
              <h2 id="recent-heading" className="text-h2">
                Recently added
              </h2>
              {hasSamples && (
                <p className="mb-5 mt-1 text-small text-muted-foreground">
                  These are sample recipes. They will be replaced with the parish’s own.
                </p>
              )}
              <div className={hasSamples ? "" : "mt-5"}>
                <RecipeGrid recipes={recent} />
              </div>
            </section>
          </Reveal>

          <Reveal>
            <Link
              to="/contributors/"
              className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-surface p-5 transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 sm:p-6"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <UsersRound className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="text-h3 block">Meet the contributors</span>
                <span className="block text-small text-muted-foreground">
                  {people.length === 1
                    ? "See who shared recipes"
                    : `${people.length} cooks have shared recipes`}{" "}
                  — find every recipe from one kitchen.
                </span>
              </span>
              <ArrowRight
                className="size-5 shrink-0 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>
      )}
    </div>
  );
}
