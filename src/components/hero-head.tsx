import type { CSSProperties } from "react";
import { LogoSlot } from "@/components/logo-slot";
import { site } from "@/config/site";

/**
 * The top of the home page's hero: logo, parish name, book title and the parish line.
 * The opening book shows a second, hidden-from-readers copy of this on its last page, so both
 * must come from this one component to line up exactly when that page zooms into place.
 */
export function HeroHead({
  animated = false,
  copy = false,
}: {
  animated?: boolean;
  copy?: boolean;
}) {
  const rise = animated ? "rise-in " : "";
  const Title = copy ? "div" : "h1";
  return (
    <>
      <div className={`${rise}flex flex-col items-center`}>
        <LogoSlot />
        <p className="mt-5 font-display text-xl font-medium text-muted-foreground sm:text-2xl">
          {site.parishName}
        </p>
      </div>
      <Title
        className={`${rise}text-display mx-auto mt-2 max-w-3xl text-balance`}
        style={{ "--delay": "120ms" } as CSSProperties}
      >
        {site.title}
      </Title>
      {site.showParishLineOnCover && (
        <p
          className={`${rise}mx-auto mt-3 max-w-xl text-balance text-small text-muted-foreground`}
          style={{ "--delay": "200ms" } as CSSProperties}
        >
          <span className="block sm:inline">{site.parishFullName}</span>
          <span className="hidden sm:inline"> · </span>
          <span className="block sm:inline">
            {site.address.street}, {site.address.city}, {site.address.state}
          </span>
        </p>
      )}
    </>
  );
}
