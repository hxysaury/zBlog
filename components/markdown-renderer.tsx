"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeSanitize from "rehype-sanitize";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

import { getRehypeSanitizeSchema, sanitizeUrl } from "@/lib/markdown-safety";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CheckIcon, ChevronDown, ChevronUp, CopyIcon } from "lucide-react";

type MarkdownRendererProps = {
  markdown: string;
  className?: string;
};

function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (typeof node === "object" && "props" in node) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return extractText((node as any).props?.children);
  }
  return "";
}

const CODE_COLLAPSE_MIN_LINES = 18;

function CodeBlock({ className, code }: { className?: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const rawCode = useMemo(() => code.replace(/\n$/, ""), [code]);
  const lineCount = useMemo(() => (rawCode ? rawCode.split("\n").length : 0), [rawCode]);
  const isLong = lineCount >= CODE_COLLAPSE_MIN_LINES;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="not-prose group/code relative my-5 overflow-hidden rounded-xl border border-zinc-700/55 bg-[#0b1120] shadow-[0_2px_10px_rgba(0,0,0,0.14)] dark:border-white/12 dark:bg-[#050810] dark:shadow-[0_2px_14px_rgba(0,0,0,0.38)]">
      <div
        className={cn(
          "relative",
          isLong && !expanded && "max-h-[min(22rem,56svh)] overflow-hidden",
        )}
      >
        <Button
          type="button"
          onClick={handleCopy}
          variant="ghost"
          size="icon-sm"
          className={cn(
            "absolute top-2.5 right-2.5 z-10 cursor-pointer border border-white/14 bg-[#0b1120]/90 text-zinc-300 shadow-[0_1px_4px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-all duration-200 hover:border-white/22 hover:bg-white/10 hover:text-white focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-white/35 dark:bg-[#050810]/90",
            "opacity-0 group-hover/code:opacity-100",
            "[@media(hover:none)]:opacity-100",
            copied && "opacity-100",
          )}
          aria-label={copied ? "已复制到剪贴板" : "复制代码"}
        >
          {copied ? (
            <CheckIcon className="size-3.5 text-emerald-400" strokeWidth={2} aria-hidden />
          ) : (
            <CopyIcon className="size-3.5" strokeWidth={2} aria-hidden />
          )}
        </Button>
        <pre className="markdown-code-block overflow-x-auto px-4 py-3.5 text-[0.8125rem] leading-relaxed">
          <code className={cn("hljs", className)}>{rawCode}</code>
        </pre>
        {isLong && !expanded ? (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/90 to-transparent dark:from-[#050810] dark:via-[#050810]/90"
            aria-hidden
          />
        ) : null}
      </div>
      {isLong ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-white/[0.09] bg-black/25 py-2.5 text-xs font-medium text-zinc-400 transition-colors duration-200 hover:bg-black/40 hover:text-zinc-100 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/20"
        >
          {expanded ? (
            <>
              收起代码
              <ChevronUp className="size-3.5" strokeWidth={2} aria-hidden />
            </>
          ) : (
            <>
              展开全部
              <span className="tabular-nums text-zinc-500">（{lineCount} 行）</span>
              <ChevronDown className="size-3.5" strokeWidth={2} aria-hidden />
            </>
          )}
        </button>
      ) : null}
    </div>
  );
}

type HastNode =
  | { type: "root"; children?: HastNode[] }
  | { type: "element"; tagName: string; properties?: Record<string, unknown>; children?: HastNode[] }
  | { type: "text"; value: string }
  | { type: string; [key: string]: unknown };

function rehypeMark() {
  const MARK_RE = /==([^=\n][\s\S]*?)==/g;

  const transformText = (value: string): HastNode[] | null => {
    MARK_RE.lastIndex = 0;
    if (!MARK_RE.test(value)) {
      return null;
    }
    MARK_RE.lastIndex = 0;

    const nodes: HastNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = MARK_RE.exec(value))) {
      const start = match.index;
      const end = start + match[0].length;
      if (start > lastIndex) {
        nodes.push({ type: "text", value: value.slice(lastIndex, start) });
      }
      nodes.push({
        type: "element",
        tagName: "mark",
        properties: {},
        children: [{ type: "text", value: match[1] }],
      });
      lastIndex = end;
    }
    if (lastIndex < value.length) {
      nodes.push({ type: "text", value: value.slice(lastIndex) });
    }
    return nodes;
  };

  const walk = (node: HastNode, insideCode: boolean) => {
    if (node.type === "element") {
      const nextInsideCode = insideCode || node.tagName === "code" || node.tagName === "pre";
      if (node.children) {
        node.children = (node.children as HastNode[]).flatMap((child: HastNode) => {
          if (child.type === "text" && !nextInsideCode) {
            return transformText(child.value as string) ?? [child];
          }
          walk(child, nextInsideCode);
          return [child];
        });
      }
      return;
    }

    if (node.type === "root" && node.children) {
      (node.children as HastNode[]).forEach((child: HastNode) => walk(child, insideCode));
    }
  };

  return (tree: HastNode) => {
    walk(tree, false);
  };
}

export function MarkdownRenderer({ markdown, className }: MarkdownRendererProps) {
  return (
    <article
      className={cn(
        "prose prose-neutral max-w-none leading-relaxed text-foreground dark:prose-invert prose-headings:scroll-mt-24 prose-headings:font-semibold prose-a:text-primary prose-a:no-underline prose-a:font-medium hover:prose-a:underline",
        className,
      )}
    >
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: "append", properties: { className: ["heading-anchor"] } }],
          rehypeHighlight,
          rehypeMark,
          [rehypeSanitize, getRehypeSanitizeSchema()],
        ]}
        components={{
          a: ({ href = "", children }) => (
            <a href={sanitizeUrl(href)} rel="noreferrer noopener" target="_blank">
              {children}
            </a>
          ),
          img: ({ src, alt = "" }) => {
            const imageSrc = typeof src === "string" ? src : "";
            if (!imageSrc.startsWith("/imgs/")) {
              return <span>不支持的图片路径</span>;
            }
            return (
              <span className="not-prose my-6 block">
                <Image
                  src={imageSrc}
                  alt={alt}
                  width={1200}
                  height={630}
                  className="h-auto w-full rounded-lg border object-cover"
                />
              </span>
            );
          },
          // 代码块：一定在 pre 层级渲染，避免把 block 元素塞进 <p> 导致 hydration 报错
          pre: ({ children }) => {
            const codeEl = Array.isArray(children) ? children[0] : children;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const className = (codeEl as any)?.props?.className as string | undefined;
            const code = extractText(codeEl);
            return <CodeBlock className={className} code={code} />;
          },
          // 行内代码：保持为 <code>，不要在这里渲染块级容器
          code({ inline, children, ...props }: { inline?: boolean } & React.ComponentProps<"code">) {
            if (!inline) {
              return <code {...props}>{children}</code>;
            }
            return (
              <code
                className={cn("rounded bg-muted px-1 py-0.5 text-[0.9em] text-foreground", props.className)}
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
