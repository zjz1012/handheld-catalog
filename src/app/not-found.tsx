import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 py-16">
      <h1 className="text-2xl font-semibold text-foreground">没有找到这条记录</h1>
      <p className="text-muted-foreground">它可能还没收录，或链接已经改过。</p>
      <Link href="/" className="text-sm text-primary underline underline-offset-4">
        返回商店首页
      </Link>
    </div>
  );
}
