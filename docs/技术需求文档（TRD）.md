# zBlog 技术需求文档（TRD）

> **关联文档**：[产品需求文档（PRD）](./产品需求文档（PRD）.md)（范围与验收）、[README.md](../README.md)（使用手册）、[部署说明](./部署说明.md)（上线）、[FRONTMATTER.md](../FRONTMATTER.md)（文章字段）。

## 1. 总体架构

- 前端：Next.js（App Router）
- 样式/组件：Tailwind CSS + shadcn/ui
- 语言：TypeScript
- 后端能力：
  - Next.js Server Components / Route Handlers /（可选）Server Actions
  - 数据/内容：Git 仓库（markdown/frontmatter）驱动；图片走 `public/imgs`
- MVP 边界：仅公开站点与 Git 内容工作流；不建设评论/订阅能力，不建设内容写入 API 与后台权限系统
- 部署：
  - Vercel（前端与服务端渲染）
  - GitHub 托管代码

## 2. 技术选型关键点

### 2.1 Next.js 渲染策略（SEO 优先）

- 公开文章详情页：优先保证 SEO（例如 SSR/缓存策略取决于你选用的 Next.js 缓存与数据获取方案）
- 文章列表页：可使用缓存/重验证，发布后触发更新

### 2.2 内容格式与渲染安全

- MVP 建议：文章以 `markdown` 存储，并在服务端渲染或在客户端渲染（需保证安全）
- 安全要求：
  - 禁用/限制危险 HTML
  - 限制危险链接协议（如 `javascript:`）

### 2.3 数据访问与校验

- 输入校验：推荐使用 `zod`（或你选择的等价库）
- 错误处理：
  - 业务错误（如 slug 冲突、未授权）给出清晰提示
  - 服务器错误统一结构化返回，方便日志定位

## 3. 内容数据结构（Git + Markdown）

本项目采用“内容即配置”的模式：文章与元数据均来自仓库中的 markdown 文件，并在构建期生成页面数据。

- 文章来源：`content/posts/*.md`
- 图片来源：`public/imgs/...`（封面/配图均从该目录公开读取）
- 前文章元数据（frontmatter）建议字段：
  - `title`：文章标题（必填）
  - `date`：发布时间（必填，用于归档/排序）
  - `slug`：文章路径 slug（可选；若不提供则由 **`title`** 按站点 slug 规则生成，为空时再回退文件名）
  - `summary`：摘要（可选，用于列表卡片）
  - `coverImage`：封面图访问路径（建议为以 `/imgs/...` 开头的站点绝对路径）
  - `tags`：字符串数组（可选，用于标签页）
  - `categories`：字符串数组（可选，用于分类页）
  - `series`：字符串（可选；用于相关推荐等，专题列表页见 PRD「后续」）
  - `seriesOrder`：数字（可选；系列内排序预留）
  - `draft`：布尔值（可选；`true` 表示不生成公开页面）

构建期规则：
- `draft: true` 的文章不参与生成 `/posts/[slug]`、列表、sitemap
- slug 唯一性由构建期校验保证（构建失败更易暴露错误）

## 4. 安全与渲染规则

- Markdown 渲染必须安全：禁止危险 HTML，限制危险链接协议（例如 `javascript:`）
- 图片约束：markdown 中图片引用建议只允许 `/imgs/...`，封面图从 `coverImage` 字段读取
- 本期不集成第三方评论与订阅脚本

## 5. Next.js 与内容读取接口设计

- 将公开内容读取封装在 `lib/content/*`
  - `getPublishedPosts(...)`：用于首页/归档/筛选
  - `getPostBySlug(slug)`：用于 `/posts/[slug]`
  - `getPublishedPostSlugs()`：用于静态生成/路由参数（如需要）
- 对 frontmatter 做类型校验（推荐 `zod`），对 markdown 做安全渲染处理
- 无需后端写入：sitemap、搜索索引都在构建期从 markdown 聚合生成

