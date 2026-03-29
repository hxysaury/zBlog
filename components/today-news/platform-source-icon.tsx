"use client";

import { createElement } from "react";
import { Globe } from "lucide-react";

import { getPlatformSvgIcon } from "@/components/today-news/platform-svg-icons";
import { cn } from "@/lib/utils";

type PlatformSourceIconProps = {
  platformKey: string;
  /** 供 title 与语义说明 */
  label: string;
  className?: string;
};

/**
 * 与 what-happen-nuxt 一致：平台 logo 为仓库内联 SVG（见 platform-svg-icons），非接口拉取。
 * 无映射时回退 Globe。
 */
export function PlatformSourceIcon({ platformKey, label, className }: PlatformSourceIconProps) {
  const SvgIcon = getPlatformSvgIcon(platformKey);

  return (
    <span
      title={label}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg bg-background shadow-sm ring-1 ring-border/50",
        className,
      )}
    >
      {SvgIcon ? (
        createElement(SvgIcon, { className: "size-3.5" })
      ) : (
        <Globe className="size-3.5 text-muted-foreground" aria-hidden />
      )}
    </span>
  );
}
