import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "src/data/generated");

function readDir(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => JSON.parse(fs.readFileSync(path.join(full, name), "utf8")));
}

function writeJson(name, value) {
  fs.writeFileSync(path.join(outDir, name), `${JSON.stringify(value)}\n`);
}

fs.mkdirSync(outDir, { recursive: true });

const ports = readDir("content/ports");
const hansEntries = readDir("content/hans");
const hansGroups = readDir("content/groups");
const devices = readDir("content/devices");
const meta = JSON.parse(fs.readFileSync(path.join(root, "content/meta.json"), "utf8"));

writeJson("ports.json", ports);
writeJson("hans-entries.json", hansEntries);
writeJson("hans-groups.json", hansGroups);
writeJson("devices.json", devices);
writeJson("meta.json", meta);

console.log(
  `catalog built: ${ports.length} ports, ${hansEntries.length} hans, ${hansGroups.length} groups, ${devices.length} devices`,
);
