import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowRight } from "lucide-react";
import { type ComponentProps, Fragment } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  LAUNCHER_ASSET,
  type LauncherFile,
  latestDownloadUrl,
  launcherReleaseQuery,
} from "@/lib/launcher-release";
import { LAUNCHER_DOWNLOAD } from "@/lib/links";
import { PLATFORMS, type Platform } from "@/lib/platform";
import { cn, textLink } from "@/lib/utils";

export const LABEL: Record<Platform, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
};

export type Offer = {
  platform: Platform;
  url: string;
  name: string;
  /** Size, known only when the GitHub API answered. */
  file?: LauncherFile;
};

/**
 * The visitor's own build (`primary`) and the other platforms' builds.
 *
 * The buttons do not depend on the API. When it answered, each link is that
 * release's own (versioned) asset, so the size shown matches the file even in
 * the minutes after a new release, and a platform the release has no file for
 * gets no link. When it failed (null), every platform links
 * /releases/latest/download/<name>, which GitHub resolves itself, without a
 * size. No detected platform (a phone, say) means no primary: the button
 * goes to the release page instead.
 */
export function useLauncherDownload(platform: Platform | null) {
  // Preloaded by the route loader, so this never suspends on first render.
  const { data: release } = useSuspenseQuery(launcherReleaseQuery);
  const offers: Offer[] = PLATFORMS.flatMap((p) => {
    if (!release)
      return [
        { platform: p, url: latestDownloadUrl(p), name: LAUNCHER_ASSET[p] },
      ];
    const file = release.files[p];
    return file ? [{ platform: p, url: file.url, name: file.name, file }] : [];
  });
  const primary = offers.find((o) => o.platform === platform);
  return {
    primary,
    others: offers.filter((o) => o !== primary),
    offers,
    pageUrl: release?.pageUrl ?? LAUNCHER_DOWNLOAD,
  };
}

/**
 * A link straight to the file that also opens /download-started, the next
 * steps for that OS.
 *
 * No target="_blank": GitHub serves the file as an attachment, so the browser
 * downloads it and the page stays put, where a new tab would open blank and
 * close again. The click does not preventDefault: the download is started by
 * the visitor's own click (no "allow downloads?" prompts), and the router only
 * swaps the page underneath. Modified and middle clicks are left alone. Without
 * JavaScript it is a plain download link.
 */
export function DownloadLink({
  offer,
  ...props
}: { offer: Offer } & Omit<ComponentProps<"a">, "href" | "onClick">) {
  const navigate = useNavigate();
  return (
    <a
      href={offer.url}
      title={fileTitle(offer)}
      {...props}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
          return;
        void navigate({
          to: "/download-started",
          search: { os: offer.platform },
        });
      }}
    />
  );
}

/** The header's compact call to action: the downloads page. */
export function HeaderDownload() {
  return (
    <Link
      to="/downloads"
      className={cn(
        buttonVariants({ variant: "acid", size: "cta" }),
        "px-4 sm:px-6",
      )}
    >
      <span className="sm:hidden">Launcher</span>
      <span className="hidden sm:inline">Get the launcher</span>
      <ArrowRight strokeWidth={2.4} />
    </Link>
  );
}

/**
 * The hero's call to action and two lines of small print: the file's size,
 * then the other platforms and the release page. Version and date
 * are left to the release page (the build badge already shows a date).
 */
export function HeroDownload({ platform }: { platform: Platform | null }) {
  const { primary, others } = useLauncherDownload(platform);
  const button = buttonVariants({ variant: "acid", size: "xl" });

  return (
    <div className="flex flex-col items-start gap-3 pt-1">
      {primary ? (
        <DownloadLink offer={primary} className={button}>
          <ArrowDownToLine strokeWidth={2.4} />
          Download for {LABEL[primary.platform]}
        </DownloadLink>
      ) : (
        <Link to="/downloads" className={button}>
          <ArrowDownToLine strokeWidth={2.4} />
          Download Vortex Launcher
        </Link>
      )}

      <div className="flex flex-col gap-1 text-telemetry font-medium uppercase tabular-nums text-muted-foreground">
        {primary && <FileFacts offer={primary} />}
        <p className="flex flex-wrap items-center gap-x-2">
          {others.map((o) => (
            <Fragment key={o.platform}>
              <DownloadLink offer={o} className={textLink}>
                {LABEL[o.platform]}
              </DownloadLink>
              <span aria-hidden="true">·</span>
            </Fragment>
          ))}
          <Link to="/downloads" className={textLink}>
            All files
          </Link>
        </p>
      </div>
    </div>
  );
}

// macOS builds are arm64 only, and the User-Agent cannot tell an Intel Mac
// from an Apple Silicon one. The label stays short; the tooltip says so.
function fileTitle({ platform, name }: Offer) {
  return platform === "macos" ? `${name} (Apple Silicon)` : name;
}

/** The file's size; nothing when the API gave no details for the file. */
export function FileFacts({ offer: { file } }: { offer: Offer }) {
  if (!file) return null;
  return <p>{formatSize(file.size)}</p>;
}

// Decimal megabytes, fixed: the server and the browser must print the same
// string or hydration mismatches, so no locale-dependent formatting.
export function formatSize(bytes: number) {
  return `${(bytes / 1e6).toFixed(1)} MB`;
}
