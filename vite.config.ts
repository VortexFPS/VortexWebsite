import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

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
    nitro(),
    // React's plugin must come after Start's.
    viteReact(),
    tailwindcss(),
  ],
});
