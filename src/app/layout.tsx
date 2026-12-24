import type { Metadata } from "next";
import { Noto_Sans_SC } from "next/font/google";
import Script from "next/script";
import { StoreHeader } from "@/components/store-header";
import { ToyRuntime } from "@/components/toy-runtime";
import "./globals.css";

const notoSans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "掌机移植图鉴",
  description:
    "按移植区和汉化组浏览掌机移植情况、系统、双屏适配和 B 站实测视频。图鉴不提供下载。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className={`${notoSans.variable} dark h-full antialiased`}>
      <head>
        <meta property="og:title" content="掌机移植图鉴" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="toy-shell min-h-full bg-background font-sans text-foreground">
        <ToyRuntime>
          <StoreHeader />
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-4 pb-24 lg:py-6 lg:pb-6">{children}</main>
          <footer className="border-t border-border bg-[var(--store-header)] pb-20 lg:pb-0">
            <div className="mx-auto max-w-[1200px] px-4 py-6 text-sm leading-6 text-muted-foreground">
              资料来自 PortMaster 公开条目、汉化组公开介绍和 B 站公开视频标题、简介。商业游戏需自备正版文件。视频版权归原作者。图鉴不提供游戏、补丁或网盘下载。欢迎到{" "}
              <a className="text-primary hover:text-foreground" href="https://github.com/zjz1012/handheld-catalog">
                GitHub
              </a>
              {" "}按投稿说明补充或修正条目。
            </div>
          </footer>
        </ToyRuntime>
        <Script src="https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
