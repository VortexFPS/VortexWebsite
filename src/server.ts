import handler, { createServerEntry } from "@tanstack/react-start/server-entry";

/**
 * Start picks this file up as its server entry in place of its default one,
 * which is `handler`. It adds one thing first: a permanent redirect for a
 * trailing slash (/downloads/ → /downloads).
 *
 * The router already redirects those, but always with a 307 (temporary), so
 * search engines keep the slashed URL on file instead of folding it into the
 * real one. A 308 is permanent and, unlike a 301, keeps the method.
 */
export default createServerEntry({
  fetch(request, opts) {
    const url = new URL(request.url);
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      // Collapse the leading slashes too: "//evil.example/" must become
      // "/evil.example", not the protocol-relative "//evil.example", which
      // browsers would follow off-site. The Location is relative, so a proxy
      // in front never makes it point at an internal host.
      const path = `/${url.pathname.replace(/^\/+|\/+$/g, "")}`;
      return new Response(null, {
        status: 308,
        headers: { Location: path + url.search },
      });
    }
    return handler.fetch(request, opts);
  },
});
