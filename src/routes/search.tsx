import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { SearchBox, SearchResults } from "@/components/search-box";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q ? { q } : {};
  },
  head: () =>
    pageHead({
      title: "Search recipes",
      description: "Search the Holy Trinity Parish Cookbook by recipe name, contributor, ingredient or tag.",
      path: "/search",
    }),
  component: SearchPage,
});

function SearchPage() {
  const params = Route.useSearch();
  const navigate = Route.useNavigate();
  // The box owns its text: typing is never a page navigation, so nothing jumps. The address (?q=) is
  // brought up to date a moment later, in place. The text starts empty so it matches the prerendered page.
  const [text, setText] = useState("");
  const sent = useRef("");
  useEffect(() => {
    const q = params.q ?? "";
    if (q !== sent.current) {
      sent.current = q;
      setText(q);
    }
  }, [params.q]);
  useEffect(() => {
    if (text === sent.current) return;
    const timer = window.setTimeout(() => {
      sent.current = text;
      void navigate({ to: "./", search: text ? { q: text } : {}, replace: true, resetScroll: false });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [text, navigate]);

  return (
    <div>
      <h1 className="text-h1 mb-3">Search recipes</h1>
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-2 mb-4 bg-background/95 px-2 py-3 backdrop-blur-md">
        <SearchBox value={text} onChange={setText} id="search-page-input" />
      </div>
      <SearchResults query={text} idle={<p className="text-muted-foreground">Type a recipe name, a cook’s name, an ingredient such as “butter”, or a word like “potluck”.</p>} />
    </div>
  );
}
