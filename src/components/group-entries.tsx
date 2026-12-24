import Link from "next/link";
import { Capsule } from "@/components/capsule";
import { hansCover, type HansEntry } from "@/data/catalog";

const pageSize = 24;

export function GroupEntries({
  entries,
  page,
  basePath,
}: {
  entries: HansEntry[];
  page: number;
  basePath: string;
}) {
  const pageCount = Math.max(1, Math.ceil(entries.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), pageCount);
  const visible = entries.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-4 py-10 text-sm text-muted-foreground">
        这个组别还没有拆出单条作品。
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-foreground">该组作品</h2>
        <p className="text-sm text-muted-foreground">{entries.length} 条</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((entry) => (
          <Capsule
            key={entry.slug}
            href={`/hans/${entry.slug}`}
            title={entry.title}
            subtitle={entry.kind}
            meta={entry.status}
            mark={entry.kind}
            artKey={entry.slug}
            coverUrl={hansCover(entry)}
          />
        ))}
      </div>
      {pageCount > 1 ? (
        <div className="flex items-center justify-between gap-3">
          {currentPage > 1 ? (
            <Link
              href={`${basePath}?page=${currentPage - 1}`}
              className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground"
            >
              上一页
            </Link>
          ) : (
            <span className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground opacity-40">
              上一页
            </span>
          )}
          <p className="text-sm text-muted-foreground">
            第 {currentPage} / {pageCount} 页
          </p>
          {currentPage < pageCount ? (
            <Link
              href={`${basePath}?page=${currentPage + 1}`}
              className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground"
            >
              下一页
            </Link>
          ) : (
            <span className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground opacity-40">
              下一页
            </span>
          )}
        </div>
      ) : null}
    </section>
  );
}
