# zBlog

基于 **Next.js 16（App Router）**、**TypeScript**、**Tailwind CSS 4** 与 **shadcn/ui** 的静态内容型个人博客：文章以 **Markdown + Git** 维护，构建生成公开站点，侧重 **SEO**、**可读性** 与 **可部署性**。

顶栏品牌名、Logo 等可在 `components/navbar.tsx` 与 `components/site-logo.tsx` 中自定义，与仓库名 **zBlog** 无强制绑定。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

---

## 文档索引

| 文档 | 说明 |
|------|------|
| [docs/README.md](./docs/README.md) | `docs/` 目录索引 |
| [docs/产品需求文档（PRD）.md](./docs/产品需求文档（PRD）.md) | 范围、功能、验收与里程碑 |
| [docs/技术需求文档（TRD）.md](./docs/技术需求文档（TRD）.md) | 架构、路由、安全与 SEO 要点 |
| [docs/部署说明.md](./docs/部署说明.md) | Vercel、环境变量、CI 与回滚 |
| [FRONTMATTER.md](./FRONTMATTER.md) | 文章 frontmatter 字段（与校验代码一致） |

---

## 功能说明

面向**读者（访客）**与**作者（维护内容的你）**的能力如下。

### 访客功能

| 能力 | 说明 |
|------|------|
| **首页文章流** | 按时间展示已发布文章，支持「加载更多」；可按分类 / 标签筛选（首页筛选区） |
| **文章详情** | `/posts/[slug]`，Markdown 渲染、代码高亮、目录等 |
| **浏览** | 主导航 **「浏览」** 下含：**归档**、**分类**（索引与子列表）、**标签**（索引与子列表） |
| **全站搜索** | 任意页面点击搜索图标，或 **Ctrl+K / ⌘K**；匹配标题、摘要、标签、分类 |
| **深浅色主题** | 一键切换，偏好可本地记忆 |
| **RSS** | `/rss.xml`，可用阅读器订阅 |
| **SEO** | `sitemap.xml`、`robots.txt`、文章级 metadata / Open Graph |
| **今日时事** | `/today-news` 多源资讯只读聚合；服务端实现见 `lib/news-happen/`。**渊源**：抓取与平台逻辑参考并重构自开源 [**what-happen**](https://github.com/LYX9527/what-happen)，已适配为本站 Next.js API（详见 [PRD §5.1.2](./docs/产品需求文档（PRD）.md)）。 |

### 作者 / 维护功能（无后台，Git 即工作台）

| 能力 | 说明 |
|------|------|
| **撰写文章** | 在 `content/posts/` 新增或编辑 `.md` 文件 |
| **Frontmatter** | 控制标题、日期、`draft`、标签、分类等（详见 [FRONTMATTER.md](./FRONTMATTER.md)） |
| **配图** | 静态资源放在 `public/imgs/<postSlug>/`，正文用 Markdown 图片与 **`/imgs/...`** 引用（当前构建 **未** 使用 frontmatter `coverImage`，见 FRONTMATTER） |
| **发布** | `draft: false`（默认）且合并进主分支后，由 CI 构建并部署 |
| **按需刷新缓存** | ISR + `POST /api/revalidate`（需配置 `REVALIDATE_TOKEN`） |

### 明确不做的能力（与 PRD 一致）

- 评论、点赞、站内账号登录、可视化后台写文、邮件 Newsletter（第三方）  
- **RSS 已启用**；如需多语言站点、专题系列页等见 PRD「后续」规划

---

## 技术栈

- **框架**：Next.js 16（App Router）、React 19  
- **语言**：TypeScript（严格模式）  
- **样式**：Tailwind CSS 4、tailwindcss typography  
- **组件**：shadcn/ui（Base UI 等底层依赖以项目实际为准）  
- **内容**：`gray-matter` + `react-markdown` + rehype（消毒与高亮）  
- **校验**：Zod（frontmatter）、ESLint、Vitest（按仓库配置）  
- **部署**：以 **Vercel** 为典型目标（亦可自建 Node 托管 `next start`）

---

## 快速开始

### 1. 克隆与安装

```bash
git clone <你的仓库地址> my-blog
cd my-blog
npm install
```

（若使用 pnpm / yarn，将 `npm install` 替换为对应命令即可。）

### 2. 环境变量

```bash
cp .env.example .env.local
```

按 [.env.example](./.env.example) 填写至少 **`SITE_URL`**（本地可用 `http://localhost:3000`）；生产环境务必改为正式域名。

### 3. 启动开发服务器

```bash
npm run dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

说明：默认 `dev` 使用 **`--webpack`** 以提升本地稳定性；如需 Turbopack，可使用：

```bash
npm run dev:turbo
```

### 4. 生产构建

```bash
npm run build
npm run start
```

**说明**：`npm run start` 只提供**上一次 `build` 的产物**；改代码后若未重新 `build`，看到的不一定是当前源码。日常开发请用 `npm run dev`。

---

## 使用手册

### 目录速查

| 路径 | 用途 |
|------|------|
| `content/posts/*.md` | 文章 Markdown 与 frontmatter |
| `public/imgs/<postSlug>/` | 文章配图、封面等静态资源 |
| `app/` | 页面与路由（App Router） |
| `lib/content/posts.ts` | 文章读取、聚合（分类 / 标签等） |

### 新文章最小流程

1. 在 `content/posts/` 新建 `我的文章.md`（或自定义文件名）。  
2. 顶部 YAML 至少包含 **`title`**、**`date`**（ISO 日期，如 `2026-03-28`）。  
3. 需要隐藏则设 **`draft: true`**。  
4. 可选：`slug`、`summary`、`tags`、`categories`、`series` 等，见 [FRONTMATTER.md](./FRONTMATTER.md)。**未写 `slug` 时，URL 由 `title` 自动生成**（与手写 `slug` 用同一套规则；极端情况下再回退文件名）。  
5. 图片放入 `public/imgs/<slug 或文件名逻辑>/`，正文用 `![](/imgs/...)` 引用。  
6. 本地执行 `npm run validate-content` 与 `npm run build` 确认无报错后再推送。

### 读者常用操作（站点上）

- **换主题**：顶栏主题按钮。  
- **找文章**：**浏览 → 归档 / 分类 / 标签**；或 **搜索**（Ctrl+K / ⌘K）。  
- **订阅**：浏览器或阅读器打开 `/rss.xml`。

### 发布后与缓存（ISR）

默认内容页使用 **按需重新验证（如 300s）**。若希望推送后立即全站刷新，可调用重验证接口（需配置 `REVALIDATE_TOKEN`），示例见下方。

**全量重验证示例：**

```bash
curl -X POST "https://你的域名/api/revalidate" \
  -H "x-revalidate-token: <REVALIDATE_TOKEN>"
```

**单篇重验证示例：**

```bash
curl -X POST "https://你的域名/api/revalidate" \
  -H "Content-Type: application/json" \
  -H "x-revalidate-token: <REVALIDATE_TOKEN>" \
  -d "{\"slug\":\"你的文章-slug\"}"
```

本地可用脚本（已配置 `.env.local`）：

```bash
npm run revalidate:all
npm run revalidate:one -- "hello-zblog"
```

---

## 常用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 本地开发（默认 webpack） |
| `npm run dev:turbo` | 本地开发（Turbopack） |
| `npm run build` | 生产构建 |
| `npm run start` | 启动生产服务 |
| `npm run lint` | ESLint |
| `npm run type-check` | TypeScript 检查 |
| `npm run test` | 单元测试（Vitest） |
| `npm run validate-content` | 内容 frontmatter / slug 等校验 |
| `npm run revalidate:all` | 调用重验证接口（全量） |
| `npm run revalidate:one -- <slug>` | 调用重验证接口（单篇） |

---

## 部署到 Vercel

1. 将本仓库推送到 GitHub。  
2. 在 [Vercel](https://vercel.com/) 导入项目，**Root Directory 留空**（本仓库根目录即 Next 应用）。  
3. 在 Vercel 环境变量中配置 **`SITE_URL`**、可选 **`REVALIDATE_TOKEN`**。  
4. 保存后部署；后续 **push 到生产分支** 将自动构建。

也可使用页首 **「Deploy with Vercel」** 按钮（需将链接中的仓库地址改为你的仓库）。

更细说明见 [docs/部署说明.md](./docs/部署说明.md)。

---

## 发布前自检（本地）

推送前建议在本地执行 **`npm run lint`**、**`npm run type-check`**、**`npm run validate-content`**、**`npm run build`**，避免 Vercel 构建失败。仓库未配置 GitHub Actions。

---

## 相关链接

- 本项目 README 结构与排版灵感：[zhengzangw/nextjs-portfolio-blog-research](https://github.com/zhengzangw/nextjs-portfolio-blog-research)  
- Next.js 文档：<https://nextjs.org/docs>  
- shadcn/ui：<https://ui.shadcn.com/>

---

## 许可

仓库未默认附带 **LICENSE** 文件；若需开源分发或明确使用权，请自行添加许可证文本。
