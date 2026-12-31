import { createFileRoute } from "@tanstack/react-router";
import { LegacyContributorRedirect, legacyContributorHead } from "@/components/contributor-page";

export const Route = createFileRoute("/contributors/leonor-lee")({
  head: legacyContributorHead,
  component: LegacyContributorRedirect,
});
