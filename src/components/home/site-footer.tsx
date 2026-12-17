import { Link } from "@tanstack/react-router";
import { HomeLink } from "@/components/brand/home-link";
import { ARENA_LICENCE, NAV, linkProps } from "@/lib/links";
import { linkHover } from "@/lib/utils";
import { Fragment } from "react";
import { Crosshair } from "./decor";

const itemClass = `${linkHover} px-5 py-1 text-sm md:first:pl-0`;

export function SiteFooter() {
  return (
    <footer className="border-t">
      {/* Phones: everything stacked and centred. md+: left-aligned, with
          the crosshairs framing it; lg+: one row. */}
      <div className="relative flex flex-col items-center gap-8 px-4 py-10 text-center md:items-stretch md:px-12 md:text-left lg:flex-row lg:items-center lg:justify-between">
        <Crosshair className="absolute top-1/2 left-3 hidden -translate-y-1/2 text-bone-muted md:block" />
        <Crosshair className="absolute top-1/2 right-3 hidden -translate-y-1/2 text-bone-muted md:block" />

        <HomeLink
          className="self-center md:self-start lg:self-auto"
          emblemClassName="size-11"
        />

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-y-2 md:justify-start"
        >
          <Link
            to="/downloads"
            activeProps={{ className: "text-primary" }}
            className={itemClass}
          >
            Downloads
          </Link>
          <span
            aria-hidden="true"
            className="h-4 w-px self-center bg-border"
          />
          <Link
            to="/roadmap"
            activeProps={{ className: "text-primary" }}
            className={itemClass}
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
                className={itemClass}
              >
                {item.label}
              </a>
            </Fragment>
          ))}
        </nav>

        <div className="max-w-96 space-y-8 text-xs text-muted-foreground md:border-l md:px-12">
          {/* The left rule only reads as a divider beside the nav; centred on
              phones it would hang off one side of the text. */}
          <p>
            Vortex Arena is free software, licensed under the{" "}
            <a
              href={ARENA_LICENCE}
              rel="noopener noreferrer"
              target="_blank"
              className={`${linkHover} underline underline-offset-2`}
            >
              GNU GPL v3 or later
            </a>
            .
          </p>
          <p>
            The Vortex Arena name, emblem and wordmark are not covered by any
            open licence.
          </p>
        </div>
      </div>
    </footer>
  );
}
