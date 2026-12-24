# IsKenKenYa.github.io

我的个人简历网站：<https://iskenkenya.github.io>

> 本站前身是大学时期的课程作业网站，旧版 git 历史已离线封存。

## 技术栈

- [Astro](https://astro.build) 静态输出 + React islands（主题切换、HR 视角与阅读模式、命令面板 `⌘K`、复制邮箱、打印按钮）
- [Tailwind CSS](https://tailwindcss.com) v4，默认纯净平面风，顶栏调色盘可切换纯净 / 暗色 / 液态玻璃 / 纸墨 / 新野兽派 / Code 浅 / Code 暗七套主题（Fira Code 自托管）
- 图标：[Iconify](https://iconify.design) 的 lucide（界面）与 simple-icons（技术品牌），经 `@iconify/tailwind4` 构建期生成 CSS，类名集中在 [src/data/icons.ts](src/data/icons.ts) 与 [src/data/techIcons.ts](src/data/techIcons.ts)
- TypeScript · pnpm
- 部署：GitHub Actions → GitHub Pages（推送 `main` 即自动发布）

## 修改简历内容

日常只需要改一个文件：[src/data/resume.ts](src/data/resume.ts) —— 个人信息、技能、工作经历、教育、项目全在这里，占位内容都标了 ⬅️ 提示，中英两个字段记得一起改。

界面文案（导航、按钮、区块标题等）在 [src/i18n/ui.ts](src/i18n/ui.ts)，中英各一份。

## 本地开发

```bash
pnpm install
pnpm dev        # http://localhost:4321

pnpm build      # 构建到 dist/
pnpm preview    # 本地预览构建产物
```

## 页面结构

| 路径 | 说明 |
| :--- | :--- |
| `/` | 个人介绍与代表作展示页（中文，含纸飞机跟随与水晶球传送门） |
| `/resume/` | 标准简历页（中文，支持 HR 视角、30 秒速览与打印 PDF） |
| `/play/` | 互动游戏世界（收集 + 二段跳跑酷 + 大富翁随机事件） |
| `/tv/` | 复古 CRT 电视机世界（手持液态玻璃遥控器换台看作品） |
| `/projects/[slug]/` | 项目详情页（中文，含分层架构图与设计权衡） |
| `/en/`、`/en/resume/`、`/en/play/`、`/en/tv/`、`/en/projects/[slug]/` | 对应英文版 |
| `/llms.txt` | 构建期生成的 AI Agent 友好 Markdown 简历 |
| `/resume.json` | 构建期生成的 JSON Resume 兼容接口 |
| `/404.html` | 未找到页面 |

导出 PDF：打开标准简历页（`/resume/`），点「导出 / 打印 PDF」按钮（或 `Cmd/Ctrl + P`），打印样式已做好排版并自动在页眉附带在线作品集二维码。

## 为项目添加演示视频与截图

把录屏（`.mp4` / `.webm`）或截图放进 `public/media/<slug>/`，然后在 [src/data/resume.ts](src/data/resume.ts) 对应项目中补充 `media` 字段即可自动渲染播放器与点击放大灯箱：

```ts
media: {
  video: '/media/woowuagent/demo.mp4',
  poster: '/media/woowuagent/poster.png',
  screenshots: [
    { src: '/media/woowuagent/screen-1.png', alt: { zh: '主画布界面', en: 'Canvas UI' } },
  ],
}
```

## 站点规划

- `iskenkenya.github.io`（本仓库）：简历主站，纯静态
- 未来的子域名站点（blog、tools 等）计划放在 `iskenkenya.com` 的独立 monorepo 仓库，托管到 Cloudflare Pages
