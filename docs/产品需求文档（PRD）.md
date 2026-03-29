# zBlog 产品需求文档（PRD）

> **仓库内其它说明**：[README.md](../README.md)（主手册）、[技术需求文档（TRD）](./技术需求文档（TRD）.md)、[部署说明](./部署说明.md)、[FRONTMATTER.md](../FRONTMATTER.md)。**文档索引**见 **§13.1**。

## 1. 项目概述

- 产品名称（暂定）：zBlog
- 技术栈：Next.js（App Router）+ TypeScript + Tailwind CSS + shadcn/ui + GitHub + Vercel
- 核心目标：在安全、快速与 SEO 友好的前提下，让个人能够发布与维护博客内容，并提供必要的管理能力。
- MVP 边界（强约束）：MVP 仅交付公开博客站点 + Git 内容工作流；不建设管理后台、不建设**博客正文**内容写入 API、不建设用户权限系统。（**今日时事**见 §5.1.2：为只读资讯聚合，非站内可编辑内容，通过服务端抓取与短期缓存提供。）

## 2. 目标用户与使用场景

- 博客作者（单人）
  - 需要创建、编辑、发布文章（草稿/发布）
  - 上传配图并管理封面图
  - 管理分类与标签
  - 不涉及互动系统维护
- 访客（公开用户）
  - 浏览文章列表与详情页
  - 通过主导航 **「浏览」** 进入归档、分类索引、标签索引（及下级列表页）定位内容
  - 可通过主导航 **「今日时事」** 进入 **`/today-news`**，按时间线浏览多平台聚合资讯（外链跳转原文，见 §5.1.2）
  - 不提供评论能力；**RSS 订阅已启用**（`/rss.xml`），不集成第三方邮件订阅

## 3. 产品范围

### 3.1 MVP（建议优先做）

#### 公开站点

1. 首页/文章列表（分页或“更多加载”）
2. 文章详情页
   - SEO：`title/description`、OpenGraph（封面图/标题等）
3. 分类页、标签页，以及**分类索引页**（`/categories`）、**标签索引页**（`/tags`）
4. 归档（按时间）
5. 基础导航（见 **§5.1.1**）：**首页**、**浏览**（二级：归档 / 分类 / 标签）、**关于**、**今日时事**（`/today-news`）；辅助入口含**全站搜索**（Ctrl+K / ⌘K）、RSS、主题切换；窄屏为汇总菜单（含「浏览」子菜单与「今日时事」）
6. 站点索引（`sitemap.xml`、`robots.txt`）；**`/today-news` 纳入 sitemap**（建议 `changeFrequency` 高于静态页，如 `hourly`）

#### 内容维护（Git 工作流）
1. 文章内容：放在 `content/posts/*.md`（markdown + frontmatter）
2. 发布/下线：frontmatter 中使用 `draft: true`（或 `status: draft/published`），构建时只渲染已发布内容
3. 封面/配图：图片放在 `public/imgs/<postSlug>/...`；前端从文章 frontmatter 的 `coverImage` 获取封面，并在正文按 `/imgs/...` 引用配图
4. 分类/标签：由 frontmatter 提供（如 `categories: string[]`、`tags: string[]`），构建时生成对应页面

### 3.2 可选互动能力（当前实现）

- **站内搜索（全站）**：任意页面可通过导航「搜索」或 **Ctrl+K / ⌘K** 打开搜索；匹配范围包含标题、摘要、标签、分类（不区分大小写，空格分隔多关键词为 AND）。结果以对话框（shadcn `Dialog` + `Input`）展示并跳转文章详情。
- **RSS**：提供 `rss.xml` 供订阅（与第三方评论、邮件订阅服务无关）。
- **今日时事（只读聚合）**：独立页面 **`/today-news`**，客户端并行请求 **`GET /api/news?platform=<平台键>`** 拉取多源列表；服务端按平台短期内存缓存（建议约 **2 分钟**），仅供阅读参考；**不**将外链资讯写入 Git、**不**提供访客投稿或后台编辑。实现细节见 **§5.1.2**。

### 3.3 不在 MVP（后续再做）

