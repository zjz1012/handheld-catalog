import { notFound } from "next/navigation";
import { Suspense } from "react";
import { devices, getDevice } from "@/data/catalog";
import { DeviceDetailView } from "@/views/device-detail";

export function generateStaticParams() {
  return devices.map((device) => ({ slug: device.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/devices/[slug]">) {
  const { slug } = await params;
  const device = getDevice(slug);
  return { title: device ? `${device.name} · 掌机移植图鉴` : "未找到机型" };
}

export default function DevicePage({
  params,
}: PageProps<"/devices/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">正在打开机型…</p>}>
      <DeviceDetail params={params} />
    </Suspense>
  );
}

async function DeviceDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const device = getDevice(slug);
  if (!device) notFound();
  return <DeviceDetailView device={device} />;
}
