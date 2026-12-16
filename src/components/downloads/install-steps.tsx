import type { ReactNode } from "react";
import { LAUNCHER_ASSET } from "@/lib/launcher-release";
import type { Platform } from "@/lib/platform";
import { cn } from "@/lib/utils";

export const REQUIREMENTS: Record<Platform, string> = {
  windows: "Windows 10 / 11 · 64-bit",
  linux: "64-bit Linux (2018+)",
  // Apple Silicon Macs shipped with macOS 11; none can run 10.15.
  macos: "macOS 11+ · Apple Silicon",
};

const codeClass =
  "border bg-muted/60 px-1.5 py-0.5 font-mono text-[0.875em] break-all";
const strongClass = "font-semibold";

const STEPS: Record<Platform, ReactNode[]> = {
  windows: [
    <>
      If your browser blocks the download, keep it. In Edge, click{" "}
      <strong className={strongClass}>
        ⋯ → Keep → Show more → Keep anyway
      </strong>
      .
    </>,
    <>
      Open <code className={codeClass}>{LAUNCHER_ASSET.windows}</code>. If you
      see <strong className={strongClass}>Windows protected your PC</strong>,
      click <strong className={strongClass}>More info → Run anyway</strong>.
    </>,
    "Vortex Arena installs and opens. After that, launch it from the Start menu.",
  ],
  linux: [
    <>
      Move <code className={codeClass}>{LAUNCHER_ASSET.linux}</code> to a folder
      you won&apos;t clean out, like{" "}
      <code className={codeClass}>~/Applications</code>. Updates replace this
      file.
    </>,
    <>
      Make it executable. In its Properties, turn on{" "}
      <strong className={strongClass}>Executable as Program</strong> (or{" "}
      <strong className={strongClass}>Is executable</strong>), or run{" "}
      <code className={codeClass}>
        chmod +x ~/Applications/{LAUNCHER_ASSET.linux}
      </code>
      .
    </>,
    "Double-click it to open Vortex Arena. After that, launch it from your app menu.",
  ],
  macos: [
    <>
      Open <code className={codeClass}>{LAUNCHER_ASSET.macos}</code>. When macOS
      says it can&apos;t verify the developer, click{" "}
      <strong className={strongClass}>Done</strong>.
    </>,
    <>
      Go to{" "}
      <strong className={strongClass}>
        System Settings → Privacy &amp; Security
      </strong>
      , click <strong className={strongClass}>Open Anyway</strong> next to the
      installer, then confirm.
    </>,
    "Vortex Arena installs and opens. After that, launch it from Applications.",
  ],
};

export function InstallSteps({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <ol className="flex flex-col divide-y divide-line-subtle">
        {STEPS[platform].map((step, i) => (
          // A fixed list, never reordered: the index is a stable key.
          <li
            key={i}
            className="grid grid-cols-[2rem_1fr] gap-3 py-4 first:pt-0 last:pb-0"
          >
            <span className="font-mono text-label font-semibold text-primary tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="text-sm leading-relaxed">{step}</p>
          </li>
        ))}
      </ol>

      {platform === "macos" && (
        <p className="border-l-2 border-primary bg-muted/30 px-3 py-2 text-xs leading-relaxed">
          Requires a Mac with Apple Silicon (M1 or later). Intel Macs
          aren&apos;t supported yet.
        </p>
      )}
    </div>
  );
}
