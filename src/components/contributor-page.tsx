import { BackLink, PageHeader } from "@/components/page-header";
import { RecipeGrid } from "@/components/recipe-card";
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
