import Link from "next/link";
import { GroupEntries } from "@/components/group-entries";
import { hansForGroup, type HansGroup } from "@/data/catalog";

export function GroupDetailView({ group, page }: { group: HansGroup; page: number }) {
  const entries = hansForGroup(group.slug);

  return (
    <article className="space-y-6">
      <Link href="/hans" className="text-sm text-primary hover:text-foreground">
        返回汉化组
      </Link>
      <div className="panel p-4 lg:p-6">
        <p className="text-sm text-primary">{group.focus}</p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground lg:text-3xl">{group.name}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-foreground lg:text-base lg:leading-7">{group.summary}</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">覆盖平台：{group.platforms.join("、")}</p>
      </div>
      <GroupEntries entries={entries} page={page} basePath={`/groups/${group.slug}`} />
    </article>
  );
}
