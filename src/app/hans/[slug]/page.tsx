import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getHansEntry, hansEntries } from "@/data/catalog";
import { HansDetailView } from "@/views/hans-detail";

export function generateStaticParams() {
  return hansEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/hans/[slug]">) {
  const { slug } = await params;
  const entry = getHansEntry(slug);
  return { title: entry ? `${entry.title} · 掌机移植图鉴` : "未找到条目" };
}

export default function HansEntryPage({ params }: PageProps<"/hans/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开汉化条目…</p>}>
      <HansDetail params={params} />
    </Suspense>
  );
}

async function HansDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getHansEntry(slug);
  if (!entry) notFound();
  return <HansDetailView entry={entry} />;
}
