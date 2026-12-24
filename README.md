# 掌机巷（B站 Toy 互动图鉴）

面向掌机玩家的**移植、汉化与机型实测公开图鉴**，按游戏商店的体验结构编排，支持在 **B站 App / Web Toy** 内直接浏览、筛选、收藏、对比机型并一键直达站内实测视频。

> **合规声明**：本图鉴仅整理公开可核对的移植动态、汉化信息、适配机型与 B 站实测视频出处，**不提供任何游戏本体、ROM、汉化补丁、整合包或网盘下载**；商业游戏条目均标明需自备正版文件。

---

## 核心产品功能

### 1. 五大板块，商店式浏览体验
- **商店首页**：精选推荐、双屏专题、近期更新与快速分类入口，手机端与桌面端自适应排版。
- **移植区**：覆盖 PortMaster 开源移植、开源引擎移植、安卓原生移植及双屏模拟适配。每条记录写清移植路径、状态（`实测可玩` / `官方收录` / `需调优`）、系统、是否双屏、文件要求与关联 B 站实测视频。
- **汉化组**：收录 GBA、GBC、3DS、NDS、PSP、SFC、PS2、FC、Switch 等平台公开汉化发布及 BananaOS 系统汉化，支持按状态（`已发布` / `更新维护` / `测试中`）、组别与双屏筛选。
- **机型库**：覆盖 RG35XX / RG40XX / RG34XX / R36S / TrimUI / Miyoo / Powkiddy、Retroid、AYN、AYANEO、Steam Deck、ROG Ally 及原厂双屏机，直接关联对应可玩移植与汉化条目。
- **作者页**：展示相关 Toy 作品与精选掌机实测视频，支持站内直达。

### 2. B 站 Toy JS SDK 深度联动
- **我的掌机云同步 & 收藏夹**（`getCloudStorage` / `setCloudStorage`）：在机型库勾选「我有这台」后，可在移植区与汉化组一键开启**「只看我的掌机能玩」**；详情页支持收藏条目，跨 App / Web 自动同步。
- **多机型同屏横评**：机型库支持任选最多 3 台掌机横向对比品牌、芯片、系统、屏幕形态及关联移植/汉化数量，帮选机做决策。
- **进阶筛选**：支持一键筛选「仅看已挂 B 站实测视频」「仅看我的收藏」「双屏/单屏」与多维组合过滤。
- **详情页图鉴海报导出**：一键生成带标题、标签与本页直达二维码（`getQrCode`）的分享卡片，App 内支持直接保存到相册（`saveImageToAlbum`）或分享图片（`sharePicture`），Web 端自动降级为 PNG 下载。
- **站内无缝体验**：支持视频 / 作者空间 / 搜索 / 其他 Toy 的站内直达跳转（`navigate`）、关注解锁进阶功能（`getAuthorRelation`）及 App 全屏安全区适配（`safeArea`）。

---

## 欢迎创作者 & 汉化组 / 移植作者入驻（提交 PR）

如果你是 **B 站掌机 UP 主、开源移植作者、汉化组成员，或热爱折腾掌机的实测玩家**，非常欢迎通过 Pull Request 把你的**实测视频、移植作品、汉化发布或新机型**收录进图鉴！

### 入驻图鉴你能获得什么？
- **精准玩家曝光**：你的 B 站实测视频将直接挂载在对应游戏与机型详情页中，玩家点击卡片即可通过 B 站 Toy 站内直达观看你的视频。
- **作品长期沉淀**：相比信息流容易沉底，图鉴按机型、系统和关键词分类检索，持续为你的优质评测/汉化/移植内容带来长尾流量。
- **署名与出处保留**：每条记录均清晰保留视频作者、汉化组/移植者署名与发布日期。

### 3 分钟快速提交 PR

1. **Fork 本仓库** [zjz1012/handheld-catalog](https://github.com/zjz1012/handheld-catalog) 并新建分支。
2. **使用脚本生成条目模板**（一条对应 `content/` 下的一个 JSON 文件，文件名须与 `slug` 一致）：

```bash
npm install
npm run catalog:new -- port my-port-slug       # 新增移植条目
npm run catalog:new -- hans my-hans-slug       # 新增汉化条目
npm run catalog:new -- group my-group-slug     # 新增汉化组 / 专题
npm run catalog:new -- device my-device-slug   # 新增掌机机型
```

3. **按规范填写字段**（详细模板与示例见 [CONTRIBUTING.md](CONTRIBUTING.md)）：
   - `slug`：仅使用小写字母、数字和连字符（`-`）。
   - `videos`：挂入你的 B 站公开实测/发布视频，链接格式固定为 `https://www.bilibili.com/video/BV号/`。
   - `deviceSlugs`：填写 `content/devices/` 中已有的机型 slug（若是新机型，请先新增机型 JSON）。
   - `status`：
     - 移植区：`实测可玩` / `官方收录` / `需调优`
     - 汉化区：`已发布` / `更新维护` / `测试中`
   - `coverUrl`：可留空，页面会自动优先使用你挂载的 B 站视频封面（请勿使用境外或不稳定图床外链）。
4. **本地校验并提交 PR**：

```bash
npm run catalog:check
```

### PR 审核红线（提交前请自查）
- **严禁违规资源**：禁止包含任何游戏本体、ROM、汉化补丁、整合包、网盘（百度/夸克等）、提取码、外链下载或站外引流联系方式。
- **真实可核对**：必须附带可公开访问的 B 站实测/发布视频或开源项目公开出处。
- **合规文案**：请勿包含敏感违禁词或未经核实的夸大描述；商业游戏请注明「需自备正版文件」。
- **不要手改生成目录**：只需修改 `content/` 下的源 JSON，不要直接改动 `src/data/generated/` 或 `toy/generated/`。

> 不会用 Git 也没关系！可以直接在本仓库提 **Issue**，附上你的 B 站视频链接（BV 号）、游戏名、实测机型和简短说明，维护者会帮你整理入库。

---

## 本地开发与 Toy 打包

### 本地预览（Next.js）

```bash
npm install
npm run dev
```

### 构建 B 站 Toy 发布包

```bash
npm run toy:pack
```

### 日常视频查重与快速入库（本地运维工具）

```bash
npm run video:check -- BV1zkAAzwEnh        # 检查 BV 号或关键词是否已收录
npm run video:check -- 空洞骑士            # 查找已有条目 slug 与文件路径
npm run video:add -- BV号                  # 自动拉取 B 站视频信息生成新条目 JSON
npm run video:add -- BV号 --bind hollowknight  # 给已有条目追加一条实测视频
npm run video:search -- "PortMaster 移植"  # 巡检 B 站最新投稿，过滤出未收录新视频
```

构建脚本会自动执行数据汇总、规范化校验与 Vite 打包，并在 `toy/handheld-catalog-toy.zip` 生成可直接上传 B 站 Toy 平台的压缩包（根目录为 `index.html`，Hash 路由，全相对路径）。

发布页配套素材：
- 封面：`toy/publish/handheld-catalog-cover.jpg`（1200×900，4:3）
- 图标：`toy/publish/handheld-catalog-icon.jpg`（500×500，1:1）

---

## 开源许可

代码与本仓库整理的图鉴数据采用 [MIT](LICENSE) 许可。游戏、视频和封面的版权归各自原作者所有。
