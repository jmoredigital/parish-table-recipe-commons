import { createFileRoute, notFound } from "@tanstack/react-router";
import { ContributorPage, contributorHead } from "@/components/contributor-page";
import { findContributor } from "@/lib/cookbook";

export const Route = createFileRoute("/contributors/$slug")({
  loader: ({ params }) => {
    if (!findContributor(params.slug)) throw notFound();
  },
  head: ({ params }) => contributorHead(params.slug),
  component: ContributorRoute,
});

function ContributorRoute() {
  const { slug } = Route.useParams();
  return <ContributorPage slug={slug} />;
}
