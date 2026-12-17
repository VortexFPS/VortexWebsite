import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// The CSP leaves script-src and style-src alone on purpose: Start inlines
// hydration <script>s, so locking scripts down needs per-request nonces. What
// it does set cannot break the page: no framing (clickjacking), no plugins, no
// <base> hijacking of relative URLs, forms only post back here.
// HSTS omits includeSubDomains: other services (game servers) may live under
// vortexfps.org, and this app has no say over whether they speak HTTPS.
const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000",
};

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tanstackStart(),
    // Nitro turns the Start server into a self-contained Node server in
    // .output/, which is all the Docker image ships. Its default preset is
    // node-server, which listens on HOST/PORT from the environment.
    nitro({
      // Security headers on every response: pages, assets and /api alike.
      routeRules: { "/**": { headers: SECURITY_HEADERS } },
    }),
    // React's plugin must come after Start's.
    viteReact(),
    tailwindcss(),
  ],
});
