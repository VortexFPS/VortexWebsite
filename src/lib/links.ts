// The production origin, for absolute URLs in meta tags and structured data.
export const SITE = "https://vortexfps.org";

// Outbound links used in more than one place on the page.
export const GITHUB = "https://github.com/VortexFPS";
export const DISCORD = "https://discord.gg/BVHvsefBqp";
// The launcher's release page: every file, SHA256SUMS and the notes. The
// download buttons link the files themselves (see launcher-release.ts); this is
// the "All files" link, and the button for a visitor whose OS we can't serve.
export const LAUNCHER_DOWNLOAD = `${GITHUB}/VortexLauncher/releases/latest`;

export const ARENA_SOURCE = `${GITHUB}/VortexArena`;
export const ARENA_LICENCE = `${ARENA_SOURCE}/blob/main/COPYING`;

// This site and its subdomains (preview.vortexfps.org). Links to these stay in
// the same tab; anything else opens a new one.
const SITE_HOST = "vortexfps.org";

/**
 * Anchor props for `href`: off-site links open in a new tab, with
 * rel="noopener noreferrer" so the opened page gets no `window.opener` handle
 * back to this tab (reverse tabnabbing) and no Referer. Relative URLs, #hash
 * links and our own hosts get nothing extra and open in place.
 */
export function linkProps(href: string) {
  const url = new URL(href, `https://${SITE_HOST}`);
  const sameSite =
    url.hostname === SITE_HOST || url.hostname.endsWith(`.${SITE_HOST}`);
  return sameSite
    ? {}
    : ({ target: "_blank", rel: "noopener noreferrer" } as const);
}

export type NavItem =
  | { readonly label: string; readonly to: "/downloads" }
  | { readonly label: string; readonly href: string };

// Header and footer navigation.
export const NAV: readonly NavItem[] = [
  { label: "Downloads", to: "/downloads" },
  { label: "Game Source", href: ARENA_SOURCE },
  { label: "Launcher Source", href: `${GITHUB}/VortexLauncher` },
  { label: "Github Discussions", href: `${ARENA_SOURCE}/discussions` },
  { label: "Discord", href: DISCORD },
];
