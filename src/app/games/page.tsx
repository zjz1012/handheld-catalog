import { Suspense } from "react";
import { BrowseGames } from "@/components/browse-games";

export default function GamesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">正在载入游戏商店...</div>}>
      <BrowseGames />
    </Suspense>
  );
}
