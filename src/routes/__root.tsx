import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  ClientOnly,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import { EmptyState } from "../components/page-header";
import { SiteShell } from "../components/site-shell";
import { site } from "../config/site";
import { asset } from "../lib/base";


const buttonClass =
  "inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-hover active:bg-primary-pressed";

function NotFoundComponent() {
  return <ClientOnly><NotFoundContent /></ClientOnly>;
}

function NotFoundContent() {
  return (
    <div className="mx-auto max-w-xl py-6">
      <h1 className="text-h1 mb-4">We couldn’t find that page</h1>
      <EmptyState
        action={
          <div className="flex flex-wrap gap-3">
            <Link to="/" className={buttonClass}>
              Back to the cookbook
            </Link>
            <Link to="/search/" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-input bg-background px-5 font-semibold">
              Search recipes
            </Link>
          </div>
        }
      >
        The recipe or page may have been moved or renamed. Every recipe is still in the cookbook.
      </EmptyState>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();


  return (
    <div className="mx-auto max-w-xl py-6">
      <h1 className="text-h1 mb-4">This page didn’t load</h1>
      <EmptyState
        action={
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                router.invalidate();
                reset();
              }}
              className={buttonClass}
            >
              Try again
            </button>
            <Link to="/" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-input bg-background px-5 font-semibold">
              Back to the cookbook
            </Link>
          </div>
        }
      >
        Something went wrong. You can try again or head back to the cookbook.
      </EmptyState>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: site.title },
      { name: "description", content: site.description },
      { property: "og:title", content: site.title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#86262e" },
      ...(site.noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: asset("favicon.png"), type: "image/png", sizes: "32x32" },
      { rel: "apple-touch-icon", href: asset("apple-touch-icon.png"), sizes: "180x180" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    // The home page's head script may add a class here before the app wakes up (the opening book), which is intended.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <SiteShell>
        {/* Required: nested routes render here. */}
        <Outlet />
      </SiteShell>
    </QueryClientProvider>
  );
}
