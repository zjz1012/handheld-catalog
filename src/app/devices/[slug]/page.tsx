import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Capsule } from "@/components/capsule";
import { BulletList, SideFact, StoreDetail } from "@/components/store-detail";
import { Badge } from "@/components/ui/badge";
import { devices, deviceTags, getDevice, hansForDevice, portsForDevice } from "@/data/catalog";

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
    <Suspense fallback={<p className="text-sm text-[#8f98a0]">正在打开机型…</p>}>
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
  const relatedPorts = portsForDevice(device.slug);
  const relatedHans = hansForDevice(device.slug);

  return (
    <StoreDetail
      backHref="/devices"
      backLabel="返回机型库"
      kicker="机型库"
      title={device.name}
      subtitle={`${device.brand} · ${device.chip}`}
      summary={device.summary}
      badges={
        <>
          <Badge variant="outline">{device.os.join(" / ")}</Badge>
          <Badge variant={device.dualScreen ? "secondary" : "outline"}>
            {device.dualScreen ? "双屏" : "单屏"}
          </Badge>
        </>
      }
      media={
        <div className="space-y-4">
          <div>
            <h2 className="mb-3 text-lg font-medium text-white">相关移植</h2>
            {relatedPorts.length === 0 ? (
              <p className="border border-dashed border-[#2a475e] px-4 py-8 text-sm text-[#8f98a0]">
                这台样板机型还没有挂上具体移植条目。
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedPorts.map((port) => (
                  <Capsule
                    key={port.slug}
                    href={`/ports/${port.slug}`}
                    title={port.title}
                    subtitle={port.kind}
                    meta={port.status}
                    artKey={port.slug}
                  />
                ))}
              </div>
            )}
          </div>
          <div>
            <h2 className="mb-3 text-lg font-medium text-white">相关汉化</h2>
            {relatedHans.length === 0 ? (
              <p className="border border-dashed border-[#2a475e] px-4 py-8 text-sm text-[#8f98a0]">
                这台样板机型还没有挂上汉化条目。
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedHans.map((entry) => (
                  <Capsule
                    key={entry.slug}
                    href={`/hans/${entry.slug}`}
                    title={entry.title}
                    subtitle={entry.kind}
                    meta={entry.status}
                    artKey={entry.slug}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      }
      sidebar={
        <>
          <SideFact label="内存" value={device.ram} />
          <SideFact label="屏幕" value={device.display} />
          <SideFact label="系统" value={device.systems.join("、")} />
        </>
      }
      about={<BulletList items={device.notes} />}
      tags={deviceTags(device)}
      related={
        <p className="text-sm text-[#8f98a0]">
          回到
          <Link href="/ports" className="mx-1 text-[#66c0f4] hover:text-white">
            移植区
          </Link>
          或
          <Link href="/hans" className="mx-1 text-[#66c0f4] hover:text-white">
            汉化组
          </Link>
          继续按作品浏览。
        </p>
      }
    />
  );
}