- 多作者协作、复杂权限细分
- 点赞/关注/私信等社交功能
- 系列/专题归档（series）与系列内排序
- 多语言站点（i18n）

## 4. 发布流程与权限  

- 本 MVP 不做用户登录；所有内容维护通过 Git 工作流（`git push`）完成
- `Public`：只读页面（文章发布状态由 frontmatter 决定）；**今日时事**为只读聚合页，不扩展为访客可写内容
- 不启用评论；**不集成第三方评论与邮件 Newsletter**；**站点 RSS（`/rss.xml`）已启用**，通过标准阅读器订阅
- 发布链路（必须）：`本地修改 markdown -> 提交 PR -> CI 校验通过 -> 合并主分支 -> Vercel 自动部署`
- 失败处理（必须）：
  - CI 失败：禁止合并，按日志修复后重新触发
  - 生产构建失败：保留上一版本线上可用版本，不手动覆盖发布
  - 内容错误回滚：通过 revert 对应提交并重新部署
- 分支策略（建议）：`main` 仅接收通过 CI 的合并；内容更新优先走 PR，避免直接推送主分支

## 5. 功能需求（按模块）

### 5.1 公开站点

- 页面结构
  - 导航栏：展示站点 Logo/名称；**主导航与激活态规则见 §5.1.1**；**全站搜索入口**（图标按钮，打开搜索对话框；快捷键 **Ctrl+K / ⌘K**）；**RSS** 图标链至 `/rss.xml`（新标签页打开）；**主题切换**（浅色 / 深色 / 跟随系统，记忆用户偏好）；**今日时事**入口链至 **`/today-news`**
- 页脚（可选）：展示作者信息与社交链接（GitHub 等）

#### 5.1.1 导航栏（信息架构与交互）

- **一级导航（桌面端，横向）**
  - **首页**：链至 `/`；仅当路径为首页时高亮。
  - **浏览**：一级名称固定为 **「浏览」**（表示按不同维度查看站内文章）；点击展开 **下拉菜单（`DropdownMenu`）**，二级入口为：
    - **归档** → `/archive`
    - **分类** → `/categories`（分类索引页）
    - **标签** → `/tags`（标签索引页）
  - **关于**：链至 `/about`；路径为 `/about` 时高亮。
  - **今日时事**：链至 **`/today-news`**；路径为 **`/today-news` 或其子路径**（若日后扩展）时高亮；**不参与**「浏览」分组的激活态规则。
- **激活态（当前位置）**
  - 当路径为 `/archive`，或 **`/categories` 及其子路径**（如 `/categories/某分类`），或 **`/tags` 及其子路径**（如 `/tags/某标签`）时，**「浏览」一级按钮**与下拉内**对应二级项**同时呈现激活样式（便于用户识别所处分组）。
  - 首页、关于页、今日时事页规则同上：**各自独立高亮**，不与「浏览」混用。
- **辅助操作（与主导航并列）**
  - **搜索**：打开全站搜索对话框；支持 **Ctrl+K（Windows/Linux）** 与 **⌘K（macOS）**；对话框内 `Escape` 关闭；路由切换后关闭并清空搜索词。
  - **RSS / 主题**：行为见上文页面结构。
- **移动端（窄屏）**
  - 主导航收入 **菜单按钮**；列表项与桌面信息等价：**首页**、**浏览**（**子菜单**展开后为归档 / 分类 / 标签）、**关于**、**今日时事**、**RSS 订阅**。
  - 搜索与主题切换仍以 **图标按钮** 展示在顶栏（不藏入菜单），保证一键可达。
- **可访问性（建议验收）**
  - 「浏览」触发器具备清晰 **aria-label**（说明内含归档、分类、标签）；可键盘操作下拉/子菜单；聚焦环可见（与 shadcn 默认交互一致）。
  - 首页布局：在同一布局容器内展示导航栏 + 主内容区；不同页面切换仅替换主内容区
- 文章列表页（文件列表页）
  - 必填字段（建议）：标题、slug、发布时间、摘要（可选）、封面图（可选）、分类/标签（可选）
  - 展示形态：文章卡片（标题、摘要、封面图可选、标签可选、发布时间、阅读时长/字数可选）
  - 支持筛选：分类、标签
