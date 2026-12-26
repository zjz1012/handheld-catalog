import { readFileSync } from "node:fs";
import path from "node:path";
import { defaultHomeConfig, normalizeHomeConfig, type HomeConfig } from "@/data/home";

const homePath = path.join(process.cwd(), "content/home.json");

export function readHomeConfig(): HomeConfig {
  try {
    return normalizeHomeConfig(JSON.parse(readFileSync(homePath, "utf8")));
  } catch {
    return defaultHomeConfig;
  }
}

export function homeFilePath() {
  return homePath;
}
