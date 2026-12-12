# 2025 Blog

一个基于 GitHub 仓库存储、零后端、纯静态的个人博客系统。文章、图片与站点配置均直接保存在你的 GitHub 仓库中，可在网页端通过 GitHub App 私钥可视化编辑并自动触发部署。

- **在线演示**：[https://www.yysuni.com/](https://www.yysuni.com/)
- **完整部署与配置指南**：[https://www.yysuni.com/guide](https://www.yysuni.com/guide)

## 主要特性

- **零后端 · 仓库即数据**：无需服务器和数据库，所有文章、图片与配置版本可控，完全归属于你自己的 GitHub 仓库。
- **网页端可视化编辑**：内置基于 Tiptap 的所见即所得 + Markdown 编辑器，支持拖拽传图、附件管理与批量文章删除；提交时仅需导入 GitHub App 的 `.pem` 私钥。
- **高自由度主题与布局**：内置 5 套主题预设（晴空、春意、赛博、极简网格、水墨竹韵），支持在首页通过 `Ctrl / ⌘ + ,` 打开配置面板，自由开关卡片、拖拽排版并自定义头像、背景与社交链接。
- **丰富的站内模块**：包含文章归档、碎碎念、相册、项目展示、推荐分享、优秀博客友链、本地图片压缩工具箱，以及 `Ctrl / ⌘ + K` 全局命令搜索。
- **轻量部署**：支持 Vercel 一键导入部署，也内置 OpenNext 配置支持 Cloudflare Workers。

## 快速开始

> 完整的图文步骤、环境变量说明与常见问题请直接查看：👉 **[https://www.yysuni.com/guide](https://www.yysuni.com/guide)**

核心流程只需 4 步：
1. **Fork** 本仓库到你的 GitHub 账号下
2. 在 **Vercel** 导入仓库并直接部署
3. 创建 **GitHub App**（仅需仓库 `Contents: Read and write` 权限），下载 `.pem` 私钥并仅授权当前博客仓库
4. 在 Vercel 填入 `NEXT_PUBLIC_GITHUB_OWNER` 与 `NEXT_PUBLIC_GITHUB_APP_ID` 环境变量，重新部署生效

如需本地开发运行：

```bash
pnpm i
pnpm dev
```

> 仓库持续更新迭代，如果想要同步上游更新、排查配置问题或魔改页面，推荐直接用 Cursor、Antigravity、Claude Code、Codex 等 AI 工具打开仓库辅助修改。

## 技术栈

Next.js · React · TypeScript · Tailwind CSS · Motion · Tiptap · Shiki · GitHub API

## 交流互助

- **互助 QQ 群**：[https://qm.qq.com/q/spdpenr4k2](https://qm.qq.com/q/spdpenr4k2)（非程序员在配置或同步代码时遇到问题可进群交流）
- **交换友链**：搭好博客后欢迎提交 PR 加入友链

## Star History

<a href="https://star-history.dera.page/#YYsuni/2025-blog-public&type=date&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=YYsuni/2025-blog-public&type=date&theme=dark&legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=YYsuni/2025-blog-public&type=date&legend=top-left" />
    <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=YYsuni/2025-blog-public&type=date&theme=light&legend=top-left" />
  </picture>
</a>
