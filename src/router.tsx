import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  // One QueryClient per router, and Start makes one router per SSR request.
  // A module-scoped client would let one request's cache leak into another
  // request's HTML. In the browser the client lives as long as the router.
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000 } },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    // Let Query decide whether a preload needs fresh data.
    defaultPreloadStaleTime: 0,
  });

  // Supplies the QueryClientProvider and handles dehydrate/hydrate and
  // streaming of query data. Do not add a second provider.
  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
