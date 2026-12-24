# 掌机移植图鉴

掌机移植和汉化情况的公开图鉴。页面按商店思路来排：首页看精选和分类入口，再进入移植区、汉化组或机型库。每条记录写清系统、是否双屏、文件要求和对应的 B 站实测视频。

图鉴不提供游戏、汉化补丁、整合包或网盘下载。商业游戏条目会标明需要自备正版文件。

欢迎用 Pull Request 补充或修正条目。仓库地址是 [zjz1012/handheld-catalog](https://github.com/zjz1012/handheld-catalog)，步骤见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 里面有什么

- **移植区**：PortMaster 公开条目，以及安卓掌机、开源掌机上的原生移植和静态重编译。能对上 B 站公开视频的条目会挂上视频，其余标明待复测
- **汉化组**：公开汉化发布，覆盖 GBA、GBC、3DS、NDS、PSP、SFC、PS2、FC 等平台，以及 BananaOS 系统汉化。汉化组作品页分页浏览
- **机型库**：RG35XX / RG40XX / RG34XX / R36S / TrimUI / Miyoo / Powkiddy、Retroid、AYN、AYANEO、Steam Deck、ROG Ally 和原厂双屏机
- 分类页左侧可按系统、状态、是否双屏筛选，结果分页。手机上筛选和顶部搜索默认收起，底部用首页、移植区、汉化组、机型库切换
- 详情页按商店条目排：介绍、标签、相关机型和站内视频
- 封面优先用条目里的公开效果图，其余用对应 B 站视频封面；加载失败时回退到原来的色块
- 已接入 Toy JS SDK：站内跳转视频 / 搜索 / 作者空间，作者资料和作者投稿封面，分享，本页二维码，以及 App 内安全区。网页预览里这些能力会降级，页面仍可浏览

数据整理日期：2026-12-24。当前收录移植 2272 条、汉化 5561 条、机型 31 台，合计 7864 条。移植名单来自 PortMaster 公开条目，汉化和实测来自 B 站公开视频的标题、作者和日期。

条目源文件在 `content/`，一条一个 JSON。`src/data/generated/` 由 `npm run catalog:build` 生成，不用手改。

Toy 的 `getAuthorVideos` / `getAuthorVideoRange` 只能取当前 Toy 作者自己的投稿封面。图鉴里其他作者的封面来自公开视频封面地址，不经过 Toy 作者接口。

## 本地运行

```bash
npm install
npm run dev
```

开发服务器需要自己指定端口时：

```bash
npm run catalog:build
npx next dev -H 127.0.0.1 -p 43127
```

浏览器打开 `http://127.0.0.1:43127`。

## Toy 测试包

```bash
npm run toy:pack
```

生成 `toy/handheld-catalog-toy.zip`。可上传的成品也放在 `toy/publish/handheld-catalog-toy.zip`。压缩包根目录是 `index.html`，页面用 `#/ports` 这种 hash 路由，资源走相对路径。上传到 Toy 发布页后，用链接可见或密码可见先预览。图鉴封面继续使用已收录的公开图片地址。

发布页还需要封面和玩具图标：

- 封面：`toy/publish/handheld-catalog-cover.jpg`，1200×900，4:3
- 图标：`toy/publish/handheld-catalog-icon.jpg`，500×500，1:1

投稿前先跑：

```bash
npm run catalog:check
```

## 许可

代码和本仓库整理的图鉴数据使用 [MIT](LICENSE)。游戏、视频和封面的权利归原作者。PortMaster 条目信息来自其公开资料。
