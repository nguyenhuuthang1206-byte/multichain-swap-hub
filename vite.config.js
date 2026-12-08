import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the site from /multichain-swap-hub/
export default defineConfig({
  base: "/multichain-swap-hub/",
  plugins: [react()],
  // built into docs/ so GitHub Pages can serve main /docs without a build server
  build: { outDir: "docs", emptyOutDir: true, chunkSizeWarningLimit: 4000 },
});
