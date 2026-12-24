import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPort, ports } from "@/data/catalog";
import { PortDetailView } from "@/views/port-detail";

export function generateStaticParams() {
  return ports.map((port) => ({ slug: port.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/ports/[slug]">) {
  const { slug } = await params;
  const port = getPort(slug);
  return { title: port ? `${port.title} · 掌机移植图鉴` : "未找到条目" };
}

export default function PortPage({ params }: PageProps<"/ports/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开移植条目…</p>}>
      <PortDetail params={params} />
    </Suspense>
  );
}

async function PortDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const port = getPort(slug);
  if (!port) notFound();
  return <PortDetailView port={port} />;
}
