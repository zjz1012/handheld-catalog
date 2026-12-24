import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const cacheDir = path.resolve(root, "../pm-cache");
const pmRepoPortsDir = path.resolve(root, "../pm-repo/ports");
const outAtlasDir = path.join(root, "toy/public/atlases");
const mapOutPath = path.join(root, "toy/generated/pm-atlas-map.json");

const COLS = 8;
const ROWS = 8;
const PER_ATLAS = COLS * ROWS;
const TILE_W = 240;
const TILE_H = 135;

// Collect all available local screenshots keyed by slug (pm-repo takes priority if complete, fallback to pm-cache)
const filesBySlug = new Map();

if (fs.existsSync(cacheDir)) {
  for (const name of fs.readdirSync(cacheDir)) {
    const ext = path.extname(name).toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".webp"].includes(ext)) continue;
    const full = path.join(cacheDir, name);
    if (fs.statSync(full).size < 200) continue;
    const slug = name.slice(0, -ext.length);
    filesBySlug.set(slug, full);
  }
}

if (fs.existsSync(pmRepoPortsDir)) {
  for (const slug of fs.readdirSync(pmRepoPortsDir)) {
    const dir = path.join(pmRepoPortsDir, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const candidate of ["screenshot.png", "screenshot.jpg", "screenshot.jpeg"]) {
      const full = path.join(dir, candidate);
      if (fs.existsSync(full) && fs.statSync(full).size >= 200) {
        filesBySlug.set(slug, full);
        break;
      }
    }
  }
}

const entries = [...filesBySlug.entries()].sort((a, b) => a[0].localeCompare(b[0]));
console.log(`Found ${entries.length} local PortMaster screenshots`);

fs.mkdirSync(outAtlasDir, { recursive: true });
for (const old of fs.readdirSync(outAtlasDir)) {
  if (old.startsWith("pm-") && old.endsWith(".webp")) {
    fs.unlinkSync(path.join(outAtlasDir, old));
  }
}
fs.mkdirSync(path.dirname(mapOutPath), { recursive: true });

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pm-atlas-"));
const atlasMap = {};

try {
  // First normalize each image into a uniform 240x135 jpg tile so ffmpeg tile filter never fails on mixed pixel formats/sizes.
  const validEntries = [];
  for (let i = 0; i < entries.length; i += 1) {
    const [slug, src] = entries[i];
    const tilePath = path.join(tmpDir, `tile_${String(validEntries.length).padStart(5, "0")}.jpg`);
    const res = spawnSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-i",
        src,
        "-vf",
        `scale=${TILE_W}:${TILE_H}:force_original_aspect_ratio=increase,crop=${TILE_W}:${TILE_H},format=yuv420p`,
        "-pix_fmt",
        "yuv420p",
        "-frames:v",
        "1",
        "-q:v",
        "5",
        tilePath,
      ],
      { stdio: "pipe" },
    );
    if (res.status === 0 && fs.existsSync(tilePath)) {
      validEntries.push({ slug, tilePath });
    }
  }

  console.log(`Normalized ${validEntries.length}/${entries.length} valid tiles`);

  const atlasCount = Math.ceil(validEntries.length / PER_ATLAS);
  for (let a = 0; a < atlasCount; a += 1) {
    const slice = validEntries.slice(a * PER_ATLAS, (a + 1) * PER_ATLAS);
    const batchDir = path.join(tmpDir, `batch_${a}`);
    fs.mkdirSync(batchDir, { recursive: true });
    const atlasFile = `pm-${String(a).padStart(2, "0")}.webp`;

    slice.forEach((item, idx) => {
      const linkPath = path.join(batchDir, `img_${String(idx + 1).padStart(3, "0")}.jpg`);
      fs.copyFileSync(item.tilePath, linkPath);
      const col = idx % COLS;
      const row = Math.floor(idx / COLS);
      atlasMap[item.slug] = `atlas:${atlasFile}:${col}:${row}:${COLS}:${ROWS}`;
    });

    const outPng = path.join(tmpDir, `atlas_${a}.png`);
    const outPath = path.join(outAtlasDir, atlasFile);
    const res = spawnSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-i",
        path.join(batchDir, "img_%03d.jpg"),
        "-vf",
        `tile=${COLS}x${ROWS}:color=0x161410`,
        "-update",
        "1",
        outPng,
      ],
      { stdio: "inherit" },
    );
    if (res.status !== 0) {
      throw new Error(`ffmpeg failed on atlas ${atlasFile}`);
    }
    const webpRes = spawnSync("cwebp", ["-q", "72", "-quiet", outPng, "-o", outPath], {
      stdio: "inherit",
    });
    if (webpRes.status !== 0) {
      throw new Error(`cwebp failed on atlas ${atlasFile}`);
    }
  }

  fs.writeFileSync(mapOutPath, `${JSON.stringify(atlasMap)}\n`);
  let totalBytes = 0;
  for (const name of fs.readdirSync(outAtlasDir)) {
    if (name.endsWith(".webp")) totalBytes += fs.statSync(path.join(outAtlasDir, name)).size;
  }
  console.log(
    `Generated ${atlasCount} WebP atlases covering ${validEntries.length} ports, total ${(totalBytes / 1024 / 1024).toFixed(2)} MB`,
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
