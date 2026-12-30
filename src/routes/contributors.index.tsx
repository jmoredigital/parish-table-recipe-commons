import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { BackLink, PageHeader } from "@/components/page-header";
import { contributors, countLabel } from "@/lib/cookbook";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contributors/")({
  head: () =>
    pageHead({
      title: "Community",
      description: "Everyone who shared a recipe with the Holy Trinity Parish Cookbook, A to Z, with the recipes from each kitchen.",
      path: "/contributors",
    }),
  component: ContributorsPage,
});

function ContributorsPage() {
  const people = contributors();
  return (
    <div className="mx-auto max-w-3xl">
      <BackLink />
      <PageHeader title="Community">Everyone who shared a recipe, A to Z. Choose a name to see the recipes from her kitchen.</PageHeader>
      <ul aria-label="Contributors" className="overflow-hidden rounded-2xl border border-border bg-surface">
        {people.map((person) => (
          <li key={person.slug} className="border-b border-border last:border-b-0">
            <Link
              to="/contributors/$slug/"
              params={{ slug: person.slug }}
              className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-soft active:bg-surface-soft"
            >
              <span className="min-w-0 font-display text-lg font-semibold">{person.name}</span>
              <span className="shrink-0 rounded-full bg-surface-soft px-3 py-1 text-small font-semibold">{countLabel(person.recipes.length)}</span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
