import { useSuspenseQuery } from "@tanstack/react-query";
import { latestBuildQuery } from "@/lib/latest-build";
import type { Platform } from "@/lib/platform";
import { cn } from "@/lib/utils";
import { Crosshair } from "./decor";
import { HeroDownload } from "./download";

export function Hero({ platform }: { platform: Platform | null }) {
  // Preloaded by the route loader, so this never suspends on first render.
  const { data: latestBuild } = useSuspenseQuery(latestBuildQuery);

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      // Fills the first screen under the 72px header (h-18).
      className="relative flex min-h-[calc(100svh-4.5rem)] items-stretch overflow-hidden border-b border-border"
    >
      <HeroImage />
      <Crosshairs />
      <RulerTicks />

      {/* The grid bands above and below the copy also centre it vertically
			    (flex-1 each) and keep at least 64px of breathing room (min-h-16). */}
      <div className="relative z-10 flex w-full flex-col px-4 md:px-12">
        <GridBand fade="down" />
        <div className="grid grid-cols-4 items-center gap-6 lg:grid-cols-12">
          <div className="col-span-4 flex flex-col gap-8 lg:col-span-7">
            <div className="flex items-center gap-4">
              <p className="text-label font-medium uppercase sm:whitespace-nowrap">
                + Open-source arena FPS
              </p>
            </div>

            <h1
              id="hero-title"
              className="font-display text-display font-extrabold uppercase lg:text-[min(7.5vw,7.5rem)]"
            >
              Vortex Arena
            </h1>
            <h2 className="text-display font-extrabold uppercase text-primary lg:text-[min(7vw,4rem)] max-w-160">
              Classic arena shooter
            </h2>

            <p className="max-w-prose text-body-lg text-pretty">
              Rebuilt from Xonotic.
            </p>

            {/* Links styled as buttons, not Base UI Buttons: Button forces
                role="button" semantics, and these navigate. */}
            <HeroDownload platform={platform} />
          </div>

          <div className="flex items-end justify-end self-end lg:col-span-5 lg:pt-0 min-w-40">
            {latestBuild ? (
              <a
                href={latestBuild.url}
                rel="noopener noreferrer"
                target="_blank"
                title={latestBuild.tag}
                className={`group ${buildBadge} hover:border-primary focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary`}
              >
                <span className="text-primary">
                  Build: alpha {latestBuild.tag}
                </span>
                <span className="text-muted-foreground group-hover:text-white group-focus-visible:text-primary">
                  <time dateTime={latestBuild.date}>{latestBuild.date}</time>
                </span>
              </a>
            ) : (
              <div className={buildBadge}>
                <span className="text-primary">Build: alpha</span>
              </div>
            )}
          </div>
        </div>
        <GridBand fade="up" />
      </div>
    </section>
  );
}

const decor = "pointer-events-none absolute select-none";

const buildBadge =
  "flex flex-col items-end gap-1 border bg-background/90 px-4 py-2 text-telemetry font-medium uppercase tabular-nums";

function HeroImage() {
  return (
    <div aria-hidden="true" className={cn(decor, "inset-0 grid grid-cols-12")}>
      <div className="relative col-span-12 lg:col-span-8 lg:col-start-5">
        <img
          src="/assets/solarium-1920.webp"
          srcSet="/assets/solarium-960.webp 960w, /assets/solarium-1920.webp 1920w"
          sizes="(min-width: 1024px) 67vw, 100vw"
          width={1920}
          height={1080}
          alt=""
          fetchPriority="high"
          className="size-full object-cover object-center"
        />
        {/* Background fade */}
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/60 to-transparent lg:via-25% lg:to-55%" />
        <div className="absolute inset-0 bg-linear-to-t from-background to-transparent to-40%" />
      </div>
    </div>
  );
}

/**
 * The 12-column layout grid as hairlines, in the empty bands above and below
 * the copy (desktop only). Being in the flow, with the content's own padding
 * and columns, the lines line up with the content grid and never run through
 * the text, at any viewport height.
 *
 * Two masks, intersected: one fades the lines out towards the copy (`fade` is
 * the direction of travel away from the hero's edge), so they dissolve rather
 * than stop dead; the other fades them out to the right before they reach the
 * image (which starts at column 5, about a third of the way across).
 */
const bandFade = {
  down: "[mask-image:linear-gradient(to_right,black_22%,transparent_38%),linear-gradient(to_bottom,black,transparent)]",
  up: "[mask-image:linear-gradient(to_right,black_22%,transparent_38%),linear-gradient(to_top,black,transparent)]",
};

function GridBand({ fade }: { fade: keyof typeof bandFade }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none min-h-16 flex-1 select-none gap-6 mask-intersect lg:grid lg:grid-cols-12",
        bandFade[fade],
      )}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="hidden border-l border-line-subtle lg:block" />
      ))}
    </div>
  );
}

/** Registration marks in the four corners. */
function Crosshairs() {
  const corners = [
    "top-6 left-6",
    "top-6 right-6",
    "bottom-6 left-6",
    "bottom-6 right-6",
  ];
  return corners.map((pos) => (
    <Crosshair
      key={pos}
      className={cn("absolute z-10 hidden text-muted-foreground sm:block", pos)}
    />
  ));
}

/** Ruler ticks down the right edge, longest at the centre (xl and up). */
function RulerTicks() {
  const ticks = [
    "w-2 bg-line",
    "w-1 bg-line-subtle",
    "w-1 bg-line-subtle",
    "w-2 bg-line",
    "w-1 bg-line-subtle",
    "w-1 bg-line-subtle",
    "w-3 bg-muted-foreground",
    "w-1 bg-line-subtle",
    "w-1 bg-line-subtle",
    "w-2 bg-line",
    "w-1 bg-line-subtle",
    "w-1 bg-line-subtle",
    "w-2 bg-line",
  ];
  return (
    <div
      aria-hidden="true"
      className={cn(
        decor,
        "top-1/2 right-4 z-10 hidden -translate-y-1/2 flex-col justify-center gap-1 xl:flex",
      )}
    >
      {ticks.map((tick, i) => (
        <span key={i} className={cn("h-px", tick)} />
      ))}
    </div>
  );
}
