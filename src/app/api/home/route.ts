import { writeFileSync } from "node:fs";
import { NextResponse } from "next/server";
import { getHansEntry, getPort } from "@/data/catalog";
import { HOME_LIMITS, normalizeHomeConfig, type HomeConfig } from "@/data/home";
import { homeFilePath, readHomeConfig } from "@/lib/home-file";

function blockedCrossSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return Boolean(site && site !== "same-origin" && site !== "none");
}

function validateConfig(config: HomeConfig) {
  const errors: string[] = [];
  if (config.spotlight.length === 0) errors.push("头图至少要有 1 条");
  if (config.spotlight.length > HOME_LIMITS.spotlight) errors.push("头图最多 3 条");
  if (config.ports.length > HOME_LIMITS.ports) errors.push("移植区精选最多 8 条");
  if (config.hans.length > HOME_LIMITS.hans) errors.push("汉化组动态最多 8 条");

  for (const ref of config.spotlight) {
    const found = ref.kind === "port" ? getPort(ref.slug) : getHansEntry(ref.slug);
    if (!found) errors.push(`找不到头图条目 ${ref.slug}`);
  }
  for (const slug of config.ports) {
    if (!getPort(slug)) errors.push(`找不到移植条目 ${slug}`);
  }
  for (const slug of config.hans) {
    if (!getHansEntry(slug)) errors.push(`找不到汉化条目 ${slug}`);
  }
  return errors;
}

export async function GET() {
  return NextResponse.json(readHomeConfig());
}

export async function POST(request: Request) {
  if (blockedCrossSite(request)) {
    return NextResponse.json({ error: "只能从本站保存首页选题" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "选题内容无法读取" }, { status: 400 });
  }

  const config = normalizeHomeConfig(body);
  const errors = validateConfig(config);
  if (errors.length > 0) {
    return NextResponse.json({ error: errors[0], errors }, { status: 400 });
  }

  writeFileSync(homeFilePath(), `${JSON.stringify(config, null, 2)}\n`);
  return NextResponse.json({ ok: true, config });
}
