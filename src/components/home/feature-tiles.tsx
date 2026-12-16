import { useMemo, useState, useSyncExternalStore } from "react";
import AutoScroll from "embla-carousel-auto-scroll";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

// Also listed as the game's images in the structured data.
export const shots = [
  { name: "solarium-vista", alt: "First-person gameplay on Solarium" },
  { name: "sunset-duel", alt: "A first-person duel at sunset" },
  { name: "rocket-inferno", alt: "A first-person rocket blast on Xoylent" },
  { name: "implosion-impact", alt: "A first-person hit on Implosion" },
  { name: "finalrage-lava", alt: "A player over the lava floor of Final Rage" },
  {
    name: "space-elevator",
    alt: "A player on the Space Elevator, above the horizon",
  },
];

const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** False during SSR and hydration, then the visitor's real setting. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reducedMotion).matches,
    () => false,
  );
}

/**
 * Game screenshots Carousel
 */
export function FeatureTiles() {
  const still = usePrefersReducedMotion();
  // One plugin instance per carousel, kept across renders.
  const [autoScroll] = useState(() =>
    AutoScroll({ speed: 0.5, startDelay: 0, stopOnInteraction: false }),
  );
  const plugins = useMemo(
    () => (still ? [] : [autoScroll]),
    [still, autoScroll],
  );

  return (
    // Same padding as the intro section above it.
    <section className="border-b px-4 py-16 md:px-12">
      <Carousel
        aria-label="Screenshots"
        opts={{ loop: true, align: "start", dragFree: true }}
        plugins={plugins}
      >
        {/* -ml-4 on the track and pl-4 on each slide make a 16px gap that
            Embla's loop measures correctly (a flex `gap` would break it). */}
        <CarouselContent className="-ml-4">
          {shots.map((shot) => (
            <CarouselItem
              key={shot.name}
              className="basis-[70vw] pl-4 sm:basis-[42vw] lg:basis-[26vw]"
            >
              <div className="relative aspect-video overflow-hidden border">
                <img
                  src={`/assets/shots/${shot.name}-1920.webp`}
                  srcSet={`/assets/shots/${shot.name}-960.webp 960w, /assets/shots/${shot.name}-1920.webp 1920w`}
                  sizes="(min-width: 1024px) 26vw, (min-width: 640px) 42vw, 70vw"
                  width={1920}
                  height={1080}
                  alt={shot.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="absolute inset-0 size-full object-cover select-none"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {still && (
          <>
            <CarouselPrevious />
            <CarouselNext />
          </>
        )}
      </Carousel>
    </section>
  );
}
