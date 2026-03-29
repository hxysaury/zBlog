import { defaultSchema as rehypeDefaultSchema } from "rehype-sanitize";

export const MARKDOWN_ALLOWED_ELEMENTS = [
  "a",
  "p",
  "strong",
  "em",
  "mark",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "del",
  "input",
  "span",
] as const;

const allowedSchemes = ["http:", "https:", "mailto:"];

export function sanitizeUrl(url: string): string {
  if (url.startsWith("/")) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (allowedSchemes.includes(parsed.protocol)) {
      return url;
    }
  } catch {
    return "#";
  }
  return "#";
}

/**
 * rehype-sanitize schema:
 * - 用于替代 react-markdown 的 allowedElements（后者容易导致语法“解析了但渲染不出来”）
 * - 重点放行 GFM 常见节点（del / task list input / table / h5 h6）
 * - 同时放行 rehype-highlight 产生的 hljs-* class
 */
export function getRehypeSanitizeSchema() {
  // 注意：rehype-sanitize 只保留显式允许的节点/属性。
  // 这里在 defaultSchema 基础上做“增量允许”以减少误伤。
  const baseSchema = rehypeDefaultSchema;

  const attributes = baseSchema.attributes ?? {};
  const tagNames = baseSchema.tagNames ?? [];

  return {
    ...baseSchema,
    // 你的 Markdown 内容来自本地仓库（可信来源），我们需要稳定的 heading id 来支持目录/锚点跳转。
    // 默认的 rehype-sanitize 会对 id/name 前缀化（user-content-），会导致 href="#xxx" 与真实 id 不一致。
    // 这里禁用 clobber 相关改写，避免目录跳转失效。
    clobber: [],
    clobberPrefix: "",
    tagNames: Array.from(
      new Set([
        ...tagNames,
        "del",
        "input",
        "span",
        "mark",
        "table",
        "thead",
        "tbody",
        "tr",
        "th",
        "td",
      ]),
    ),
    attributes: {
      ...attributes,
      // 标题：必须保留 rehype-slug 生成的 id，否则目录锚点会“点了没反应”
      h1: [...(attributes.h1 ?? []), ["id"], ["className"]],
      h2: [...(attributes.h2 ?? []), ["id"], ["className"]],
      h3: [...(attributes.h3 ?? []), ["id"], ["className"]],
      h4: [...(attributes.h4 ?? []), ["id"], ["className"]],
      h5: [...(attributes.h5 ?? []), ["id"], ["className"]],
      h6: [...(attributes.h6 ?? []), ["id"], ["className"]],
      a: [
        ...(attributes.a ?? []),
        ["href"],
        ["title"],
        ["className"],
        ["rel"],
        ["target"],
      ],
      img: [
        ...(attributes.img ?? []),
        ["src"],
        ["alt"],
        ["title"],
        ["loading"],
        ["width"],
        ["height"],
      ],
      code: [
        ...(attributes.code ?? []),
        ["className", /^language-./],
      ],
      pre: [
        ...(attributes.pre ?? []),
        ["className"],
      ],
      span: [
        ...(attributes.span ?? []),
        ["className", /^hljs-/],
        ["className"],
      ],
      input: [
        ...(attributes.input ?? []),
        ["type"],
        ["checked"],
        ["disabled"],
        ["className"],
      ],
      table: [
        ...(attributes.table ?? []),
        ["className"],
      ],
      th: [
        ...(attributes.th ?? []),
        ["align"],
        ["colspan"],
        ["rowspan"],
      ],
      td: [
        ...(attributes.td ?? []),
        ["align"],
        ["colspan"],
        ["rowspan"],
      ],
      mark: [...(attributes.mark ?? []), ["className"]],
    },
  };
}
