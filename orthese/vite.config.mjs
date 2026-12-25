import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "");

  return {
    root,
    base: "./",
    define: {
      "import.meta.env.NEXT_PUBLIC_STORAGE_SUPABASE_URL": JSON.stringify(
        env.NEXT_PUBLIC_STORAGE_SUPABASE_URL ?? ""
      ),
      "import.meta.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify(env.NEXT_PUBLIC_SUPABASE_URL ?? ""),
      "import.meta.env.SUPABASE_URL": JSON.stringify(env.SUPABASE_URL ?? ""),
      "import.meta.env.NEXT_PUBLIC_STORAGE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
        env.NEXT_PUBLIC_STORAGE_SUPABASE_PUBLISHABLE_KEY ?? ""
      ),
      "import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
        env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""
      )
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": resolve(root, "src")
      }
    },
    build: {
      outDir: process.env.GOSSEYE_STANDALONE === "1"
        ? resolve(root, ".standalone-build")
        : resolve(root, "../.orthese-build"),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          "link-preview-demo": resolve(root, "link-preview-demo/index.html"),
          "homepage-link-previews": resolve(root, "src/homepage-link-previews.tsx"),
          "homepage-hero": resolve(root, "src/homepage-hero.tsx"),
          "site-footer": resolve(root, "src/site-footer.tsx"),
          "orthese-auth": resolve(root, "assets/orthese-auth.js")
        },
        output: {
          entryFileNames: "assets/[name].js",
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: "assets/[name][extname]"
        }
      }
    }
  };
});