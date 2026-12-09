import { DiscordIcon, GitHubIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ARENA_SOURCE, DISCORD, linkProps } from "@/lib/links";
import { cn } from "@/lib/utils";
import { Slashes } from "./decor";

const smallPrint =
  "font-sans text-body-lg font-medium tracking-normal normal-case";
const section =
  "border-t border-border px-4 py-16 md:px-12 max-w-360 justify-self-center";
const grid = "grid items-center gap-8 lg:grid-cols-12 lg:gap-6";
const headline = "font-display text-headline font-extrabold uppercase";

export function DiscordBanner() {
  return (
    <section aria-labelledby="discord-title" className={section}>
      <div className={grid}>
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Separator />
          <h2 id="discord-title" className={headline}>
            Get in our Discord server
          </h2>
          <Slashes count={6} />
        </div>
        <a
          href={DISCORD}
          {...linkProps(DISCORD)}
          className={cn(
            buttonVariants({ variant: "bone-solid", size: "tile" }),
            "lg:col-span-5",
          )}
        >
          <DiscordIcon />
          Join Discord playtests
          <span
            className={cn(
              smallPrint,
              "text-background/70 group-hover/button:text-muted-foreground",
            )}
          >
            Be part of the community
          </span>
        </a>
      </div>
    </section>
  );
}

export function SourceBanner() {
  return (
    <section aria-labelledby="source-code-title" className={section}>
      <div className={grid}>
        <div className="flex flex-col gap-6 lg:col-span-7 lg:col-start-6 lg:items-end lg:text-right">
          <Separator />
          <h2 id="source-code-title" className={cn(headline, "text-primary")}>
            Get the source code
          </h2>
          <Slashes count={6} className="text-primary" />
        </div>
        <a
          href={ARENA_SOURCE}
          {...linkProps(ARENA_SOURCE)}
          className={cn(
            buttonVariants({ variant: "acid", size: "tile" }),
            "lg:order-first lg:col-span-5 lg:col-start-1 lg:row-start-1",
          )}
        >
          <GitHubIcon />
          Vortex Arena on GitHub
          {/* No spaces to break at, so without wrap-anywhere this line sets the
					    tile's minimum width and pushes it off narrow screens. */}
          <span
            className={cn(smallPrint, "text-sm wrap-anywhere sm:text-body-lg")}
          >
            github.com/VortexFPS/VortexArena
          </span>
        </a>
      </div>
    </section>
  );
}
