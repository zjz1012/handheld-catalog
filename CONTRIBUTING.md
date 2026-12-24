# 投稿和修改图鉴

欢迎用 Pull Request 补充或修正移植、汉化、汉化组和机型。不会用 Git 的话，也可以先开 Issue，维护者再帮你收进图鉴。

图鉴只记录公开可核对的移植情况、汉化情况和实测视频。不要提交游戏文件、ROM、汉化补丁、整合包或网盘链接。

## 用 Pull Request 投稿

1. Fork 本仓库，新建一个分支。
2. 复制对应模板，或运行下面的命令生成文件。
3. 按公开资料填写。文件名必须和 `slug` 相同。
4. 运行 `npm run catalog:check`。
5. 提交 PR，并在说明里写清资料出处。

```bash
npm install
npm run catalog:new -- port my-port-slug
npm run catalog:new -- hans my-hans-slug
npm run catalog:new -- group my-group-slug
npm run catalog:new -- device my-device-slug
npm run catalog:check
```

模板在 `templates/`。现成例子可以直接看：

- 移植：`content/ports/gtavc.json`
- 汉化：`content/hans/bananaos-zh-cn.json`
- 组别：`content/groups/bananaos-zh.json`
- 机型：`content/devices/rg-ds.json`

一次 PR 尽量只加或改少量相关条目，方便核对。

## 填写规则

- `slug` 只用小写字母、数字和连字符。
- 日期写成 `YYYY-MM-DD`。
- 视频链接必须是 `https://www.bilibili.com/video/BV号/`。
- 汉化作品至少附一条能核对作品名的公开视频。
- `deviceSlugs` 只能填写 `content/devices/` 里已有的机型。新机型请先单独加机型文件。
- 汉化作品的 `groupSlug` 必须对应 `content/groups/` 里已有的组别。
- `coverUrl` 可以不填。移植没填时，页面会用第一条视频封面。
- 商业游戏写明需要自备正版文件。

### 移植 `kind`

`PortMaster 移植`、`开源引擎移植`、`安卓原生移植`、`双屏模拟适配`

### 移植 `status`

`可玩`、`需调整`、`双屏适配`、`待复测`

### 移植 `fileNeed`

`需自备正版文件`、`开源可直接运行`、`模拟器需自备游戏数据`

### 汉化 `kind` / `status`

- kind：`游戏汉化`、`系统汉化`、`汉化工具`
- status：`已发布`、`维护中`、`进行中`

### 机型

- `group`：`opensource` 或 `hardware`
- `os`：`Linux`、`Android`、`Windows`、`SteamOS`、`原厂系统`

## 审核时会看什么

- 出处能不能公开核对
- 有没有下载、网盘、ROM 或补丁链接
- 机型、组别和视频字段能不能对上
- 文字是不是在描述移植或汉化情况，而不是提供文件

校验脚本会拦住格式错误和常见下载链接。最终是否收录，由维护者根据公开资料决定。

## 修改已有条目

直接改对应 JSON，不要改 `src/data/generated/`。那个目录是构建时生成的，不会进仓库。

本地预览：

```bash
npm install
npm run dev
```
