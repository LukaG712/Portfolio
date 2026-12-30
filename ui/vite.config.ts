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
      },
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("react-dom") || id.includes(`${path.sep}react${path.sep}`) || id.includes("/react/")) {
            return "vendor-react";
          }
          if (id.includes("@base-ui/react")) {
            return "vendor-base-ui";
          }
          if (id.includes("@tanstack/react-table")) {
            return "vendor-table";
          }
          if (
            id.includes("lucide-react") ||
            id.includes("cmdk") ||
            id.includes("react-day-picker") ||
            id.includes("class-variance-authority") ||
            id.includes("clsx") ||
            id.includes("tailwind-merge")
          ) {
            return "vendor-utils";
          }
        }
      }
    }
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test-setup.ts",
    css: true
  }
});
