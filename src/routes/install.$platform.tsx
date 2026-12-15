import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowDownToLine } from "lucide-react";
import {
  GAME_SIZE,
  InstallSteps,
  PLATFORM_DETAIL,
} from "@/components/downloads/install-steps";
import { Crosshair } from "@/components/home/decor";
import {
  DownloadLink,
  FileFacts,
  LABEL,
  useLauncherDownload,
} from "@/components/home/download";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { buttonVariants } from "@/components/ui/button";
import { launcherReleaseQuery } from "@/lib/launcher-release";
import { DISCORD, SITE, linkProps } from "@/lib/links";
import { PLATFORMS } from "@/lib/platform";
import { cn } from "@/lib/utils";

// What to do with the file once it has downloaded. The download buttons open
// this page as they start the download (see DownloadLink). The page itself
// never starts one: reloading it, going Back or following a pasted link must
// not produce a second copy ("VortexLauncher(1).AppImage" would break the
// Linux steps, which name the file).

export const Route = createFileRoute("/install/$platform")({
  ssr: true,
  loader: async ({ params, context }) => {
    const platform = PLATFORMS.find((p) => p === params.platform);
    if (!platform) throw notFound();
    await context.queryClient.ensureQueryData(launcherReleaseQuery);
    return { platform };
  },
  head: ({ loaderData, params }) => ({
    meta: [
      {
        title: loaderData
          ? `Install Vortex Arena on ${LABEL[loaderData.platform]}`
          : "Vortex Arena",
      },
      { property: "og:url", content: `${SITE}/install/${params.platform}` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/install/${params.platform}` }],
  }),
  component: InstallPage,
});

const textLink =
  "underline underline-offset-4 transition-colors duration-80 ease-linear hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-primary";

function InstallPage() {
  const { platform } = Route.useLoaderData();
  const { primary, others, pageUrl } = useLauncherDownload(platform);
  const detail = PLATFORM_DETAIL[platform];

  return (
    <>
      <SiteHeader platform={platform} />
      <main className="relative mx-auto max-w-360 px-4 py-12 md:px-12 md:py-16">
        <Crosshair className="absolute top-6 left-6 hidden text-muted-foreground sm:block" />
        <Crosshair className="absolute top-6 right-6 hidden text-muted-foreground sm:block" />

        <div className="mx-auto flex max-w-3xl flex-col gap-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4 text-telemetry font-medium text-muted-foreground uppercase">
            <p>
              Not on {LABEL[platform]}?{" "}
              {others.map((o, i) => (
                <span key={o.platform}>
                  {i > 0 && " · "}
                  <DownloadLink offer={o} className={textLink}>
                    {LABEL[o.platform]}
                  </DownloadLink>
                </span>
              ))}
            </p>
            <Link to="/downloads" className={textLink}>
              All downloads &amp; guide
            </Link>
          </div>

          <header className="flex flex-col gap-4">
            <p className="text-label font-medium text-primary uppercase">
              + {detail.format} · {detail.arch}
            </p>
            <h1 className="font-display text-headline font-extrabold uppercase">
              Install Vortex Arena on {LABEL[platform]}
            </h1>

            {primary ? (
              <div className="flex flex-col gap-3 border border-primary bg-background p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-foreground">
                    Your download has started.{" "}
                    <DownloadLink offer={primary} className={textLink}>
                      Download again
                    </DownloadLink>
                  </p>
                  <DownloadLink
                    offer={primary}
                    className={cn(
                      buttonVariants({ variant: "acid", size: "cta" }),
                    )}
                  >
                    <ArrowDownToLine strokeWidth={2.4} />
                    {primary.name}
                  </DownloadLink>
                </div>
                <div className="text-telemetry font-medium text-muted-foreground uppercase tabular-nums">
                  <FileFacts offer={primary} />
                </div>
              </div>
            ) : (
              <p className="border border-border p-5 text-sm text-muted-foreground">
                There is no {LABEL[platform]} build in the latest release. See{" "}
                <a href={pageUrl} {...linkProps(pageUrl)} className={textLink}>
                  all files on GitHub
                </a>
                .
              </p>
            )}
          </header>

          <section
            aria-label={`${LABEL[platform]} install steps`}
            className="border border-border bg-background p-6"
          >
            <InstallSteps platform={platform} />
          </section>

          <div className="flex flex-col gap-3 border-t border-border pt-6 text-sm text-muted-foreground">
            <p>
              The first launch downloads the game ({GAME_SIZE}). Play unlocks
              when it&apos;s done; after that, the game and the launcher update
              themselves.
            </p>
            <p>
              Stuck?{" "}
              <a href={DISCORD} {...linkProps(DISCORD)} className={textLink}>
                Ask in Discord
              </a>{" "}
              or view{" "}
              <Link to="/downloads" className={textLink}>
                all downloads
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
