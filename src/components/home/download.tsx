import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDownToLine, ArrowRight, Copy } from "lucide-react";
import { Fragment } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  type LauncherFile,
  launcherReleaseQuery,
} from "@/lib/launcher-release";
import { LAUNCHER_DOWNLOAD, linkProps } from "@/lib/links";
import { PLATFORMS, type Platform } from "@/lib/platform";
import { cn } from "@/lib/utils";

const LABEL: Record<Platform, string> = {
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

type Offer = { platform: Platform; file: LauncherFile };

/**
 * The visitor's own build (`primary`), if this release has one, and the other
 * platforms' builds. No detected platform (a phone, say) means no primary: the
 * button goes to the release page instead. With GitHub unreachable there is no
 * release at all, and every link falls back to /releases/latest.
 */
function useLauncherDownload(platform: Platform | null) {
  // Preloaded by the route loader, so this never suspends on first render.
  const { data: release } = useSuspenseQuery(launcherReleaseQuery);
  const offers: Offer[] = PLATFORMS.flatMap((p) => {
    const file = release?.files[p];
    return file ? [{ platform: p, file }] : [];
  });
  const primary = offers.find((o) => o.platform === platform);
  return {
    release,
    primary,
    others: offers.filter((o) => o !== primary),
    pageUrl: release?.pageUrl ?? LAUNCHER_DOWNLOAD,
  };
}

// The button links straight to the file. No target="_blank": GitHub serves it
// as an attachment, so the browser downloads it and the page stays put, where a
// new tab would open blank and close again.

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
    <a href={primary.file.url} title={primary.file.name} className={className}>
      <span className="sm:hidden">Download</span>
      <span className="hidden sm:inline">
        Download for {LABEL[primary.platform]}
      </span>
      <ArrowDownToLine strokeWidth={2.4} />
    </a>
  );
}

/**
 * The hero's call to action and two lines of small print: the file's size and
 * checksum, then the other platforms and the release page. Version and date
 * are left to the release page (the build badge already shows a date).
 */
export function HeroDownload({ platform }: { platform: Platform | null }) {
  const { release, primary, others, pageUrl } = useLauncherDownload(platform);
  const button = cn(buttonVariants({ variant: "acid", size: "xl" }));

  return (
    <div className="flex flex-col items-start gap-3 pt-1">
      {primary ? (
        <a
          href={primary.file.url}
          title={fileTitle(primary)}
          className={button}
        >
          <ArrowDownToLine strokeWidth={2.4} />
          Download for {LABEL[primary.platform]}
        </a>
      ) : (
        <a href={pageUrl} {...linkProps(pageUrl)} className={button}>
          <ArrowDownToLine strokeWidth={2.4} />
          Download Vortex Launcher
        </a>
      )}

      <div className="flex flex-col gap-1 text-telemetry font-medium uppercase tabular-nums text-muted-foreground">
        {primary && <FileFacts offer={primary} />}
        <p className="flex flex-wrap items-center gap-x-2">
          {release ? (
            others.map((o) => (
              <Fragment key={o.platform}>
                <a href={o.file.url} title={fileTitle(o)} className={textLink}>
                  {LABEL[o.platform]}
                </a>
                <span aria-hidden="true">·</span>
              </Fragment>
            ))
          ) : (
            <span>Windows · Linux · macOS ·</span>
          )}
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
function fileTitle({ platform, file }: Offer) {
  return platform === "macos" ? `${file.name} (Apple Silicon)` : file.name;
}

function FileFacts({ offer: { platform, file } }: { offer: Offer }) {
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
