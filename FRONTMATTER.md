# zBlog Frontmatter 字段说明

本文档与 **`lib/content/posts.ts`**、**`scripts/validate-content.mjs`** 中的 Zod 校验保持一致；与 [产品需求文档（PRD）](./docs/产品需求文档（PRD）.md) §6.1 若有出入，**以本仓库实际校验代码为准**。

## 支持字段（当前构建已校验）

### 必填字段

- `title: string`
  - 文章标题
  - 不能为空
  - 最大长度 `120`

- `date: string`
  - 发布日期
  - 使用 ISO **日期**格式，例如：`2026-03-27`（`date` 类型，不含时间亦可）

### 选填字段

- `slug: string`
  - 文章路径标识（URL 路径段），生成规则与显式填写时一致：经 `github-slugger` 处理（与 GitHub 标题锚点风格一致）
  - **不填时：使用 `title` 的文本生成**（与填写 `slug` 时使用同一套 slug 规则）
  - **若标题经处理后 slug 为空**（极少见）：回退为**文件名**（不含 `.md`）
  - 说明：`npm run validate-content` 与构建会校验全局唯一，冲突会报错

- `summary: string`
  - 摘要
  - 最大长度 `200`
  - 不填时：会自动从正文提取第一段有效文本作为摘要（超长自动截断）

- `tags: string[]`
  - 标签列表
  - 默认值：`[]`

- `categories: string[]`
  - 分类列表
  - 默认值：`[]`

- `series: string`
  - 系列名（用于相关文章推荐等逻辑；独立「专题归档页」见 PRD「不在 MVP」）

- `seriesOrder: number`
  - 系列排序（预留，整数）

- `draft: boolean`
  - 草稿状态
  - 默认值：`false`
  - `true` 时：不会出现在列表页、详情页、sitemap

### 与 PRD 的差异说明（未接入 frontmatter 校验的项）

- **`coverImage`**：PRD §6.1 曾规划封面字段；**当前 schema 未包含**。配图请在正文使用 Markdown 图片语法，路径为站点绝对路径 **`/imgs/<postSlug>/...`**（对应 `public/imgs/...`）。示例见 `content/posts/hello-zblog.md` 正文说明。
- **`status` 与 `draft` 互斥**：若日后增加 `status`，需与 PRD 一致实现互斥；**当前仅支持 `draft`**。

## 自动生成/计算字段（无需在 frontmatter 中写）

- `wordCount`
  - 自动统计字数（中文字符 + 英文单词）

- `readingMinutes`
  - 自动估算阅读时长（按 300 字/分钟，最少 1 分钟）

- `toc`
  - 自动从正文的 `#` ~ `######` 生成目录项

## 最小示例

```md
---
title: "一次渗透测试项目复盘"
date: "2026-03-27"
slug: "pentest-retrospective-01"
summary: "记录一次真实项目中从漏洞发现到修复验证的全过程。"
tags:
  - "渗透测试"
  - "漏洞分析"
categories:
  - "安全服务"
draft: false
---
```

## 可省略摘要示例（自动提取）

```md
---
title: "应急响应排查笔记"
date: "2026-03-28"
tags: ["应急响应"]
categories: ["安全运营"]
---
```