## 6. 路由与页面实现要点

- 公开路由（示例）
  - `/`：文章列表
  - `/posts/[slug]`：文章详情
  - `/categories/[slug]`：分类页
  - `/tags/[slug]`：标签页
  - `/archive`：归档页
  - `/about`：关于页
  - `/today-news`：今日时事（客户端请求站内 API 聚合多源资讯；与 PRD §5.1.2 一致）
  - `not-found.tsx`：404 页面（slug 不存在/内容为 draft）
- 只读 API 路由（Node.js `runtime`，非博客 CMS 写入）
  - `GET /api/news?platform=<string>`：按平台键返回资讯列表 JSON（服务端短期缓存）
  - `GET /api/platforms`：返回平台分组元数据 JSON
- **今日时事实现说明**：各平台抓取与解析主要位于 `lib/news-happen/`，系对开源 [**what-happen**](https://github.com/LYX9527/what-happen) 的**逻辑重构与 Next.js 化**（原项目为 Nuxt + 独立 API，见上游 README）；本站为站内 Route Handlers、统一 JSON 约定与缓存，与上游仓库**非一一对应**，以本仓库代码与 PRD §5.1.2 为准。

页面结构约定（前端组件落点）：
- 根布局：`app/layout.tsx` 提供全局容器、导航栏（`Navbar`）与页脚（可选）
- 首页布局：`/` 页面复用同一布局容器，在主内容区渲染文章列表（文章卡片/列表项）
- 文章详情页：`/posts/[slug]` 页面渲染文章头部（标题/发布时间/封面可选）与正文 markdown 渲染，必要时生成目录
- 导航栏：与 PRD **§5.1.1** 一致——`首页`、**「浏览」**（下拉：归档 / 分类索引 / 标签索引）、`关于`、**今日时事**（`/today-news`）；辅助：**搜索**、**RSS**、**主题切换**
- 图片显示约定：markdown 中的图片链接建议使用 `/imgs/...`（对应 `public/imgs/...`），封面图也从文章 frontmatter（或引用字段）读取该站点可访问路径

（本项目 MVP 不做用户登录与后台管理；所有文章通过 Git push 发布。）

## 7. SEO 与性能

- SEO 必做：
  - 每篇文章正确生成 `metadata`（title/description）
  - OpenGraph（标题、描述；**封面 `og:image`** 以 PRD §8.1 为验收目标，实现进度见文章页 `generateMetadata`）
- 性能：
  - 列表页缓存 + 发布后重验证
  - 封面图使用 `next/image`（或等价策略）
- 样式设计
  - 主题配色方案：使用 shadcn/ui 的 CSS 变量（`primary/secondary/background/foreground` 等）统一管理主色与文字/背景色，保持深浅色切换的一致性
  - 响应式适配：容器宽度、间距与字体根据 `sm/md/lg` 断点调整，移动端保证导航栏可用、列表卡片可读
- 部署上线
  - 代码托管：GitHub
  - 部署平台：Vercel（自动连接 GitHub 分支，开启预览部署与生产部署）
  - 环境变量（可选）：`SITE_URL`（用于生成 canonical 与 sitemap 中的绝对链接）

## 8. 安全与风控

- Markdown 安全渲染：禁止危险 HTML 与协议
- 评论/订阅：本期不启用
- 今日时事：服务端抓取第三方页面/API，应对超时与解析失败；前端仅渲染受控字段（标题、链接、少量纯文本摘要类字段），避免把不可信 HTML 当 `dangerouslySetInnerHTML` 输出

## 9. 里程碑（建议）

- M0：项目骨架（Next.js + Tailwind + shadcn/ui + 内容解析/markdown 渲染）
- M1：公开站点（列表/详情/分类/标签/归档）
- M2：可选交互（站内搜索、RSS、**今日时事**；不实现评论/订阅）
- M3：SEO 与缓存策略完善
- M4：增强功能（搜索等按选择）

