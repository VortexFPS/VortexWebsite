import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";
import {
  GAME_SIZE,
  InstallSteps,
  PLATFORM_DETAIL,
} from "@/components/downloads/install-steps";
import { Crosshair, Slashes } from "@/components/home/decor";
import {
  CopyButton,
  HASH_COMMAND,
  LABEL,
  type Offer,
  formatSize,
  useLauncherDownload,
} from "@/components/home/download";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { StatusStrip } from "@/components/home/status-strip";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { latestBuildQuery } from "@/lib/latest-build";
import { LAUNCHER_ASSET, launcherReleaseQuery } from "@/lib/launcher-release";
import { ARENA_SOURCE, DISCORD, SITE, linkProps } from "@/lib/links";
import { PLATFORMS, type Platform, getPlatform } from "@/lib/platform";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/downloads")({
  ssr: true,
  head: () => ({
    meta: [
      { title: "Downloads — Vortex Arena" },
      {
        name: "description",
        content:
          "Download Vortex Launcher for Windows, Linux, and macOS (Apple Silicon), verify SHA-256 checksums, and follow the step-by-step install guide.",
      },
      { property: "og:title", content: "Downloads — Vortex Arena" },
      { property: "og:url", content: `${SITE}/downloads` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/downloads` }],
  }),
  headers: () => ({
    "Cache-Control": "private, max-age=300",
    Vary: "User-Agent, Sec-CH-UA-Platform",
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(latestBuildQuery),
      context.queryClient.ensureQueryData(launcherReleaseQuery),
    ]);
    return { platform: getPlatform() };
  },
  component: DownloadsPage,
});

const howToSteps = [
  {
    title: "Download the launcher",
    body: "Pick the Windows, Linux, or macOS installer below. No account or sign-up is required.",
  },
  {
    title: "Approve the unsigned build",
    body: "The launcher isn't code-signed yet, so your OS shows a one-time warning or needs execute permission.",
  },
  {
    title: `Launch & install (${GAME_SIZE})`,
    body: "First launch downloads the Arena alpha build and verifies integrity. Future updates run automatically.",
  },
];

const badgeClass =
  "flex flex-col items-start gap-1 border border-border bg-background/90 px-4 py-2 text-telemetry font-medium uppercase tabular-nums lg:items-end";
const inlineLinkClass =
  "text-label font-medium uppercase tracking-wider text-muted-foreground underline-offset-4 transition-colors duration-80 ease-linear hover:text-primary hover:underline focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-primary";

function DownloadsPage() {
  const { platform } = Route.useLoaderData();
  const { offers, release, pageUrl } = useLauncherDownload(platform);
  const { data: latestBuild } = useSuspenseQuery(latestBuildQuery);
  const [startedPlatform, setStartedPlatform] = useState<Platform | null>(null);

  const activePlatform = startedPlatform ?? platform;
  const offerByPlatform = new Map<Platform, Offer>(
    offers.map((offer) => [offer.platform, offer]),
  );

  return (
    <>
      <SiteHeader platform={platform} />
      <main>
        <section
          aria-labelledby="downloads-title"
          className="relative overflow-hidden border-b border-border"
        >
          <Crosshair className="absolute top-6 left-6 hidden text-muted-foreground sm:block" />
          <Crosshair className="absolute top-6 right-6 hidden text-muted-foreground sm:block" />
          <Crosshair className="absolute bottom-6 left-6 hidden text-muted-foreground sm:block" />
          <Crosshair className="absolute right-6 bottom-6 hidden text-muted-foreground sm:block" />

          <div className="mx-auto grid max-w-360 items-end gap-8 px-4 py-12 md:px-12 md:py-16 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-8">
              <p className="text-label font-medium text-muted-foreground uppercase">
                + Launcher &amp; game builds
              </p>
              <h1
                id="downloads-title"
                className="font-display text-display font-extrabold uppercase"
              >
                Downloads
              </h1>
              <p className="max-w-prose text-body-lg text-pretty text-muted-foreground">
                Download the{" "}
                <strong className="font-semibold text-foreground">
                  Vortex Launcher
                </strong>{" "}
                for Windows, Linux, or macOS. On first launch it downloads the
                latest Arena build ({GAME_SIZE}), verifies files, and keeps both
                the launcher and game up to date.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:flex-col lg:items-end">
              {release ? (
                <a
                  href={release.pageUrl}
                  {...linkProps(release.pageUrl)}
                  className={cn(
                    badgeClass,
                    "group hover:border-primary focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary",
                  )}
                >
                  <span className="text-primary">
                    Launcher: {release.version}
                  </span>
                  <span className="text-muted-foreground group-hover:text-foreground">
                    <time dateTime={release.date}>{release.date}</time>
                  </span>
                </a>
              ) : (
                <div className={badgeClass}>
                  <span className="text-primary">Launcher: Latest</span>
                </div>
              )}

              {latestBuild ? (
                <a
                  href={latestBuild.url}
                  {...linkProps(latestBuild.url)}
                  className={cn(
                    badgeClass,
                    "group hover:border-primary focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary",
                  )}
                >
                  <span className="text-foreground">
                    Arena: alpha {latestBuild.tag}
                  </span>
                  <span className="text-muted-foreground group-hover:text-foreground">
                    <time dateTime={latestBuild.date}>{latestBuild.date}</time>
                  </span>
                </a>
              ) : (
                <div className={badgeClass}>
                  <span className="text-foreground">Arena: alpha</span>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="border-b border-border">
          <StatusStrip />
        </div>

        <section
          id="files"
          aria-labelledby="files-title"
          className="mx-auto max-w-360 px-4 py-14 md:px-12"
        >
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <h2
              id="files-title"
              className="font-display text-headline font-extrabold uppercase"
            >
              <span aria-hidden="true" className="text-muted-foreground">
                //{" "}
              </span>
              Downloadable files
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href="#guide" className={inlineLinkClass}>
                How to download
              </a>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <a href="#install-guide" className={inlineLinkClass}>
                Install steps
              </a>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <a href={pageUrl} {...linkProps(pageUrl)} className={inlineLinkClass}>
                All GitHub assets
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PLATFORMS.map((p) => {
              const offer = offerByPlatform.get(p);
              const detail = PLATFORM_DETAIL[p];
              const isHighlighted = activePlatform === p;
              const justStarted = startedPlatform === p;

              return (
                <article
                  key={p}
                  aria-labelledby={`file-title-${p}`}
                  className={cn(
                    "flex flex-col justify-between gap-6 border bg-background p-6",
                    isHighlighted ? "border-primary" : "border-border",
                  )}
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3
                          id={`file-title-${p}`}
                          className="font-display text-title font-extrabold uppercase"
                        >
                          {LABEL[p]}
                        </h3>
                        <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                          {detail.format}
                        </p>
                      </div>

                      {justStarted ? (
                        <span className="inline-flex items-center gap-1 bg-primary px-2 py-1 text-telemetry font-semibold text-primary-foreground uppercase">
                          <Check className="size-3" aria-hidden="true" />
                          Started
                        </span>
                      ) : isHighlighted ? (
                        <span className="bg-primary px-2 py-1 text-telemetry font-semibold text-primary-foreground uppercase">
                          Your OS
                        </span>
                      ) : (
                        <span className="border border-line px-2 py-1 text-telemetry font-medium text-muted-foreground uppercase">
                          {detail.arch}
                        </span>
                      )}
                    </div>

                    <div className="border border-line bg-muted/30 px-3 py-2 font-mono text-xs text-foreground break-all sm:text-sm">
                      {offer?.name ?? LAUNCHER_ASSET[p]}
                    </div>

                    <dl className="grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-2 text-xs tabular-nums">
                      <dt className="text-muted-foreground uppercase">
                        Version
                      </dt>
                      <dd>{release?.version ?? "Latest"}</dd>

                      <dt className="text-muted-foreground uppercase">Size</dt>
                      <dd>
                        {offer?.file ? formatSize(offer.file.size) : "See GitHub"}
                      </dd>

                      <dt className="text-muted-foreground uppercase">System</dt>
                      <dd>{detail.requirements}</dd>

                      <dt className="text-muted-foreground uppercase">
                        SHA-256
                      </dt>
                      <dd className="flex min-w-0 items-center gap-1.5">
                        {offer?.file?.sha256 ? (
                          <>
                            <code
                              title={offer.file.sha256}
                              aria-label={`SHA-256 ${offer.file.sha256}`}
                              className="truncate font-mono text-foreground"
                            >
                              {offer.file.sha256.slice(0, 8)}…
                              {offer.file.sha256.slice(-8)}
                            </code>
                            <CopyButton
                              value={offer.file.sha256}
                              verify={`${HASH_COMMAND[p]} ${offer.name}`}
                            />
                          </>
                        ) : (
                          <a
                            href={pageUrl}
                            {...linkProps(pageUrl)}
                            className="underline underline-offset-4 hover:text-primary"
                          >
                            On release page
                          </a>
                        )}
                      </dd>
                    </dl>
                  </div>

                  {offer ? (
                    <a
                      href={offer.url}
                      title={
                        p === "macos"
                          ? `${offer.name} (Apple Silicon)`
                          : offer.name
                      }
                      onClick={() => setStartedPlatform(p)}
                      className={cn(
                        buttonVariants({
                          variant: isHighlighted ? "acid" : "bone",
                          size: "xl",
                        }),
                        "w-full justify-between",
                      )}
                    >
                      <span>Download {LABEL[p]}</span>
                      <ArrowDownToLine strokeWidth={2.4} />
                    </a>
                  ) : (
                    <a
                      href={pageUrl}
                      {...linkProps(pageUrl)}
                      className={cn(
                        buttonVariants({ variant: "bone", size: "xl" }),
                        "w-full justify-between",
                      )}
                    >
                      <span>Not in latest · All files</span>
                      <ArrowUpRight strokeWidth={2.4} />
                    </a>
                  )}
                </article>
              );
            })}
          </div>

          <div className="mt-8">
            <Table variant="ruled">
              <TableBody>
                <TableRow className="relative *:border-l">
                  <TableCell className="px-3 py-3 font-medium whitespace-normal sm:px-4">
                    VortexLauncher Release
                  </TableCell>
                  <TableCell className="hidden px-4 py-3 whitespace-normal text-muted-foreground sm:table-cell">
                    Portable archives, CLI, SHA256SUMS &amp; release notes
                  </TableCell>
                  <TableCell className="hidden w-40 px-4 py-3 uppercase tabular-nums lg:table-cell">
                    {release?.version ?? "Latest"}
                  </TableCell>
                  <TableCell className="w-px px-3 py-3 text-right sm:w-32 sm:px-4">
                    <a
                      href={pageUrl}
                      {...linkProps(pageUrl)}
                      className="inline-flex items-center gap-1.5 text-primary uppercase after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      GitHub
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                  </TableCell>
                </TableRow>
                <TableRow className="relative *:border-l">
                  <TableCell className="px-3 py-3 font-medium whitespace-normal sm:px-4">
                    VortexArena Build
                  </TableCell>
                  <TableCell className="hidden px-4 py-3 whitespace-normal text-muted-foreground sm:table-cell">
                    Latest alpha game payload ({GAME_SIZE}, fetched by launcher)
                  </TableCell>
                  <TableCell className="hidden w-40 px-4 py-3 uppercase tabular-nums lg:table-cell">
                    {latestBuild?.tag ?? "Alpha"}
                  </TableCell>
                  <TableCell className="w-px px-3 py-3 text-right sm:w-32 sm:px-4">
                    <a
                      href={latestBuild?.url ?? `${ARENA_SOURCE}/releases`}
                      {...linkProps(
                        latestBuild?.url ?? `${ARENA_SOURCE}/releases`,
                      )}
                      className="inline-flex items-center gap-1.5 text-primary uppercase after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      GitHub
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </section>

        <section
          id="guide"
          aria-labelledby="guide-title"
          className="border-y border-border bg-raw-bone text-abyssal-black selection:bg-abyssal-black selection:text-raw-bone"
        >
          <div className="mx-auto grid max-w-360 items-start gap-12 px-4 py-16 md:px-12 lg:grid-cols-12 lg:gap-16">
            <div className="flex flex-col gap-6 lg:col-span-4">
              <Slashes />
              <h2
                id="guide-title"
                className="font-display text-headline font-extrabold text-balance uppercase"
              >
                How to download
              </h2>
              <p className="max-w-prose text-body-lg text-pretty">
                Vortex Arena is distributed through a lightweight launcher so
                you download one small installer, verify files automatically, and
                get future alpha updates in place.
              </p>
            </div>

            <ol className="flex flex-col lg:col-span-4">
              {howToSteps.map((step, i) => (
                <li
                  key={step.title}
                  className="border-b border-abyssal-black/15 py-5 first:pt-0 last:border-0 last:pb-0"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-label font-semibold tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-cta-lg font-extrabold uppercase">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-2 pl-8 text-sm leading-normal">{step.body}</p>
                </li>
              ))}
            </ol>

            <figure className="border border-line bg-background text-foreground lg:col-span-4">
              <figcaption className="flex items-center gap-3 border-b border-line px-5 py-4 font-display text-cta-lg font-extrabold uppercase">
                <span aria-hidden="true" className="text-primary">
                  &gt;_
                </span>
                <Separator
                  orientation="vertical"
                  className="data-vertical:h-5 data-vertical:self-center"
                />
                Verify checksum (SHA-256)
              </figcaption>
              <div className="flex flex-col gap-4 px-5 py-5 text-xs">
                {PLATFORMS.map((p) => (
                  <div key={p} className="flex flex-col gap-1">
                    <span className="text-primary uppercase">[{LABEL[p]}]</span>
                    <code className="border border-line bg-muted/40 px-2.5 py-1.5 font-mono text-foreground break-all">
                      {PLATFORM_DETAIL[p].verifyExample}
                    </code>
                  </div>
                ))}
              </div>
              <div className="px-5 pb-5">
                <div
                  aria-hidden="true"
                  className="mb-4 w-1/2 border-t border-dashed border-primary/60"
                />
                <p className="bg-primary px-3 py-2 text-sm font-bold text-primary-foreground">
                  Issues running it?{" "}
                  <a
                    href={DISCORD}
                    {...linkProps(DISCORD)}
                    className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-primary-foreground"
                  >
                    Ask in Discord.
                  </a>
                </p>
              </div>
            </figure>
          </div>
        </section>

        <section
          id="install-guide"
          aria-labelledby="install-guide-title"
          className="mx-auto max-w-360 px-4 py-16 md:px-12"
        >
          <div className="mb-8 flex flex-col gap-3">
            <h2
              id="install-guide-title"
              className="font-display text-headline font-extrabold uppercase"
            >
              <span aria-hidden="true" className="text-muted-foreground">
                //{" "}
              </span>
              Platform install steps
            </h2>
            <p className="max-w-prose text-sm text-muted-foreground">
              Once your file finishes downloading, follow the steps for your
              operating system to clear first-run warnings and launch the game.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PLATFORMS.map((p) => {
              const offer = offerByPlatform.get(p);
              const isHighlighted = activePlatform === p;
              const justStarted = startedPlatform === p;

              return (
                <section
                  key={p}
                  id={`guide-${p}`}
                  aria-labelledby={`guide-heading-${p}`}
                  className={cn(
                    "flex flex-col justify-between gap-6 border bg-background p-6",
                    isHighlighted ? "border-primary" : "border-border",
                  )}
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
                      <div className="min-w-0">
                        <h3
                          id={`guide-heading-${p}`}
                          className="font-display text-title font-extrabold uppercase"
                        >
                          {LABEL[p]}
                        </h3>
                        <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
                          {offer?.name ?? LAUNCHER_ASSET[p]}
                        </p>
                      </div>

                      {justStarted ? (
                        <span className="shrink-0 bg-primary px-2 py-1 text-telemetry font-semibold text-primary-foreground uppercase">
                          Downloading
                        </span>
                      ) : isHighlighted ? (
                        <span className="shrink-0 bg-primary px-2 py-1 text-telemetry font-semibold text-primary-foreground uppercase">
                          Your OS
                        </span>
                      ) : null}
                    </div>

                    <InstallSteps platform={p} />
                  </div>

                  {offer && (
                    <div className="border-t border-line-subtle pt-4">
                      <a
                        href={offer.url}
                        onClick={() => setStartedPlatform(p)}
                        className="inline-flex items-center gap-2 text-label font-medium text-primary uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <ArrowDownToLine className="size-3.5" />
                        Download {offer.name}
                      </a>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
