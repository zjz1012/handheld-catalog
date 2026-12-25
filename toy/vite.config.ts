import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  root: path.resolve(__dirname),
  base: "./",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "../src"),
      "next/link": path.resolve(__dirname, "shims/link.tsx"),
      "next/navigation": path.resolve(__dirname, "shims/navigation.ts"),
    },
  },
  plugins: [
    tailwindcss(),
    {
      name: "toy-sanitized-catalog",
      enforce: "pre",
      resolveId(source, importer) {
        if (!importer || !source.includes("generated/") || !source.endsWith(".json")) return null;
        const resolved = path.resolve(path.dirname(importer), source);
        const generated = path.resolve(__dirname, "../src/data/generated");
        if (!resolved.startsWith(generated + path.sep)) return null;
        return path.join(path.resolve(__dirname, "generated"), path.basename(resolved));
      },
    },
  ],
  build: {
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
    assetsDir: "assets",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "catalog-new-1",
              test: /generated\/new-hans-1\.json$/,
            },
            {
              name: "catalog-new-2",
              test: /generated\/new-hans-2\.json$/,
            },
            {
              name: "catalog-new-3",
              test: /generated\/new-hans-3\.json$/,
            },
            {
              name: "catalog-new",
              test: /generated\/new-ports\.json$/,
            },
          ],
        },
      },
    },
  },
});
