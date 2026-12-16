import { InstallSteps } from "@/components/downloads/install-steps";
import { Crosshair, Slashes } from "@/components/home/decor";
import { useLauncherDownload } from "@/components/home/download";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { launcherReleaseQuery } from "@/lib/launcher-release";
import { DISCORD, linkProps } from "@/lib/links";
import { PLATFORMS, type Platform } from "@/lib/platform";
import { cn, textLink } from "@/lib/utils";
import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { Check } from "lucide-react";

export const Route = createFileRoute("/download-started")({
  validateSearch: (search: Record<string, unknown>): { os?: Platform } => ({
    os: PLATFORMS.find((p) => p === search.os),
  }),
  beforeLoad: ({ search }) => {
    if (!search.os) throw redirect({ to: "/downloads" });
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(launcherReleaseQuery),
  head: () => ({
    meta: [
      { title: "Download started — Vortex Arena" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DownloadStartedPage,
});

// Opened by DownloadLink as its click starts the download. The page never
// starts one itself: a reload, Back or a pasted link must not produce a second
// copy ("VortexLauncher(1).AppImage" would break the Linux steps).

const link = cn(textLink, "text-foreground underline");

function DownloadStartedPage() {
  const { os } = Route.useSearch();
  const { primary } = useLauncherDownload(os ?? null);
  if (!os) return null; // beforeLoad has already redirected.

  return (
    <>
      <SiteHeader />
      <main className="relative mx-auto max-w-360 px-4 py-12 md:px-12 md:py-20">
        <Crosshair className="absolute top-6 left-6 hidden text-bone-muted sm:block" />
        <Crosshair className="absolute top-6 right-6 hidden text-bone-muted sm:block" />

        <div className="mx-auto flex max-w-3xl flex-col gap-10">
          <header className="flex flex-col gap-5">
            <p className="flex items-center gap-2.5 text-label font-semibold text-primary uppercase">
              <span className="flex size-5 items-center justify-center bg-primary text-primary-foreground">
                <Check
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={3.5}
                />
              </span>
              Download started
            </p>

            <h1 className="font-display text-headline font-extrabold uppercase">
              Thanks for downloading!
            </h1>
            {primary && (
              <p className="text-telemetry font-medium text-muted-foreground uppercase tabular-nums">
                Didn&apos;t start?{" "}
                <a href={primary.url} className={link}>
                  Download again
                </a>
              </p>
            )}
          </header>

          <section
            aria-labelledby="steps-title"
            className="border border-primary max-w-2xl"
          >
            <div className="flex items-center justify-between bg-primary px-6 py-2 text-primary-foreground ">
              <h2
                id="steps-title"
                className="text-label font-semibold uppercase"
              >
                Next steps
              </h2>
              <Slashes count={4} className="h-3" />
            </div>
            <InstallSteps platform={os} className="p-6" />
          </section>

          <p className="pt-6 text-sm leading-relaxed">
            Stuck?{" "}
            <a href={DISCORD} {...linkProps(DISCORD)} className={link}>
              Ask in Discord
            </a>{" "}
            or see{" "}
            <Link to="/downloads" className={link}>
              all downloads
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
