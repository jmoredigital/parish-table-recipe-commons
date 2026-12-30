import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContributorPage, contributorHead } from "@/components/contributor-page";
import { findContributor } from "@/lib/cookbook";

// A second address for a contributor's page (/contributor/<name>/), for links shared in the singular.
// Its canonical link points at /contributors/<name>/, which is the one listed in the sitemap.
export const Route = createFileRoute("/contributor/$slug")({
  loader: ({ params }) => {
    if (!findContributor(params.slug)) throw notFound();
  },
  head: ({ params }) => contributorHead(params.slug),
  component: ContributorAliasRoute,
});

function ContributorAliasRoute() {
  const { slug } = Route.useParams();
  return <ContributorPage slug={slug} />;
}
