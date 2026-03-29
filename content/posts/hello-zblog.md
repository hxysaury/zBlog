---
title: "zBlog 初始化完成"
date: "2026-03-27"
slug: "hello-zblog"
summary: "一篇用于展示与回归测试 Markdown/GFM 渲染效果的示例文章。"
tags:
  - "nextjs"
  - "markdown"
categories:
  - "工程"
draft: false
---

欢迎来到 zBlog。本文用于回归测试你当前支持的 **Frontmatter + Markdown/GFM** 语法与页面样式（含目录锚点跳转、代码块、表格、任务列表等）。

==高亮测试==



## 1. Frontmatter（元数据）字段

当前示例包含：

- `title` / `date` / `slug`
- `summary`
- `tags` / `categories`
- `draft`

> 注意：本项目已移除 `coverImage` 字段；图片请直接在正文用 `/imgs/...` 引用。

---

## 2. 标题层级（H1 ~ H6）

下面用于测试排版与目录识别（包含中文、英文、符号、行内代码）。

### H3：配置文件位置与优先级

#### H4：`.claudeignore - 节省 Token`

##### H5：小标题示例

###### H6：更小的标题示例

---

## 3. 段落、强调与删除线

这是一段普通文本，包含 **加粗**、*斜体*、~~删除线~~、以及行内代码：`/commit`、`.claudeignore`。

---

## 4. 列表（无序/有序）与任务列表

无序列表：

- 首页文章列表渲染
- 文章详情页渲染
- Frontmatter 解析与校验
- `draft` 过滤（`draft: true` 的文章不应出现在列表/详情/sitemap）

有序列表：

1. 写作：在 `content/posts/*.md` 创建文章
2. 引用图片：放到 `public/imgs/<slug>/...` 后在正文用 `/imgs/...` 引用
3. 发布：提交并部署

任务列表（GFM task list）：

- [x] 目录可点击跳转
- [x] 代码块可复制
- [ ] 深色模式（可选）

---

## 5. 引用块（Blockquote）

> 这是一段引用内容。
> 
> 也支持多段引用，并能包含 `inline code`。

---

## 6. 链接（Link）

- 外链（会新窗口打开）：[Next.js](https://nextjs.org/)
- 站内链接（相对路径）：[关于页](/about)

---

## 7. 表格（GFM Table）

| 能力   | 示例              | 备注            |
| ---- | --------------- | ------------- |
| 行内代码 | `.claudeignore` | 用于测试反引号样式     |
| 删除线  | ~~deprecated~~  | 用于测试 GFM      |
| 任务列表 | `- [x]`         | 用于测试 input 渲染 |

---

## 8. 图片（仅允许 `/imgs/...`）

> 说明：出于安全与一致性考虑，示例只允许站点内图片路径（必须以 `/imgs/` 开头）。

![示例图片](/imgs/hello-zblog/images/demo.svg)

---

## 9. 代码（行内与代码块）

行内代码示例：`npm run dev`、`tsc --noEmit`

代码块（会高亮 + 右上角复制按钮）：

```ts
export function greet(name: string) {
  return `Hello, ${name}!`;
}
```

代码块（bash）：

```bash
npm run validate-content
npm run type-check
npm run build
```

正文图片示例：

![示例图片](/imgs/hello-zblog/images/demo.svg)

代码块示例：

```ts
export function greet(name: string) {
  return `Hello, ${name}!`;
}
```
