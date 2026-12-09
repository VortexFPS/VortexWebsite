/// <reference types="vite/client" />
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import appCss from "@/styles/app.css?url";

const SITE = "https://vortexfps.org";
const DESCRIPTION =
  "Vortex Arena is a fast arena shooter forked from Xonotic and rewritten from Darkplaces/QuakeC to Godot and C#. Alpha builds for Windows, Linux and macOS are on GitHub.";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    // Site-wide head. Routes add or override entries (title, canonical, og:url)
    // through their own head().
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width,initial-scale=1" },
        { title: "Vortex Arena" },
        { name: "description", content: DESCRIPTION },
        { name: "theme-color", content: "#0B0E13" },
        // The page is already dark by design. Dark Reader re-tints it and
        // flattens the emblem's gradient and sheen, so tell it to leave the site
        // alone.
        { name: "darkreader-lock" },
        { name: "color-scheme", content: "dark" },
        { property: "og:title", content: "Vortex Arena" },
        {
          property: "og:description",
          content:
            "A fast arena shooter forked from Xonotic, rebuilt on Godot and C#. Alpha builds are on GitHub; development is in the open.",
        },
        { property: "og:type", content: "website" },
        { property: "og:image", content: `${SITE}/assets/social-card.png` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      ],
    }),
    // The document shell is always server-rendered, whatever a route's ssr mode.
    shellComponent: RootDocument,
    component: RootComponent,
  },
);

function RootDocument({ children }: { children: ReactNode }) {
  return (
    // `dark` switches shadcn components to their dark styles; the site has no
    // light theme.
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster />
    </>
  );
}
