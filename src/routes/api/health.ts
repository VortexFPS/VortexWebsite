import { createFileRoute } from "@tanstack/react-router";

// Liveness probe for the container (Docker HEALTHCHECK) and the preview host.
// A server route only: there is no component, so nothing here reaches the
// client bundle and the prerenderer skips it.
export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: () =>
        Response.json(
          { status: "ok" },
          { headers: { "Cache-Control": "no-store" } },
        ),
    },
  },
});
