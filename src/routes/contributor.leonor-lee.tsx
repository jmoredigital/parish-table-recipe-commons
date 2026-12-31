import { createFileRoute } from "@tanstack/react-router";
import { LegacyContributorRedirect, legacyContributorHead } from "@/components/contributor-page";

export const Route = createFileRoute("/contributor/leonor-lee")({
  head: legacyContributorHead,
  component: LegacyContributorRedirect,
});
