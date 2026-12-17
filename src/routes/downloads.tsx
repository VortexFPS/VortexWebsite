import { REQUIREMENTS } from "@/components/downloads/install-steps";
import { Crosshairs } from "@/components/home/decor";
import {
  DownloadLink,
  LABEL,
  formatSize,
  useLauncherDownload,
} from "@/components/home/download";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { PlatformIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { launcherReleaseQuery } from "@/lib/launcher-release";
import { SITE, linkProps } from "@/lib/links";
import { PLATFORMS, getPlatform } from "@/lib/platform";
import { cn } from "@/lib/utils";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/downloads")({
  head: () => ({
    meta: [
      { title: "Downloads — Vortex Arena" },
      {
        name: "description",
        content:
          "Download Vortex Launcher for Windows, Linux, and macOS (Apple Silicon).",
      },
      { property: "og:title", content: "Downloads — Vortex Arena" },
      {
        property: "og:description",
        content:
          "Get Vortex Launcher for Windows, Linux or macOS (Apple Silicon). It installs Vortex Arena and keeps it up to date.",
      },
      { property: "og:url", content: `${SITE}/downloads` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/downloads` }],
  }),
  headers: () => ({
    "Cache-Control": "private, max-age=300",
    Vary: "User-Agent, Sec-CH-UA-Platform",
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(launcherReleaseQuery);
    return { platform: getPlatform() };
  },
  component: DownloadsPage,
});

function DownloadsPage() {
  const { platform } = Route.useLoaderData();
  const { offers, pageUrl } = useLauncherDownload(platform);

  return (
    <>
      <SiteHeader />
      <main>
        <section
          aria-labelledby="downloads-title"
          className="relative overflow-hidden border-b"
        >
          <Crosshairs />

          <div className="mx-auto grid max-w-360 px-4 py-14 md:px-12 md:py-20">
            <h1
              id="downloads-title"
              className="font-display text-display font-extrabold text-balance uppercase"
            >
              Downloads
            </h1>
          </div>
        </section>

        <section
          id="files"
          aria-label="Launcher downloads"
          className="mx-auto max-w-360 px-4 py-14 md:px-12 md:py-20"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {PLATFORMS.map((p) => {
              const offer = offers.find((o) => o.platform === p);
              const isHighlighted = platform === p;

              return (
                <article
                  key={p}
                  aria-labelledby={`file-title-${p}`}
                  className={cn(
                    "flex flex-col justify-between gap-10 border p-6 transition-[border-color,box-shadow] duration-150 ease-linear md:p-8",
                    isHighlighted
                      ? "border-primary shadow-[6px_6px_0_0_var(--color-primary)]"
                      : "hover:border-muted-foreground",
                  )}
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2
                        id={`file-title-${p}`}
                        className="flex items-center gap-3 font-display text-title font-extrabold uppercase"
                      >
                        <PlatformIcon
                          platform={p}
                          className={cn(
                            "size-[0.85em] shrink-0",
                            isHighlighted
                              ? "text-primary"
                              : "text-muted-foreground",
                          )}
                        />
                        {LABEL[p]}
                      </h2>

                      {isHighlighted && (
                        <span className="shrink-0 bg-primary px-2 py-1 text-telemetry leading-none font-bold text-primary-foreground uppercase">
                          Your OS
                        </span>
                      )}
                    </div>

                    <p className="border-t border-dashed pt-4 text-telemetry font-medium text-muted-foreground uppercase tabular-nums">
                      {REQUIREMENTS[p]}
                      {offer?.file && ` · ${formatSize(offer.file.size)}`}
                    </p>
                  </div>

                  {offer ? (
                    <DownloadLink
                      offer={offer}
                      aria-label={`Download for ${LABEL[p]}`}
                      className={cn(
                        buttonVariants({
                          variant: isHighlighted ? "acid" : "bone",
                          size: "xl",
                        }),
                        "w-full justify-between",
                      )}
                    >
                      <span>Download</span>
                      <ArrowDownToLine
                        strokeWidth={2.4}
                        className="transition-transform duration-150 ease-linear group-hover/button:translate-y-0.5"
                      />
                    </DownloadLink>
                  ) : (
                    <a
                      href={pageUrl}
                      {...linkProps(pageUrl)}
                      className={cn(
                        buttonVariants({ variant: "bone", size: "xl" }),
                        "w-full justify-between",
                      )}
                    >
                      <span>See on GitHub</span>
                      <ArrowUpRight
                        strokeWidth={2.4}
                        className="transition-transform duration-150 ease-linear group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                      />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
