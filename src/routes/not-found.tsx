import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/not-found")({
  head: () => pageHead({title: "Page not found", path: "/not-found"}),
  component: () => <div className="mx-auto max-w-xl py-6"><h1 className="text-h1 mb-4">We couldn’t find that page</h1><p>The recipe or page may have been moved or renamed. Try searching the cookbook.</p><Link to="/" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed">Back to the cookbook</Link></div>,
});
