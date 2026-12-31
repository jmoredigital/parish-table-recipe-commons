import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { BackLink, PageHeader } from "@/components/page-header";
import { RecipeGrid } from "@/components/recipe-card";
import { basePath } from "@/lib/base";
import { countLabel, findContributor } from "@/lib/cookbook";
import { pageHead } from "@/lib/seo";

/** Head entries for a contributor's page. Both addresses (/contributors/ and /contributor/) name the first as canonical. */
export function contributorHead(slug: string) {
  const person = findContributor(slug);
  return person
    ? pageHead({
        title: `Recipes from ${person.name}`,
        description: `${countLabel(person.recipes.length)} from the kitchen of ${person.name} in the Holy Trinity Parish Cookbook.`,
        path: `/contributors/${person.slug}`,
      })
    : pageHead({ title: "Page not found", path: "/" });
}

const legacyContributorTarget = `${basePath}/contributors/leonor-crippen/`;

/** A prerendered meta-refresh page, with a router redirect for in-app arrivals. */
export function legacyContributorHead() {
  const head = pageHead({
    title: "Leonor Crippen",
    description: "Recipes from Leonor Crippen in the Holy Trinity Parish Cookbook.",
    path: "/contributors/leonor-crippen",
  });
  return {
    ...head,
    meta: [
      ...head.meta,
      { name: "robots", content: "noindex, nofollow" },
      { httpEquiv: "refresh", content: `0;url=${legacyContributorTarget}` },
    ],
  };
}

export function LegacyContributorRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate({ to: "/contributors/$slug/", params: { slug: "leonor-crippen" }, replace: true });
  }, [navigate]);
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Leonor Crippen">This contributor’s page has moved.</PageHeader>
      <Link to="/contributors/$slug/" params={{ slug: "leonor-crippen" }} className="font-semibold text-primary underline underline-offset-4">
        See Leonor Crippen’s recipes
      </Link>
    </div>
  );
}

/** One contributor: only her recipes, each opening its recipe page. */
export function ContributorPage({ slug }: { slug: string }) {
  const person = findContributor(slug);
  if (!person) return null;
  return (
    <div>
      <BackLink to="/contributors/">All contributors</BackLink>
      <PageHeader title={`From the kitchen of ${person.name}`}>{countLabel(person.recipes.length)} shared with the parish cookbook.</PageHeader>
      <RecipeGrid recipes={person.recipes} priority={3} />
    </div>
  );
}
