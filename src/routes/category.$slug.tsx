import { createFileRoute, notFound } from "@tanstack/react-router";
import { BackLink, EmptyState, PageHeader } from "@/components/page-header";
import { RecipeGrid } from "@/components/recipe-card";
import { countLabel, findCategory, recipesIn } from "@/lib/cookbook";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/category/$slug")({
  loader: ({ params }) => {
    if (!findCategory(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const category = findCategory(params.slug);
    return category
      ? pageHead({ title: category.name, description: `${category.name}: ${category.description}`, path: `/category/${category.slug}` })
      : pageHead({ title: "Page not found", path: "/" });
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const category = findCategory(slug);
  if (!category) return null;
  const list = recipesIn(category.name);
  return (
    <div>
      <BackLink />
      <PageHeader title={category.name}>
        {category.description} {list.length > 0 && <span className="font-semibold text-foreground">{countLabel(list.length)}.</span>}
      </PageHeader>
      {list.length ? <RecipeGrid recipes={list} priority={3} /> : <EmptyState>No recipes in this chapter yet. They are on their way.</EmptyState>}
    </div>
  );
}
