"use client";

import { useEffect, useState, type SVGProps } from "react";
import { ArrowDownToLine, ArrowUp, CheckIcon, Link2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const TOP_ANCHOR_ID = "article-top-anchor";
const END_ANCHOR_ID = "article-end-anchor";

function scrollToAnchor(id: string) {
  const el = document.getElementById(id);
  if (!el) {
    return;
  }
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

type ArticleScrollActionsProps = {
  articleUrl: string;
};

export function ArticleScrollActions({ articleUrl }: ArticleScrollActionsProps) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* ignore */
    }
  };

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=2&data=${encodeURIComponent(articleUrl)}`;

  const iconBtnBase =
    "size-11 shrink-0 cursor-pointer rounded-none border-0 transition-colors duration-200 focus-visible:z-10 focus-visible:ring-1 focus-visible:ring-ring/30 focus-visible:ring-offset-0";

  return (
    <div
      className={cn(
        "fixed z-30 flex flex-col items-end gap-2",
        "bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] sm:bottom-8 sm:right-6",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
        "transition-opacity duration-200",
      )}
    >
      {copied ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "pointer-events-none flex max-w-[min(calc(100vw-2rem),17rem)] items-center gap-2 rounded-xl border px-3 py-2.5 shadow-lg",
            "border-emerald-200/90 bg-emerald-50/95 text-emerald-950 backdrop-blur-sm",
            "dark:border-emerald-800/90 dark:bg-emerald-950/95 dark:text-emerald-50",
            "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200",
          )}
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-600/15 dark:bg-emerald-400/15">
            <CheckIcon className="size-4 text-emerald-700 dark:text-emerald-300" strokeWidth={2.25} aria-hidden />
          </span>
          <span className="text-left text-sm font-medium leading-snug">链接已复制</span>
        </div>
      ) : null}

      <div
        role="toolbar"
        aria-label="文章分享与快捷滚动"
        className="flex flex-col overflow-hidden rounded-2xl border border-border/45 bg-background/88 shadow-[0_2px_10px_rgba(15,23,42,0.05)] backdrop-blur-md dark:border-border/40 dark:bg-background/82 dark:shadow-[0_2px_14px_rgba(0,0,0,0.22)]"
      >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={copyLink}
        className={cn(
          iconBtnBase,
          "hover:bg-sky-500/14 dark:hover:bg-sky-400/18",
        )}
        aria-label={copied ? "链接已复制" : "复制文章链接"}
        title={copied ? "已复制" : "复制链接"}
      >
        {copied ? (
          <CheckIcon
            className="size-[1.125rem] text-emerald-600 dark:text-emerald-400"
            strokeWidth={2}
            aria-hidden
          />
        ) : (
          <Link2Icon
            className="size-[1.125rem] text-sky-600 dark:text-sky-400"
            strokeWidth={2}
            aria-hidden
          />
        )}
      </Button>
      <div className="h-px bg-border/35" aria-hidden />
      <Dialog>
        <DialogTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(iconBtnBase, "hover:bg-[#07C160]/12 dark:hover:bg-[#07C160]/18")}
              aria-label="微信分享"
              title="微信"
            />
          }
        >
          <WeChatGlyph className="size-[1.125rem] text-[#07C160]" aria-hidden />
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>分享到微信</DialogTitle>
            <DialogDescription>使用微信扫一扫，在手机上打开本文链接</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3">
            {/* 动态文章 URL 生成二维码，外链服务；不适合 next/image 固定域名优化 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSrc}
              width={180}
              height={180}
              alt=""
              className="rounded-lg border border-border/50 bg-white p-2"
              loading="lazy"
              decoding="async"
            />
            <p className="text-center text-xs text-muted-foreground">
              若在微信内打开本站，可直接转发会话或朋友圈
            </p>
          </div>
        </DialogContent>
      </Dialog>
      <div className="h-px bg-border/35" aria-hidden />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="返回文章顶部"
        title="返回顶部"
        className={cn(iconBtnBase, "hover:bg-violet-500/14 dark:hover:bg-violet-400/18")}
        onClick={() => scrollToAnchor(TOP_ANCHOR_ID)}
      >
        <ArrowUp
          className="size-[1.125rem] text-violet-600 dark:text-violet-400"
          strokeWidth={2}
          aria-hidden
        />
      </Button>
      <div className="h-px bg-border/35" aria-hidden />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="跳转到文末（上一篇 / 下一篇）"
        title="到文末"
        className={cn(iconBtnBase, "hover:bg-amber-500/14 dark:hover:bg-amber-400/18")}
        onClick={() => scrollToAnchor(END_ANCHOR_ID)}
      >
        <ArrowDownToLine
          className="size-[1.125rem] text-amber-600 dark:text-amber-400"
          strokeWidth={2}
          aria-hidden
        />
      </Button>
      </div>
    </div>
  );
}

/** Simple Icons — WeChat */
function WeChatGlyph({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z" />
    </svg>
  );
}
