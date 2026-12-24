import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getHansGroup, hansGroups } from "@/data/catalog";
import { GroupDetailView } from "@/views/group-detail";

export function generateStaticParams() {
  return hansGroups.map((group) => ({ slug: group.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/groups/[slug]">) {
  const { slug } = await params;
  const group = getHansGroup(slug);
  return { title: group ? `${group.name} · 掌机移植图鉴` : "未找到汉化组" };
}

export default function HansGroupPage({
  params,
  searchParams,
}: PageProps<"/groups/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开汉化组…</p>}>
      <HansGroupDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function HansGroupDetail({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const group = getHansGroup(slug);
  if (!group) notFound();
  const page = Number.parseInt(query.page || "1", 10) || 1;
  return <GroupDetailView group={group} page={page} />;
}
