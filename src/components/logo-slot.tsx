import { site } from "@/config/site";
import { asset } from "@/lib/base";

/**
 * The parish logo. While `site.logo` in src/config/site.ts is null this is a clearly marked empty slot;
 * put the file in public/ and set its name in `logo` (for example `logo: "logo.png"`) to show it.
 */
export function LogoSlot({ className = "" }: { className?: string }) {
  if (site.logo) {
    return <img src={asset(site.logo)} alt={`${site.parishName} logo`} width={112} height={112} className={`size-24 object-contain sm:size-28 ${className}`} />;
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
