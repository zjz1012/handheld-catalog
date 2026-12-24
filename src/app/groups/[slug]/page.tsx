import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Capsule } from "@/components/capsule";
import { getHansGroup, hansForGroup, hansGroups } from "@/data/catalog";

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

export default function HansGroupPage({ params }: PageProps<"/groups/[slug]">) {
  return (
    <Suspense fallback={<p className="text-sm text-[#8f98a0]">正在打开汉化组…</p>}>
      <HansGroupDetail params={params} />
    </Suspense>
  );
}

async function HansGroupDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const group = getHansGroup(slug);
  if (!group) notFound();
  const entries = hansForGroup(group.slug);

  return (
    <article className="space-y-6">
      <Link href="/hans" className="text-sm text-[#66c0f4] hover:text-white">
        返回汉化组
      </Link>
      <div className="bg-[#16202d] p-6">
        <p className="text-sm text-[#66c0f4]">{group.focus}</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{group.name}</h1>
        <p className="mt-3 max-w-3xl leading-7 text-[#c7d5e0]">{group.summary}</p>
        <p className="mt-3 text-sm text-[#8f98a0]">覆盖平台：{group.platforms.join("、")}</p>
      </div>
      <section className="space-y-3">
        <h2 className="text-lg font-medium text-white">该组作品</h2>
        {entries.length === 0 ? (
          <p className="border border-dashed border-[#2a475e] px-4 py-10 text-sm text-[#8f98a0]">
            这个组别还没有拆出单条作品。
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {entries.map((entry) => (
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
      </section>
    </article>
  );
}
