import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "toy", "dist");
const zipPath = path.join(root, "toy", "handheld-catalog-toy.zip");

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run("npm", ["run", "catalog:build"]);
run("node", ["scripts/sanitize-toy-catalog.mjs"]);
run("npx", ["vite", "build", "--config", "toy/vite.config.ts"]);

rmSync(zipPath, { force: true });
const packed = spawnSync("zip", ["-r", "-X", zipPath, "."], { cwd: dist, stdio: "inherit" });
if (packed.status !== 0) process.exit(packed.status ?? 1);

const size = statSync(zipPath).size;
const indexSize = statSync(path.join(dist, "index.html")).size;
console.log(`toy zip ${zipPath}`);
console.log(`zip bytes ${size}`);
console.log(`index.html bytes ${indexSize}`);
if (indexSize > 1024 * 1024) {
  console.error("index.html exceeds the 1MB Toy entry limit");
  process.exit(1);
}
if (size > 50 * 1024 * 1024) {
  console.error("zip exceeds the 50MB Toy package limit");
  process.exit(1);
}

const artifactDir = "/opt/cursor/artifacts";
try {
  mkdirSync(artifactDir, { recursive: true });
  cpSync(zipPath, path.join(artifactDir, "handheld-catalog-toy.zip"));
} catch {
  // Artifact folder is optional outside this workspace.
}
