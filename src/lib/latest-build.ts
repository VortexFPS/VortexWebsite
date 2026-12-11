import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  GITHUB_API_HEADERS,
  GITHUB_API_TIMEOUT,
  cachedOnServer,
  isGitHubUrl,
} from "./github";

export type LatestBuild = {
  tag: string;
  /** UTC calendar date, YYYY-MM-DD. */
  date: string;
  url: string;
};

const releases = z.array(
  z.object({
    tag_name: z.string(),
    html_url: z.string(),
    draft: z.boolean(),
    published_at: z.string().nullable(),
  }),
);

// Game builds are tagged v* (v0.1.1-alpha). The same repo also publishes
// engine-* releases for Godot export templates, which are not game updates.
// Every build so far is a prerelease, so /releases/latest (which skips
// prereleases) returns 404: list the releases and filter instead.
const RELEASES_URL =
  "https://api.github.com/repos/VortexFPS/VortexArena/releases?per_page=20";

// Every SSR render asks for this. Holding the answer for 15 minutes keeps the
// server to ~4 calls an hour.
const TTL = 15 * 60_000;

async function fetchLatestBuild(): Promise<LatestBuild | null> {
  const res = await fetch(RELEASES_URL, {
    headers: GITHUB_API_HEADERS,
    signal: AbortSignal.timeout(GITHUB_API_TIMEOUT),
  });
  if (!res.ok) throw new Error(`GitHub Arena releases: HTTP ${res.status}`);

  // Newest first, as GitHub returns them.
  const build = releases
    .parse(await res.json())
    .find(
      (r) =>
        !r.draft &&
        r.published_at &&
        /^v\d/.test(r.tag_name) &&
        isGitHubUrl(r.html_url, "/VortexFPS/VortexArena/releases/"),
    );
  return build
    ? {
        tag: build.tag_name,
        date: build.published_at!.slice(0, 10),
        url: build.html_url,
      }
    : null;
}

const latestBuild = cachedOnServer(fetchLatestBuild, TTL);

// Never throws: on failure it resolves to the last good answer or null.
export const getLatestBuild = createServerFn({ method: "GET" }).handler(() =>
  latestBuild(),
);

export const latestBuildQuery = queryOptions({
  queryKey: ["latest-build"],
  queryFn: () => getLatestBuild(),
  staleTime: TTL,
});
