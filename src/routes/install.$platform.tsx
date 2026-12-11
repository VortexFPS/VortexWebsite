import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  DownloadLink,
  FileFacts,
  LABEL,
  useLauncherDownload,
} from "@/components/home/download";
import { launcherReleaseQuery } from "@/lib/launcher-release";
import { DISCORD, SITE, linkProps } from "@/lib/links";
import { PLATFORMS, type Platform } from "@/lib/platform";

// What to do with the file once it has downloaded. The download buttons open
// this page as they start the download (see DownloadLink). The page itself
// never starts one: reloading it, going Back or following a pasted link must
// not produce a second copy ("VortexLauncher(1).AppImage" would break the
// Linux steps, which name the file).
//
// Deliberately bare for now: content first, styling later.

// The first install's game payload (ADR-0015). Hard-coded: it is the core zip
// plus content-addressed asset zips that can sit in different releases, not
// worth an API call to add up.
const GAME_SIZE = "about 1.5 GB";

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

function InstallPage() {
  const { platform } = Route.useLoaderData();
  const { primary, others, pageUrl } = useLauncherDownload(platform);

  return (
    <main>
      <p>
        Not on {LABEL[platform]}?{" "}
        {others.map((o, i) => (
          <span key={o.platform}>
            {i > 0 && " · "}
            <DownloadLink offer={o}>{LABEL[o.platform]}</DownloadLink>
          </span>
        ))}
      </p>

      <h1>Install Vortex Arena on {LABEL[platform]}</h1>

      {primary ? (
        <>
          <p>
            Your download has started.{" "}
            <DownloadLink offer={primary}>Download again</DownloadLink>
          </p>
          <FileFacts offer={primary} />
        </>
      ) : (
        // The latest release has no file for this platform.
        <p>
          There is no {LABEL[platform]} build in the latest release. See{" "}
          <a href={pageUrl} {...linkProps(pageUrl)}>
            all files
          </a>
          .
        </p>
      )}

      <Steps platform={platform} />

      <p>
        The first launch downloads the game ({GAME_SIZE}). Play unlocks when
        it's done; after that, the game and the launcher update themselves.
      </p>
      <p>
        Stuck?{" "}
        <a href={DISCORD} {...linkProps(DISCORD)}>
          Ask in Discord
        </a>
        .
      </p>
    </main>
  );
}

function Steps({ platform }: { platform: Platform }) {
  switch (platform) {
    case "windows":
      return (
        <ol>
          <li>
            If your browser says the file isn't commonly downloaded, keep it
            (Edge: <b>⋯ → Keep → Show more → Keep anyway</b>).
          </li>
          <li>
            Open <code>VortexLauncher-win-Setup.exe</code>. If{" "}
            <b>Windows protected your PC</b> appears, choose{" "}
            <b>More info → Run anyway</b>. The launcher isn't code-signed yet.
          </li>
          <li>
            It installs and opens itself, and is in the Start menu from then
            on.
          </li>
        </ol>
      );
    case "linux":
      return (
        <ol>
          <li>
            Move <code>VortexLauncher.AppImage</code> somewhere it can stay,
            such as <code>~/Applications</code>. Updates rewrite this file in
            place, so don't run it from a folder you clean out.
          </li>
          <li>
            Make it executable (browsers drop that): in your file manager,{" "}
            <b>Properties → Executable as Program</b> (GNOME) or{" "}
            <b>Is executable</b> (KDE). Or in a terminal:{" "}
            <code>chmod +x ~/Applications/VortexLauncher.AppImage</code>
          </li>
          <li>
            Double-click it. The first run adds <b>Vortex Arena</b> to your
            applications menu.
          </li>
        </ol>
      );
    case "macos":
      return (
        <>
          <ol>
            <li>
              Open <code>VortexLauncher-osx-Setup.pkg</code>. macOS says it
              can't verify it: choose <b>Done</b> (not Move to Trash).
            </li>
            <li>
              Open <b>System Settings → Privacy &amp; Security</b>, scroll to
              Security, choose <b>Open Anyway</b> next to the installer, and
              confirm.
            </li>
            <li>
              The installer puts <b>Vortex Arena</b> in Applications and opens
              it.
            </li>
          </ol>
          <p>
            Needs a Mac with Apple Silicon (M1 or later). Intel Macs aren't
            supported yet.
          </p>
        </>
      );
  }
}
