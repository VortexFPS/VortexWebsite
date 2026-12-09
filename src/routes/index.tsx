import { createFileRoute } from "@tanstack/react-router";
import { Emblem } from "@/components/brand/emblem";
import { Wordmark } from "@/components/brand/wordmark";
import { DiscordIcon, GitHubIcon } from "@/components/icons";
import { RepoList } from "@/components/repo-list";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  // Full-document SSR: the copy and meta must be in the first response for
  // crawlers and link previews, and nothing here touches browser-only APIs.
  ssr: true,
  head: () => ({
    meta: [
      { title: "Vortex Arena — a fast arena FPS, in alpha" },
      { property: "og:url", content: "https://vortexfps.org/" },
    ],
    links: [{ rel: "canonical", href: "https://vortexfps.org/" }],
  }),
  // Identical HTML for every visitor, so shared caches may hold it briefly.
  headers: () => ({ "Cache-Control": "public, max-age=300" }),
  component: Home,
});

// Prose paragraphs share one 33rem measure, centred. Spacing is in the brand's
// own rem steps rather than Tailwind's scale, to match the static page exactly.
const prose = "mx-auto mb-4 max-w-[33rem] text-steel";
const strong = "font-semibold text-frost";

function Home() {
  return (
    <div className="grid min-h-screen place-items-center px-6 py-12">
      <main className="w-full max-w-[40rem] text-center">
        <Emblem />

        <h1>
          <Wordmark />
        </h1>

        {/* Explicit auto side-margins: without them the tag sits off-centre
            from everything else while its text still looks centred. */}
        <p className="mx-auto mt-[0.9rem] mb-[2.1rem] max-w-[33rem] text-[0.72rem] tracking-[0.32em] text-ion-cyan uppercase">
          <b className={strong}>Alpha</b> &nbsp;·&nbsp; early development
        </p>

        <p className={prose}>
          A fast arena shooter forked from{" "}
          <strong className={strong}>Xonotic</strong> and rewritten from its
          Darkplaces/QuakeC stack onto{" "}
          <strong className={strong}>Godot and C#</strong>.
        </p>

        <p className={prose}>
          Alpha builds run on Windows, Linux and macOS, and there is a launcher
          that installs and updates them. It is early: expect missing features,
          rough edges, and changes that break between versions.
        </p>

        {/* Links styled as buttons, not Base UI Buttons: Button forces
            role="button" semantics, and these navigate. */}
        <div className="mt-8 mb-[0.4rem] flex flex-wrap justify-center gap-[0.7rem]">
          <a
            className={cn(buttonVariants({ variant: "brand", size: "cta" }))}
            href="https://github.com/VortexFPS"
            rel="noopener"
          >
            <GitHubIcon />
            Get it on GitHub
          </a>
          <a
            className={cn(
              buttonVariants({ variant: "brand-ghost", size: "cta" }),
            )}
            href="https://discord.gg/BVHvsefBqp"
            rel="noopener"
          >
            <DiscordIcon />
            Join the Discord
          </a>
        </div>
        <p className="mx-auto max-w-[33rem] text-[0.8rem] text-dim">
          Builds, source and issue tracker are all on GitHub. The Discord is
          where playtests get organised.
        </p>

        <RepoList />

        <footer className="mt-[2.6rem] text-[0.8rem] text-dim">
          <a
            className="border-b border-graphite text-steel hover:text-frost"
            href="https://github.com/VortexFPS"
            rel="noopener"
          >
            github.com/VortexFPS
          </a>
        </footer>
      </main>
    </div>
  );
}
