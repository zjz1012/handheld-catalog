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
            { name: "catalog-new-p1", test: /generated\/new-ports-1\.json$/ },
            { name: "catalog-new-p2", test: /generated\/new-ports-2\.json$/ },
            { name: "catalog-new-p3", test: /generated\/new-ports-3\.json$/ },
            { name: "catalog-new-p4", test: /generated\/new-ports-4\.json$/ },
            { name: "catalog-new-p5", test: /generated\/new-ports-5\.json$/ },
            { name: "catalog-new-p6", test: /generated\/new-ports-6\.json$/ },
            { name: "catalog-new-h1", test: /generated\/new-hans-1\.json$/ },
            { name: "catalog-new-h2", test: /generated\/new-hans-2\.json$/ },
            { name: "catalog-new-h3", test: /generated\/new-hans-3\.json$/ },
            { name: "catalog-new-h4", test: /generated\/new-hans-4\.json$/ },
            { name: "catalog-new-h5", test: /generated\/new-hans-5\.json$/ },
            { name: "catalog-new-h6", test: /generated\/new-hans-6\.json$/ },
            { name: "catalog-new-h7", test: /generated\/new-hans-7\.json$/ },
            { name: "catalog-new-h8", test: /generated\/new-hans-8\.json$/ },
            { name: "catalog-new-h9", test: /generated\/new-hans-9\.json$/ },
            { name: "catalog-new-h10", test: /generated\/new-hans-10\.json$/ },
          ],
        },
      },
    },
  },
});
