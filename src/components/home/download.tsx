import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowRight, Copy } from "lucide-react";
import { type ComponentProps, Fragment } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  LAUNCHER_ASSET,
  type LauncherFile,
  latestDownloadUrl,
  launcherReleaseQuery,
} from "@/lib/launcher-release";
import { LAUNCHER_DOWNLOAD, linkProps } from "@/lib/links";
import { PLATFORMS, type Platform } from "@/lib/platform";
import { cn } from "@/lib/utils";

export const LABEL: Record<Platform, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
};

// How to check the SHA-256 with what each OS already has.
const HASH_COMMAND: Record<Platform, string> = {
  windows: "Get-FileHash",
  linux: "sha256sum",
  macos: "shasum -a 256",
};

export type Offer = {
  platform: Platform;
  url: string;
  name: string;
  /** Size and checksum, known only when the GitHub API answered. */
  file?: LauncherFile;
};

/**
 * The visitor's own build (`primary`) and the other platforms' builds.
 *
 * The buttons do not depend on the API. When it answered, each link is that
 * release's own (versioned) asset, so the checksum shown matches the file even
 * in the minutes after a new release, and a platform the release has no file
 * for gets no link. When it failed (null), every platform links
 * /releases/latest/download/<name>, which GitHub resolves itself, without size
 * or checksum. No detected platform (a phone, say) means no primary: the button
 * goes to the release page instead.
 */
export function useLauncherDownload(platform: Platform | null) {
  // Preloaded by the route loader, so this never suspends on first render.
  const { data: release } = useSuspenseQuery(launcherReleaseQuery);
  const offers: Offer[] = PLATFORMS.flatMap((p) => {
    if (!release)
      return [{ platform: p, url: latestDownloadUrl(p), name: LAUNCHER_ASSET[p] }];
    const file = release.files[p];
    return file ? [{ platform: p, url: file.url, name: file.name, file }] : [];
  });
  const primary = offers.find((o) => o.platform === platform);
  return {
    primary,
    others: offers.filter((o) => o !== primary),
    pageUrl: release?.pageUrl ?? LAUNCHER_DOWNLOAD,
  };
}

/**
 * A link straight to the file that also opens /install/<platform>, the next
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
}: { offer: Offer } & Omit<ComponentProps<"a">, "href">) {
  const navigate = useNavigate();
  return (
    <a
      href={offer.url}
      title={fileTitle(offer)}
      {...props}
      onClick={(e) => {
        props.onClick?.(e);
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
          return;
        void navigate({
          to: "/install/$platform",
          params: { platform: offer.platform },
        });
      }}
    />
  );
}

/** The header's compact call to action. */
export function HeaderDownload({ platform }: { platform: Platform | null }) {
  const { primary, pageUrl } = useLauncherDownload(platform);
  const className = cn(
    buttonVariants({ variant: "acid", size: "cta" }),
    "px-4 sm:px-6",
  );

  if (!primary)
    return (
      <a href={pageUrl} {...linkProps(pageUrl)} className={className}>
        <span className="sm:hidden">Launcher</span>
        <span className="hidden sm:inline">Get the launcher</span>
        <ArrowRight strokeWidth={2.4} />
      </a>
    );

  return (
    <DownloadLink offer={primary} className={className}>
      <span className="sm:hidden">Download</span>
      <span className="hidden sm:inline">
        Download for {LABEL[primary.platform]}
      </span>
      <ArrowDownToLine strokeWidth={2.4} />
    </DownloadLink>
  );
}

/**
 * The hero's call to action and two lines of small print: the file's size and
 * checksum, then the other platforms and the release page. Version and date
 * are left to the release page (the build badge already shows a date).
 */
export function HeroDownload({ platform }: { platform: Platform | null }) {
  const { primary, others, pageUrl } = useLauncherDownload(platform);
  const button = cn(buttonVariants({ variant: "acid", size: "xl" }));

  return (
    <div className="flex flex-col items-start gap-3 pt-1">
      {primary ? (
        <DownloadLink offer={primary} className={button}>
          <ArrowDownToLine strokeWidth={2.4} />
          Download for {LABEL[primary.platform]}
        </DownloadLink>
      ) : (
        <a href={pageUrl} {...linkProps(pageUrl)} className={button}>
          <ArrowDownToLine strokeWidth={2.4} />
          Download Vortex Launcher
        </a>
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
          <a href={pageUrl} {...linkProps(pageUrl)} className={textLink}>
            All files
          </a>
        </p>
      </div>
    </div>
  );
}

const textLink =
  "underline-offset-4 transition-colors duration-80 ease-linear hover:text-primary hover:underline focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-primary";

// macOS builds are arm64 only, and the User-Agent cannot tell an Intel Mac
// from an Apple Silicon one. The label stays short; the tooltip says so.
function fileTitle({ platform, name }: Offer) {
  return platform === "macos" ? `${name} (Apple Silicon)` : name;
}

/** Size and checksum; nothing when the API gave no details for the file. */
export function FileFacts({ offer: { platform, file } }: { offer: Offer }) {
  if (!file) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2">
      <span>{formatSize(file.size)}</span>
      {file.sha256 && (
        <>
          <span aria-hidden="true">·</span>
          <span>SHA-256</span>
          <code
            title={file.sha256}
            aria-label={`SHA-256 ${file.sha256}`}
            className="font-mono normal-case text-foreground"
          >
            {file.sha256.slice(0, 8)}…{file.sha256.slice(-8)}
          </code>
          <CopyButton
            value={file.sha256}
            verify={`${HASH_COMMAND[platform]} ${file.name}`}
          />
        </>
      )}
    </p>
  );
}

// How to check it downloaded intact lives in the toast, so it only shows to
// people who are actually verifying.
function CopyButton({ value, verify }: { value: string; verify: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("SHA-256 copied", {
        description: `Verify with: ${verify}`,
      });
    } catch {
      toast.error("Couldn't copy. The checksums are on the release page.");
    }
  }
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      onClick={copy}
      aria-label="Copy SHA-256 checksum"
      title="Copy full SHA-256"
      className="-my-1 rounded-none text-muted-foreground hover:text-primary"
    >
      <Copy />
    </Button>
  );
}

// Decimal megabytes, fixed: the server and the browser must print the same
// string or hydration mismatches, so no locale-dependent formatting.
function formatSize(bytes: number) {
  return `${(bytes / 1e6).toFixed(1)} MB`;
}
