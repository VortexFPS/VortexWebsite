import { Link } from "@tanstack/react-router";
import { HomeLink } from "@/components/brand/home-link";
import { Separator } from "@/components/ui/separator";
import { ARENA_LICENCE, NAV, linkProps } from "@/lib/links";
import { Fragment } from "react";
import { Crosshair } from "./decor";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      {/* Phones: everything stacked and centred. md+: left-aligned, with
          the crosshairs framing it; lg+: one row. */}
      <div className="relative flex flex-col items-center gap-8 px-4 py-10 text-center md:items-stretch md:px-12 md:text-left lg:flex-row lg:items-center lg:justify-between">
        <Crosshair className="absolute top-1/2 left-3 hidden -translate-y-1/2 text-muted-foreground md:block" />
        <Crosshair className="absolute top-1/2 right-3 hidden -translate-y-1/2 text-muted-foreground md:block" />

        <HomeLink
          className="self-center md:self-start lg:self-auto"
          emblemClassName="size-11"
        />

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-y-2 md:justify-start"
        >
          {NAV.map((item, i) => {
            const itemClass =
              "px-5 py-1 text-sm transition-colors duration-80 ease-linear md:first:pl-0 hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-primary";
            return (
              <Fragment key={item.label}>
                {i > 0 && (
                  <Separator
                    orientation="vertical"
                    className="data-vertical:h-4 data-vertical:self-center"
                  />
                )}
                {"to" in item ? (
                  <Link
                    to={item.to}
                    activeProps={{ className: "text-primary" }}
                    className={itemClass}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    href={item.href}
                    {...linkProps(item.href)}
                    className={itemClass}
                  >
                    {item.label}
                  </a>
                )}
              </Fragment>
            );
          })}
        </nav>

        <div className="max-w-96 text-xs text-muted-foreground md:border-l md:px-12">
          {/* The left rule only reads as a divider beside the nav; centred on
              phones it would hang off one side of the text. */}
          <p>
            Vortex Arena is free software, licensed under the{" "}
            <a
              href={ARENA_LICENCE}
              rel="noopener noreferrer"
              target="_blank"
              className="underline underline-offset-2 transition-colors duration-80 ease-linear hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              GNU GPL v3 or later
            </a>
            .
          </p>
          <br />
          <br />
          <p>
            The Vortex Arena name, emblem and wordmark are not covered by any
            open licence.
          </p>
        </div>
      </div>
    </footer>
  );
}
