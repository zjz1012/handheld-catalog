import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defaultHomeConfig, normalizeHomeConfig, type HomeConfig } from "@/data/home";
import { sql } from "@/lib/db";

const homePath = path.join(process.cwd(), "content/home.json");
const HOME_PICKS_ID = "homepage";

export function readHomeConfigFromFile(): HomeConfig {
  try {
    return normalizeHomeConfig(JSON.parse(readFileSync(homePath, "utf8")));
  } catch {
    return defaultHomeConfig;
  }
}

export async function readHomeConfig(): Promise<HomeConfig> {
  try {
    const rows = await sql<{ config: string }>("select config from home_picks where id = $1", [HOME_PICKS_ID]);
    if (rows[0]?.config) return normalizeHomeConfig(JSON.parse(rows[0].config));
  } catch {
    // Local preview can still read the checked-in homepage file.
  }
  return readHomeConfigFromFile();
}

export async function writeHomeConfig(config: HomeConfig) {
  const payload = `${JSON.stringify(config, null, 2)}\n`;
  await sql(
    `insert into home_picks (id, config, updated_at)
     values ($1, $2, $3)
     on conflict (id) do update set config = excluded.config, updated_at = excluded.updated_at`,
    [HOME_PICKS_ID, payload, new Date().toISOString()],
  );
  if ((process.env.CURSOR_APP_ID?.trim() ?? "") === "") {
    writeFileSync(homePath, payload);
  }
}

export function homeFilePath() {
  return homePath;
}
