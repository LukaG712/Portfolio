import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(root, "src")
    }
  },
  build: {
    outDir: resolve(root, "../.orthese-build"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        "link-preview-demo": resolve(root, "link-preview-demo/index.html"),
        "homepage-link-previews": resolve(root, "src/homepage-link-previews.tsx")
      },
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name][extname]"
      }
    }
  }
});