import { Link } from "@tanstack/react-router";
import { Fragment, useEffect, useState } from "react";
import { HomeLink } from "@/components/brand/home-link";
import { NAV, linkProps } from "@/lib/links";
import { cn, linkHover } from "@/lib/utils";
import { HeaderDownload } from "./download";

/**
 * Pins the header once the element with id `stickAfter` (the hero) has
 * scrolled fully out of view, sliding it in from the top. It then stays pinned,
 * scrolling up included, until the page is back at the very top, where the
 * pinned bar sits exactly where the in-flow one would, so un-pinning is
 * invisible rather than the bar vanishing mid-hero.
 *
 * Starts unpinned, matching the server render, and decides on mount, so a
 * reload or a #source link that lands below the hero pins straight away.
 */
function usePinnedAfter(stickAfter?: string) {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (!stickAfter) return;
    const target = document.getElementById(stickAfter);
    if (!target) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      if (target.getBoundingClientRect().bottom <= 0) setPinned(true);
      else if (window.scrollY <= 0) setPinned(false);
    };
    // One measurement per frame, however many scroll events arrive.
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [stickAfter]);

  return pinned;
}

// A 72px bar (border included), so the hero below can fill exactly the rest of
// the first screen. See Hero's min-height. The outer div holds those 72px in
// the flow while the bar itself is pinned, so nothing below jumps.
export function SiteHeader({ stickAfter }: { stickAfter?: string }) {
  const pinned = usePinnedAfter(stickAfter);

  return (
    <div className="h-18">
      <header
        className={cn(
          "z-50 h-18 border-b bg-background",
          pinned
            ? "fixed inset-x-0 top-0 animate-in duration-150 ease-[cubic-bezier(0.2,0,0,1)] slide-in-from-top motion-reduce:animate-none"
            : "relative",
        )}
      >
        <div className="flex h-full items-stretch justify-between px-4 md:px-12">
          <div className="flex items-center border-r border-line-subtle pr-6">
            <HomeLink emblemClassName="size-9" />
          </div>

          <nav aria-label="Primary" className="hidden items-center lg:flex">
            <Link
              to="/roadmap"
              activeProps={{ className: "text-primary" }}
              className={cn(
                linkHover,
                "px-4 py-1 text-label font-medium tracking-[0.12em] uppercase xl:px-6",
              )}
            >
              Roadmap
            </Link>
            {NAV.map((item) => (
              <Fragment key={item.label}>
                <span
                  aria-hidden="true"
                  className="h-4 w-px self-center bg-border"
                />
                <a
                  href={item.href}
                  {...linkProps(item.href)}
                  className={cn(
                    linkHover,
                    "px-4 py-1 text-label font-medium tracking-[0.12em] uppercase xl:px-6",
                  )}
                >
                  {item.label}
                </a>
              </Fragment>
            ))}
          </nav>

          <div className="flex items-center gap-4 pl-6 md:gap-6">
            <span
              aria-hidden="true"
              className="hidden h-6 w-px self-center bg-border sm:block"
            />
            {/* A link styled as a button, not a Base UI Button: Button forces
              role="button" semantics, and this navigates. */}
            <HeaderDownload />
          </div>
        </div>
      </header>
    </div>
  );
}
