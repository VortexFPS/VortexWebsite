import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  GITHUB_API_HEADERS,
  GITHUB_API_TIMEOUT,
  cachedOnServer,
  isGitHubUrl,
} from "./github";
import { GITHUB } from "./links";
import { PLATFORMS, type Platform } from "./platform";

export type LauncherFile = {
  name: string;
  url: string;
  /** Bytes. */
  size: number;
  /** Lowercase hex, or null if GitHub gave no digest for the asset. */
  sha256: string | null;
};

export type LauncherRelease = {
  version: string;
  /** UTC calendar date, YYYY-MM-DD. */
  date: string;
  /** The release page: every file, SHA256SUMS and the notes. */
  pageUrl: string;
  /** Missing entries mean this release has no build for that platform. */
  files: Partial<Record<Platform, LauncherFile>>;
};

const release = z.object({
  tag_name: z.string(),
  html_url: z.string(),
  published_at: z.string().nullable(),
  assets: z.array(
    z.object({
      name: z.string(),
      size: z.number(),
      state: z.string(),
      // Added by GitHub in 2025; older assets may not have it.
      digest: z.string().nullable().optional(),
      browser_download_url: z.string(),
    }),
  ),
});

// Launcher releases are not prereleases, so /latest works here (unlike the
// Arena builds in latest-build.ts).
const RELEASE_URL =
  "https://api.github.com/repos/VortexFPS/VortexLauncher/releases/latest";
const REPO_PATH = "/VortexFPS/VortexLauncher/releases/";

// The release also carries the vortex CLI, portable zips, Velopack .nupkgs and
// update feeds. These three are what a new player wants: Velopack's installer
// on Windows, the self-updating AppImage on Linux, and on macOS the .pkg, which
// installs into Applications (so the app is never translocated). macOS builds
// are Apple Silicon only. vpk names them without a version, and release.yml
// must not rename them, so the same names work on every release.
export const LAUNCHER_ASSET: Record<Platform, string> = {
  windows: "VortexLauncher-win-Setup.exe",
  linux: "VortexLauncher.AppImage",
  macos: "VortexLauncher-osx-Setup.pkg",
};

/**
 * The newest release's file for `platform`, without asking the API: GitHub
 * redirects /releases/latest/download/<name> to the asset of the newest full
 * release. Used when the API call has failed.
 */
export function latestDownloadUrl(platform: Platform) {
  return `${GITHUB}/VortexLauncher/releases/latest/download/${LAUNCHER_ASSET[platform]}`;
}

// Held for 10 minutes: ~6 calls an hour, which with latest-build.ts's ~4 stays
// far under GitHub's unauthenticated 60.
const TTL = 10 * 60_000;

async function fetchLauncherRelease(): Promise<LauncherRelease | null> {
  const res = await fetch(RELEASE_URL, {
    headers: GITHUB_API_HEADERS,
    signal: AbortSignal.timeout(GITHUB_API_TIMEOUT),
  });
  if (!res.ok) throw new Error(`GitHub launcher release: HTTP ${res.status}`);

  const r = release.parse(await res.json());
  if (!r.published_at || !isGitHubUrl(r.html_url, `${REPO_PATH}tag/`))
    return null;

  const files: LauncherRelease["files"] = {};
  for (const platform of PLATFORMS) {
    const asset = r.assets.find(
      (a) =>
        a.state === "uploaded" &&
        a.name === LAUNCHER_ASSET[platform] &&
        isGitHubUrl(a.browser_download_url, `${REPO_PATH}download/`),
    );
    if (!asset) continue;
    const sha256 = /^sha256:([0-9a-f]{64})$/.exec(asset.digest ?? "")?.[1];
    files[platform] = {
      name: asset.name,
      url: asset.browser_download_url,
      size: asset.size,
      sha256: sha256 ?? null,
    };
  }

  return {
    version: r.tag_name,
    date: r.published_at.slice(0, 10),
    pageUrl: r.html_url,
    files,
  };
}

const launcherRelease = cachedOnServer(fetchLauncherRelease, TTL);

// Never throws: on failure it resolves to the last good answer or null.
export const getLauncherRelease = createServerFn({ method: "GET" }).handler(
  () => launcherRelease(),
);

export const launcherReleaseQuery = queryOptions({
  queryKey: ["launcher-release"],
  queryFn: () => getLauncherRelease(),
  staleTime: TTL,
});
