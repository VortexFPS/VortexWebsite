import { Link } from "@tanstack/react-router";
import { Emblem } from "@/components/brand/emblem";
import { cn } from "@/lib/utils";

// The emblem plus stacked "Vortex Arena" lockup, linking to the landing page.
// Used by the site header and footer, so every page has a way home. A router
// Link rather than a plain <a>: it navigates client-side from other pages and
// `to` is checked against the route tree.
export function HomeLink({
  className,
  emblemClassName,
}: {
  className?: string;
  emblemClassName?: string;
}) {
  return (
    <Link
      to="/"
      aria-label="Vortex Arena home"
      className={cn(
        "flex items-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
        className,
      )}
    >
      <Emblem className={cn("shrink-0", emblemClassName)} />
      <span className="flex flex-col font-display text-cta-lg leading-none font-extrabold tracking-tight uppercase">
        <span>Vortex</span>
        <span>Arena</span>
      </span>
    </Link>
  );
}
