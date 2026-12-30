import { createFileRoute, notFound } from "@tanstack/react-router";
import { BackLink, PageHeader } from "@/components/page-header";
import { RecipeGrid } from "@/components/recipe-card";
import { countLabel, findContributor } from "@/lib/cookbook";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contributors/$slug")({
  loader: ({ params }) => {
    if (!findContributor(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const person = findContributor(params.slug);
    return person
      ? pageHead({
          title: `Recipes from ${person.name}`,
          description: `${countLabel(person.recipes.length)} from the kitchen of ${person.name} in the Holy Trinity Parish Cookbook.`,
          path: `/contributors/${person.slug}`,
        })
      : pageHead({ title: "Page not found", path: "/" });
  },
  component: ContributorPage,
});

function ContributorPage() {
  const { slug } = Route.useParams();
  const person = findContributor(slug);
  if (!person) return null;
  const samples = person.recipes.every((r) => r.sample);
  return (
    <div>
      <BackLink to="/contributors/">All contributors</BackLink>
      <PageHeader title={samples ? person.name : `From the kitchen of ${person.name}`}>
        {countLabel(person.recipes.length)}
        {samples ? " — these are samples and will be replaced." : " shared with the parish cookbook."}
      </PageHeader>
      <RecipeGrid recipes={person.recipes} priority={3} />
    </div>
  );
}