- 文章详情页
  - 渲染 markdown（MVP 建议存储 markdown 原文）
  - 文章头部：标题、（可选）作者、发布时间、（可选）封面图
  - 正文区域：markdown 内容渲染（代码块高亮与“复制代码”按钮建议开启）
  - 目录（可选：根据标题层级生成）
  - 文章底部（可选）：分类/标签、上一篇/下一篇
- 关于/联系页
  - 支持 markdown 或简单富文本
- 404 页面
  - 当文章 slug 不存在或内容被标记为 draft 时，展示友好的 `not-found` 页面，并提供返回首页/归档入口（可选站内搜索入口）
- 站内搜索
  - 已实现：**全站**对话框搜索；范围含标题、摘要、标签、分类；**Ctrl+K / ⌘K** 唤起；构建期文章列表注入布局供客户端筛选（与文章发布同步）

#### 5.1.2 今日时事（资讯聚合页）

- **定位**：与博客 Git 内容相互独立；页面 **SEO** 提供 `title` / `description` / OpenGraph；**sitemap** 包含 `/today-news`。
- **实现渊源**：服务端聚合与各平台抓取/解析相关代码，系在开源项目 [**what-happen**](https://github.com/LYX9527/what-happen)（MIT）的基础上**阅读、重构并适配**至本仓库（Next.js Route Handlers、`lib/news-happen/`、`/api/news` 等）。原项目为 [Nuxt 前端 + 独立后端 API 的资讯聚合形态](https://github.com/LYX9527/what-happen)，与本站技术栈、目录结构及部署方式不同，**并非**原仓库的直接 fork 一键迁移；平台键与分组可与上游概念对齐，实现以本仓库为准。
- **路由**：`GET /today-news`（静态壳 + 客户端拉取）；`GET /api/news?platform=<string>`（必选 `platform`，返回 `{ code, msg, data }` 与项目内既有约定一致）；`GET /api/platforms`（平台分组元数据，可选与开源 **what-happen** 配置对齐）。
- **交互（建议）**：按时间分组的**可折叠时间线**；**分类筛选**（如：全部 / 科技 / 社会 / 财经 / 汽车，与平台映射一致）；**刷新**并行请求多平台；列表项点击 **新标签页**打开原文 URL。
- **缓存与失败**：服务端按 `platform` 短期缓存，避免频繁打源站；单源失败时保留该源上次成功数据（若实现）并允许重试，**不**阻断整页。
- **UI**：与站点统一使用 **shadcn/ui + Tailwind**；可访问性：折叠区块可用按钮触发、焦点可见；**不使用 emoji 作为界面图标**（图标集与站点一致，如 Lucide）。
- **合规说明**：聚合结果版权归原作者与来源站点；页面应提示「外链只读、版权归属来源」类文案（措辞可迭代）。

### 5.2 内容维护（Git）

- 编辑文章：在 `content/posts/*.md` 修改 markdown 与 frontmatter
- 发布/下线：frontmatter 使用 `draft: true/false`（或 `status: draft/published`），构建时只渲染已发布内容
- 封面/配图：替换 `public/imgs/<postSlug>/...` 中的图片文件，并保持 `coverImage` 与正文引用路径一致
- 分类/标签：由 frontmatter 提供（如 `categories/tags`），用于生成对应页面

### 5.3 互动

- 评论：不启用
- **RSS**：启用（`/rss.xml`）
- 邮件/第三方 Newsletter：不启用

## 6. 数据与内容约束

- 文章内容：MVP 建议 `markdown`
- slug 规范：经 slug 算法规范化；**未提供 `slug` 时由 `title` 生成**，若结果为空则回退为文件名；提供 `slug` 时使用显式值；构建期校验唯一性
- frontmatter（文章元数据）建议字段：`title`、`date`、`summary`（可选）、`coverImage`、`tags`/`categories`（可选）、`series`/`seriesOrder`（可选）、`draft`（或 `status`）
- 安全：对 markdown 内容做消毒，避免 XSS（对 HTML/危险链接做限制）

### 6.1 frontmatter 强约束（用于工程验收）

- 必填字段：
  - `title: string`（非空，长度建议 <= 120）
  - `date: string`（ISO 日期，示例 `2026-03-27`）
- 选填字段：
  - `slug: string`（未提供则由 **`title`** 按站点 slug 规则生成，空则回退文件名；必须全局唯一）
  - `summary: string`（长度建议 <= 200）
  - `coverImage: string`（必须以 `/imgs/` 开头）
  - `tags: string[]`
  - `categories: string[]`
  - `series: string`
  - `seriesOrder: number`
  - `draft: boolean`（默认 `false`）
- 互斥约束：
  - 若使用 `draft`，则不再使用 `status`
  - 若使用 `status`，仅允许 `draft | published`
- 构建失败条件（必须阻断部署）：
  - slug 冲突
  - 必填字段缺失或类型不合法
  - `coverImage` 非 `/imgs/` 路径（当字段存在时）

## 7. 非功能性需求

- 性能：列表与详情页首屏加载快；图片使用优化策略
- SEO：每篇文章独立 meta 与 OpenGraph
- 可维护性：类型安全、统一数据访问层、组件化架构
- 安全：安全 markdown 渲染（防 XSS）+ 仅公开的静态图片资源；今日时事接口为**服务端外向请求**，需关注超时、频率与异常处理，**禁止**将不可信 HTML 直接注入页面（仅展示受控字段如标题、链接）
- 样式设计
  - 主题配色方案：基于 shadcn/ui 的 CSS 变量体系设置 `primary/secondary/background/foreground` 等配色，并保持前后一致
  - 主题切换（可选但建议）：支持深色/浅色并记住用户偏好（例如 localStorage）
  - 响应式适配：移动端优先排版（合适的容器宽度、字体与间距跟随断点 `sm/md/lg` 调整），保证导航栏在窄屏可用
- 部署上线
  - 代码托管：GitHub
  - 部署平台：Vercel（从 GitHub 自动构建与部署）
- 环境变量配置（可选）：站点基础 URL（用于生成 sitemap/canonical 等），例如 `SITE_URL`

### 7.1 CI/CD 与工程门禁（必须）

- CI 必跑项：
  - `lint`（ESLint）
  - `type-check`（TypeScript）
  - `build`（Next.js 生产构建）
  - 内容校验（frontmatter schema + slug 唯一性）
- 合并门禁：以上校验全部通过才允许合并到 `main`
- 部署门禁：仅从 `main` 触发生产部署；PR 分支只允许预览部署

## 8. 质量标准与成功指标

- SEO 指标
  - 文章页面正确生成 `title/description/OpenGraph`
- 体验指标
  - 新建/编辑/发布流程顺畅，错误可解释
- 工程指标
  - 关键页面无明显运行报错
- 互动指标：RSS、站内搜索与 **今日时事**（页面可打开、刷新可拉到数据、外链可跳转）可作为体验检查项（无强制量化 KPI；第三方源可用性不设 SLA）

### 8.1 可量化验收标准（DoD）

- 性能（生产环境，至少抽样首页与1篇详情页）：
  - Lighthouse Performance >= 85
  - Lighthouse SEO >= 90
- SEO：
  - 文章详情页必须包含 `title`、`description`、`canonical`、`og:title`、`og:description`、`og:image`
  - 必须提供 `sitemap.xml` 与 `robots.txt`
- 正确性：
  - `draft` 文章不可在列表、详情、sitemap 出现
  - slug 冲突时构建必须失败
- 可运维性：
  - CI 失败日志可定位到具体文件与字段
  - 回滚操作可通过单次 `git revert` 完成并恢复线上可用

## 9. 我需要你确认的关键选项（用于进一步落地开发清单）

1. 文章内容：使用 `markdown`（已确定）
2. 定时发布 `scheduled`：不启用（已确定）
3. 评论：不启用
4. **RSS**：**启用**（标准 `rss.xml`）；第三方邮件订阅与评论仍不启用
5. 后台登录：MVP 不需要（文章通过 `git push -> github -> vercel` 自动渲染访问；后台仅用于可选模块）
6. **今日时事**：作为可选能力已集成（§5.1.2）；不向访客开放「发布资讯」或修改源站内容

## 10. 任务清单（按里程碑，可直接开工）

说明：以下默认文章正文使用 `markdown`。`scheduled` 不做；评论不启用；**RSS 启用**；第三方邮件订阅不启用。

### M0：项目骨架与基础工程
1. 初始化项目工程：创建 Next.js 项目（TypeScript、App Router、Tailwind），并将项目名称/标题统一为 `zBlog`。
2. 接入样式体系：完成 Tailwind 配置，并在根布局完成 `shadcn/ui` 组件的样式来源与默认主题（深色/浅色切换可延后）。
3. 安装并配置 `shadcn/ui` 组件：至少准备 `Button`、`Card`、`Input`、`Textarea`、`Badge`、`Separator`、`DropdownMenu`、`Dialog`、`Select` 等基础组件。
4. 创建基础布局与全局 UI：实现 `app/layout.tsx`（全局容器、全局样式、页脚可选）、实现站点 `Navbar`（**首页 +「浏览」下拉（归档/分类/标签）+ 关于 + 今日时事**，以及搜索 / RSS / 主题；移动端菜单与子菜单样式与 §5.1.1 一致）。
5. 实现基础主题与响应式容器：定义全局容器宽度、字体与间距；保证移动端导航栏可用（按钮可点击、列表可滚动不遮挡）。
6. 内容解析层搭建：实现 `lib/content/posts.ts` 读取 `content/posts/*.md`，解析 frontmatter 与 markdown，产出文章列表/文章详情所需的数据（slug、封面 coverImage、tags/categories、时间等）。
7. 构建期一致性校验：校验 slug 唯一性、frontmatter 字段格式、draft 过滤逻辑；可选校验 coverImage 引用路径存在性。
8. 静态图片目录准备（必须）：确认 `public/imgs/` 作为图片托管目录，并约定图片组织方式（建议按文章 slug 分目录，例如 `public/imgs/<postSlug>/...`）。
9. 站点索引数据准备（构建期）：复用文章解析结果生成 `sitemap.xml` 所需参数（可选）。
10. 验证本地端到端：至少完成“文章列表页与文章详情页正常渲染（含封面 coverImage 与正文图片）”的闭环验证。

### M1：公开站点（首页/列表/详情/导航/分类标签/归档）
1. 首页与主布局对接：实现首页路由 `/`，把文章列表渲染进主内容区，并复用根布局的 `Navbar`。
2. 文章列表页（文件列表页）：实现文章卡片列表（标题、摘要、封面图可选、发布时间、分类/标签可选）；封面图来源为文章 frontmatter 里的图片路径（建议为 `public/imgs/...` 的绝对可访问路径，如 `/imgs/<postSlug>/cover.png`）。
3. 文章详情页：实现 `/posts/[slug]`，渲染文章头部（标题/发布时间/封面图可选，封面图来源同上）；正文 markdown 渲染时图片引用同样使用 `/imgs/...` 可访问路径。
4. 分类页与标签页：实现 `/categories/[slug]`、`/tags/[slug]`，页面展示同样的卡片列表，并复用筛选组件样式；实现 **`/categories`、`/tags` 索引页**（分类/标签云或列表 + 计数，导航可直达）。
5. 归档页：实现 `/archive`，按时间维度展示文章列表（至少按年份/月份分组可选）。
6. 关于页：实现 `/about`，支持 markdown/富文本展示（若以后要管理，也按后台文章类型扩展）。
7. 站点 SEO：实现文章详情页 `metadata`（title/description）与 OpenGraph（封面图/标题等），并在列表页/归档页给出基础 meta。
8. 文章安全渲染：实现并固化 markdown 允许的标签/链接规则，禁止危险 HTML 与协议，确保渲染结果一致且可控；同时支持代码块高亮与“复制代码”按钮（建议开启）。
9. 数据访问函数落地：在 `lib/content/posts.ts`（或你选择的目录）实现例如 `getPublishedPosts(...)`、`getPostBySlug(slug)`、`getPublishedPostSlugs()`。
10. 首次性能优化：对列表页与详情页使用合适的缓存/重验证策略（例如发布后触发重验证；在无域名时也确保缓存不会导致“刚发布看不到”）。

### M2：可选交互（部分已实现）
说明：本 MVP 不需要用户登录或自建管理后台。
1. 评论：不实现
2. **RSS**：已实现（`rss.xml`）
3. **全站搜索**：已实现（对话框 + Ctrl/⌘+K）
4. **今日时事**：已实现（`/today-news` + `/api/news` + `/api/platforms`；需求见 §5.1.2）
5. 第三方邮件订阅：不实现

### M3：SEO 与缓存完善（可选但强烈建议）
1. 丰富结构化信息：为文章详情页补充更完整的 OpenGraph 字段（必要时补充 Twitter Card），并补充 `Article` JSON-LD（利于搜索引擎理解文章结构），对封面图尺寸/占位做兼容。
2. 缓存与重验证：完善发布后页面重验证策略（列表页、归档页、分类标签页、详情页），避免出现“某些页面更新延迟”。
3. 站点索引：实现 `sitemap.xml` 与（可选）`robots.txt`，提高搜索引擎收录概率。
4. 性能优化：对图片与 markdown 内容进行性能优化（例如分页加载、图片尺寸约束、关键渲染路径优化）。

### M4：增强功能（迭代）
1. 站内搜索：可扩展至独立 `/search` 路由、全文索引、高亮摘要等（当前为客户端对构建期列表筛选）。
2. RSS：已提供；若需 Atom、分类 feed 等可再立项。

## 11. 建议的路由/组件/数据访问函数清单（便于落地编码）

### 11.1 路由（App Router）
1. 公开站点：`/`（文章列表/首页）、`/posts/[slug]`（文章详情）、`/categories`（分类索引）、`/categories/[slug]`（分类下列表）、`/tags`（标签索引）、`/tags/[slug]`（标签下列表）、`/archive`（归档页）、`/about`（关于页）、`/today-news`（今日时事）、`/rss.xml`（RSS）
2. 只读 API（Node 运行时）：`/api/news`（查询参数 `platform`）、`/api/platforms`（平台列表 JSON）；**非**博客内容写入接口，见 §5.1.2

（如果你更倾向用路由分组 `app/(public)`、`app/(admin)`，则将上述路径映射到分组内对应的文件即可。）

### 11.2 组件（建议拆分）
1. `Navbar`：导航栏（**「浏览」分组**：下拉/子菜单内提供归档、分类索引、标签索引；**关于**、**今日时事**；**全站搜索**、**RSS**、**主题切换**；桌面与移动布局见 §5.1.1）
2. `SiteSearchDialog`：全站搜索对话框（与 `SiteSearchProvider` 配合）
3. `TodayNewsClient`（或等价命名）：今日时事页客户端时间线、筛选与刷新（见 §5.1.2）
4. `PostCard`：文章列表卡片
5. `PostFilters`：分类/标签筛选 UI
6. `PostDetailHeader`：文章详情页头部（标题/发布时间/封面图）
7. `MarkdownRenderer`：安全 markdown 渲染器（必须可控）
8. `Pagination`（可选）：分页或“更多加载”

### 11.3 数据访问函数（建议按文件组织）
1. `lib/content/posts.ts`：从 `content/posts/*.md` 读取并解析（frontmatter），提供 `getPublishedPosts(...)`、`getPostBySlug(slug)`、`getPublishedPostSlugs()`
2. `lib/content/tags.ts`（建议）：从已发布 posts 聚合出 tags 列表，并提供 `getTagBySlug(slug)`/筛选用数据
3. `lib/content/categories.ts`（可选）：从已发布 posts 聚合出 categories 列表，并提供分类页所需数据
4. `lib/content/searchIndex.ts`（可选）：构建期生成全文/标题搜索索引（供客户端搜索或服务端检索）
5. **今日时事（服务端抓取，与 Git 内容无关）**：例如 `lib/news-happen/`（各 `platform` 抓取实现、注册表、缓存工具）、`lib/today-news/`（时间线平台列表、分组与展示用纯函数）；路由处理器位于 `app/api/news`、`app/api/platforms`

### 11.4 静态图片目录（媒体）
1. 图片目录规划（必须）：使用 `public/imgs/` 托管图片，例如按文章 slug 分目录：`public/imgs/<postSlug>/cover.png`、`public/imgs/<postSlug>/images/<name>.png`。
2. 引用约定（必须）：markdown 和 frontmatter 中引用图片使用站点绝对路径（以 `/imgs/...` 开头），例如 `coverImage: "/imgs/<postSlug>/cover.png"` 或正文 `![alt](/imgs/<postSlug>/images/1.png)`。

## 12. 测试策略与最小测试矩阵（工程必备）

- 单元测试（内容层）：
  - `lib/content/posts.ts`：frontmatter 解析、slug 生成/冲突、draft 过滤
- 集成测试（路由层）：
  - `/`、`/posts/[slug]`、`/archive`、`/categories`、`/tags`、`/tags/[slug]`、`/categories/[slug]` 返回正确状态与关键内容
- 导航与搜索（手工或 E2E，建议发布前过一遍）：
  - 桌面：**浏览** 下拉可进入归档 / 分类 / 标签；处于 `/categories/...` 或 `/tags/...` 时 **浏览** 呈激活态；**今日时事** 可进入 `/today-news` 且当前页高亮正确
  - 移动：菜单内 **浏览** 子菜单可展开并跳转；**今日时事**、**RSS** 可达；顶栏搜索、主题仍可用
  - **Ctrl+K / ⌘K** 打开搜索，结果可进入文章并关闭对话框
- **今日时事（建议手工冒烟）**：
  - `/today-news` 首屏或刷新后有时间线数据（允许部分源失败）；点击条目新开原文
  - `GET /api/news?platform=<已注册平台>` 返回 `code: 200` 且 `data` 为数组（异常时为对应错误码，见实现）
- E2E 冒烟测试（发布前）：
  - 首页可打开 → 进入文章详情 → 返回列表 → 经「浏览」进入标签索引或分类索引 → 进入某一列表页
- 回归重点：
  - markdown 渲染安全（危险 HTML、`javascript:` 链接）
  - sitemap 在新增文章后可见且不包含 draft；**索引页** `/categories`、`/tags` 出现在 sitemap（若产品需要收录）；**`/today-news`** 出现在 sitemap（与 §3.1、§5.1.2 一致）

## 13. 文档维护说明

- 本文档以 **当前已交付行为** 为准迭代；实现变更（路由、导航分组、搜索形态、**今日时事** 与 API 等）应同步更新 **§5.1.1**、**§5.1.2**、**§11** 与 **§12**，避免与代码长期偏离。
- **命名约定**：一级分组固定文案为 **「浏览」**；若产品日后改名，需同步 i18n 规划（当前站点为中文 `zh-CN` 单一语言）。
- **实现与 §6.1 的差异**：若仓库中 `lib/content/posts.ts` 尚未接入 `coverImage` / `status` 等字段校验，**以 [FRONTMATTER.md](../FRONTMATTER.md) 与源码为准**；合并 PRD 与实现时，应同步更新本段与 FRONTMATTER。

### 13.1 仓库内文档索引（非文章正文）

本仓库 **Git 根目录即 Next.js 应用**（`git push` 仅包含本目录内容时，路径如下）。

| 文件 | 用途 |
|------|------|
| [README.md](../README.md) | 主入口：功能、脚本、快速开始、CI |
| [docs/产品需求文档（PRD）.md](./产品需求文档（PRD）.md) | 本文档：范围、验收、里程碑 |
| [docs/技术需求文档（TRD）.md](./技术需求文档（TRD）.md) | 架构、路由、安全、SEO 要点 |
| [docs/部署说明.md](./部署说明.md) | Vercel、环境变量、CI 与回滚 |
| [FRONTMATTER.md](../FRONTMATTER.md) | 文章 frontmatter 与校验一致说明 |
| [AGENTS.md](../AGENTS.md) / [CLAUDE.md](../CLAUDE.md) | 代理/AI 本地约定 |


