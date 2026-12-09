import { createStart } from "@tanstack/react-start";

export const startInstance = createStart(() => ({
  // Full-document SSR is the default for every route. It is stated here so a
  // route that opts out (ssr: false or 'data-only') reads as a deliberate
  // exception. The landing page needs its copy and meta in the first byte for
  // crawlers and link previews, so it stays on the default.
  defaultSsr: true,
}));
