import { site } from "@/config/site";
import { asset } from "@/lib/base";

/**
 * The parish logo. While `site.logo` in src/config/site.ts is null this is a clearly marked empty slot;
 * put the file in public/ and set its name in `logo` (for example `logo: "logo.png"`) to show it.
 */
export function LogoSlot({ className = "" }: { className?: string }) {
  if (site.logo) {
    return <img src={asset(site.logo)} alt={`${site.parishName} logo`} width={248} height={376} fetchPriority="high" className={`h-auto w-44 sm:w-52 lg:w-56 ${className}`} />;
  }
  return (
    <div
      data-logo-slot="empty"
      className={`flex size-24 items-center justify-center rounded-full border-2 border-dashed border-line bg-surface-soft p-3 text-center text-xs font-medium leading-tight text-muted-foreground sm:size-28 ${className}`}
    >
      Parish logo goes here
    </div>
  );
}
