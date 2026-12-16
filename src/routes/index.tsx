import { DiscordBanner, SourceBanner } from "@/components/home/cta";
import { FeatureTiles } from "@/components/home/feature-tiles";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { StatusStrip } from "@/components/home/status-strip";
import { RepoList } from "@/components/repo-list";
import { latestBuildQuery } from "@/lib/latest-build";
import { launcherReleaseQuery } from "@/lib/launcher-release";
import { getPlatform } from "@/lib/platform";
import { homeStructuredData } from "@/lib/structured-data";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  // Full-document SSR: the copy and meta must be in the first response for
  // crawlers and link previews, and nothing here touches browser-only APIs.
  ssr: true,
  // The download buttons differ by visitor OS, so the HTML is no longer the
  // same for everyone: only the browser may cache it, and Vary tells any
  // cache in front which request headers picked the variant.
  headers: () => ({
    "Cache-Control": "private, max-age=300",
    Vary: "User-Agent, Sec-CH-UA-Platform",
  }),
  // The hero's build badge and the launcher download (version, file, size),
  // fetched during SSR so they are in the HTML. Both server
  // functions never throw; on failure they resolve to null. The platform is
  // returned as loader data so hydration reuses the server's answer.
  loader: async ({ context }) => {
    const [latestBuild] = await Promise.all([
      context.queryClient.ensureQueryData(latestBuildQuery),
      context.queryClient.ensureQueryData(launcherReleaseQuery),
    ]);
    // Also returned for head(), which feeds it to the structured data.
    return { platform: getPlatform(), latestBuildTag: latestBuild?.tag };
  },
  // After loader: TanStack infers loaderData's type in property order.
  head: ({ loaderData }) => ({
    meta: [
      { title: "Vortex Arena — a fast arena FPS, in alpha" },
      { property: "og:url", content: "https://vortexfps.org/" },
      // Rendered as <script type="application/ld+json"> by HeadContent.
      {
        "script:ld+json": homeStructuredData(loaderData?.latestBuildTag),
      },
    ],
    links: [{ rel: "canonical", href: "https://vortexfps.org/" }],
  }),
  component: Home,
});

function Home() {
  const { platform } = Route.useLoaderData();
  return (
    <>
      <SiteHeader stickAfter="hero" />
      <main>
        <Hero platform={platform} />
        <StatusStrip />
        <Intro />
        <FeatureTiles />
        <DiscordBanner />
        <SourceBanner />
        <RepoList />
      </main>
      <SiteFooter />
    </>
  );
}
