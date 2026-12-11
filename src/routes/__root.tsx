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
import { SITE } from "@/lib/links";
import appCss from "@/styles/app.css?url";
// The fonts the first screen paints with (Latin subset only). The browser only
// finds the stylesheet's font files after downloading and parsing it, so
// without a preload the text paints in a fallback font first and reflows when
// the real one arrives. Vite resolves these to the same hashed files the CSS
// uses, so nothing downloads twice.
import barlow800 from "@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2?url";
import plexMono400 from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2?url";
import plexMono500 from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2?url";

// crossOrigin is required on font preloads, even same-origin: fonts are always
// fetched in CORS mode, and a preload without it is not reused.
const fontPreloads = [barlow800, plexMono400, plexMono500].map((href) => ({
  rel: "preload",
  as: "font",
  type: "font/woff2",
  crossOrigin: "anonymous" as const,
  href,
}));

// Kept under ~155 characters, where Google truncates snippets.
const DESCRIPTION =
  "Vortex Arena is a fast, open-source arena shooter forked from Xonotic and rebuilt on Godot and C#. Free alpha builds for Windows, Linux and macOS.";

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
        { name: "theme-color", content: "#050505" },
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
        { property: "og:site_name", content: "Vortex Arena" },
        { property: "og:image", content: `${SITE}/assets/social-card.png` },
        // Dimensions let scrapers lay out the preview before fetching the image.
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        {
          property: "og:image:alt",
          content: "Vortex Arena logo: alpha, early development",
        },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        ...fontPreloads,
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        // PNG fallback for browsers without SVG favicons; a multiple of 48px,
        // as Google Search asks.
        {
          rel: "icon",
          href: "/favicon-96.png",
          type: "image/png",
          sizes: "96x96",
        },
        // Opaque (iOS fills transparency with black and rounds the corners itself).
        {
          rel: "apple-touch-icon",
          href: "/apple-touch-icon.png",
          sizes: "180x180",
        },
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
    // scroll-pt-18: in-page links (#source) land below the pinned 72px header
    // instead of under it.
    <html lang="en" className="dark scroll-pt-18">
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
