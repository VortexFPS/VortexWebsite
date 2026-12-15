import { LAUNCHER_ASSET } from "@/lib/launcher-release";
import type { Platform } from "@/lib/platform";
import { cn } from "@/lib/utils";

/** First-launch game payload (core zip + asset zips). */
export const GAME_SIZE = "about 1.5 GB";

export type PlatformDetail = {
  arch: string;
  format: string;
  requirements: string;
  verifyExample: string;
};

export const PLATFORM_DETAIL: Record<Platform, PlatformDetail> = {
  windows: {
    arch: "x86-64",
    format: "Velopack installer (.exe)",
    requirements: "Windows 10 / 11",
    verifyExample: `Get-FileHash .\\${LAUNCHER_ASSET.windows} -Algorithm SHA256`,
  },
  linux: {
    arch: "x86-64",
    format: "Self-updating AppImage",
    requirements: "64-bit Linux (2018+)",
    verifyExample: `sha256sum ${LAUNCHER_ASSET.linux}`,
  },
  macos: {
    arch: "Apple Silicon (M1+)",
    format: "Applications installer (.pkg)",
    requirements: "macOS 10.15+ · Apple Silicon",
    verifyExample: `shasum -a 256 ${LAUNCHER_ASSET.macos}`,
  },
};

const codeClass =
  "border border-line bg-muted/60 px-1.5 py-0.5 font-mono text-[0.875em] text-foreground break-all";
const strongClass = "font-semibold text-foreground";

type StepItem = {
  key: string;
  content: React.ReactNode;
};

function getSteps(platform: Platform): StepItem[] {
  switch (platform) {
    case "windows":
      return [
        {
          key: "keep",
          content: (
            <>
              If your browser warns that the file isn&apos;t commonly
              downloaded, choose to keep it (Edge:{" "}
              <strong className={strongClass}>
                ⋯ → Keep → Show more → Keep anyway
              </strong>
              ).
            </>
          ),
        },
        {
          key: "run",
          content: (
            <>
              Open <code className={codeClass}>{LAUNCHER_ASSET.windows}</code>.
              If{" "}
              <strong className={strongClass}>
                Windows protected your PC
              </strong>{" "}
              appears, choose{" "}
              <strong className={strongClass}>More info → Run anyway</strong>.
              The launcher isn&apos;t code-signed yet.
            </>
          ),
        },
        {
          key: "done",
          content:
            "It installs and opens itself, and stays in your Start menu from then on.",
        },
      ];
    case "linux":
      return [
        {
          key: "move",
          content: (
            <>
              Move <code className={codeClass}>{LAUNCHER_ASSET.linux}</code>{" "}
              somewhere permanent, such as{" "}
              <code className={codeClass}>~/Applications</code>. Updates rewrite
              this file in place, so avoid running it from a folder you clean
              out.
            </>
          ),
        },
        {
          key: "chmod",
          content: (
            <>
              Make it executable (browsers strip permissions): in your file
              manager enable{" "}
              <strong className={strongClass}>
                Properties → Executable as Program
              </strong>{" "}
              (GNOME) or <strong className={strongClass}>Is executable</strong>{" "}
              (KDE), or run{" "}
              <code className={codeClass}>
                chmod +x ~/Applications/{LAUNCHER_ASSET.linux}
              </code>
              .
            </>
          ),
        },
        {
          key: "launch",
          content: (
            <>
              Double-click it (or launch from terminal). The first run adds{" "}
              <strong className={strongClass}>Vortex Arena</strong> to your
              applications menu.
            </>
          ),
        },
      ];
    case "macos":
      return [
        {
          key: "open",
          content: (
            <>
              Open <code className={codeClass}>{LAUNCHER_ASSET.macos}</code>.
              When macOS says it can&apos;t verify the developer, choose{" "}
              <strong className={strongClass}>Done</strong> (not Move to Trash).
            </>
          ),
        },
        {
          key: "allow",
          content: (
            <>
              Open{" "}
              <strong className={strongClass}>
                System Settings → Privacy &amp; Security
              </strong>
              , scroll to Security, choose{" "}
              <strong className={strongClass}>Open Anyway</strong> next to the
              installer, and confirm.
            </>
          ),
        },
        {
          key: "install",
          content: (
            <>
              The installer puts{" "}
              <strong className={strongClass}>Vortex Arena</strong> in{" "}
              <strong className={strongClass}>Applications</strong> and opens
              it.
            </>
          ),
        },
      ];
  }
}

export function InstallSteps({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}) {
  const steps = getSteps(platform);

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <ol className="flex flex-col divide-y divide-line-subtle">
        {steps.map((step, i) => (
          <li
            key={step.key}
            className="grid grid-cols-[2rem_1fr] gap-3 py-4 first:pt-0 last:pb-0"
          >
            <span className="font-mono text-label font-semibold text-primary tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {step.content}
            </p>
          </li>
        ))}
      </ol>

      {platform === "macos" && (
        <p className="border-l-2 border-primary bg-muted/30 px-3 py-2 text-xs leading-relaxed text-foreground">
          Requires a Mac with Apple Silicon (M1 or later). Intel Macs aren&apos;t
          supported yet.
        </p>
      )}
    </div>
  );
}
