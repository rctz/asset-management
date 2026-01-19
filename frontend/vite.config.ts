import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), TanStackRouterVite()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@components/*": path.resolve(__dirname, "./src/components/*"),
      "@features": path.resolve(__dirname, "./src/features"),
      "@features/*": path.resolve(__dirname, "./src/features/*"),
      "@lib": path.resolve(__dirname, "./src/lib"),
      "@lib/*": path.resolve(__dirname, "./src/lib/*"),
      "@routes": path.resolve(__dirname, "./src/routes"),
      "@routes/*": path.resolve(__dirname, "./src/routes/*"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          "tanstack-vendor": [
            "@tanstack/react-query",
            "@tanstack/react-router",
            "@tanstack/react-table",
          ],
        },
      },
    },
  },
});
