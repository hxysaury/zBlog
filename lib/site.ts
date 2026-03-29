export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

/** 页脚展示用，可选 */
export const SITE_AUTHOR = process.env.SITE_AUTHOR?.trim() ?? "";

/** 页脚外链（如 GitHub 主页） */
export const SITE_GITHUB_URL = process.env.SITE_GITHUB_URL?.trim() ?? "";

// 文章通过 Git 流程发布，设置较短重验证窗口避免“发布后看不到”。
export const CONTENT_REVALIDATE_SECONDS = 300;
