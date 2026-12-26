import path from "path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/ui/",
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        ui: path.resolve(__dirname, "index.html"),
        runway: path.resolve(__dirname, "runway/index.html"),
        trace: path.resolve(__dirname, "trace/index.html")
      }
    }
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test-setup.ts",
    css: true
  }
});
