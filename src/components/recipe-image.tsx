import { useState } from "react";
import { asset } from "@/lib/base";
import { CookbookMark } from "./cookbook-mark";

/**
 * A recipe's own photo, or a calm placeholder tile (the cookbook mark on the soft surface) when it has none.
 * The box is the same size either way, so cards never shift. `className` sets the box (aspect ratio, corners).
 */
export function RecipeImage({
  recipe,
  className = "",
  alt = "",
  priority = false,
  zoom = false,
}: {
  recipe: { title: string; photo?: string | null };
  className?: string;
  alt?: string;
  priority?: boolean;
  zoom?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const src = recipe.photo && !broken ? asset(recipe.photo) : null;
  return (
    <div className={`relative overflow-hidden bg-surface-soft ${className}`} data-photo={src ? "yes" : "no"}>
      {src ? (
        <img
          src={src}
          alt={alt}
          width={1200}
          height={900}
          loading={priority ? "eager" : "lazy"}
          {...(priority ? { fetchPriority: "high" as const } : {})}
          decoding="async"
          onError={() => setBroken(true)}
          className={`absolute inset-0 h-full w-full object-cover ${zoom ? "transition-transform duration-500 group-hover:scale-[1.03]" : ""}`}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          {...(alt ? { role: "img", "aria-label": `${alt} (no photo yet)` } : { "aria-hidden": true })}
        >
          <CookbookMark className="h-[46%] w-auto text-primary" />
        </div>
      )}
    </div>
  );
}
