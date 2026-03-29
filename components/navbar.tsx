"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, MenuIcon, Rss, SearchIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSiteSearch } from "@/components/site-search-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteLogo } from "@/components/site-logo";

/** 顶栏主展示名（常用 ID 里最短、全站通用的中文名） */
const SITE_WORDMARK = "秋刀鱼";
/** 悬停 title，补充其他网名便于识别 */
const SITE_WORDMARK_TITLE = `${SITE_WORDMARK} ·  Saury`;

/** 归档、分类、标签归入「浏览」分组 */
const BROWSE_GROUP_LABEL = "浏览";

const browseItems = [
  { href: "/archive", label: "归档" },
  { href: "/categories", label: "分类" },
  { href: "/tags", label: "标签" },
] as const;

function isBrowseSectionActive(pathname: string) {
  return browseItems.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}

function isNavItemActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const { openSearch } = useSiteSearch();
  const browseActive = isBrowseSectionActive(pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="content-container flex flex-col gap-3 py-3">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            title={SITE_WORDMARK_TITLE}
            className="group/logo inline-flex shrink-0 items-center gap-2 text-foreground transition-colors duration-200 hover:text-primary"
          >
            <SiteLogo
              size={26}
              className="transition-transform duration-200 motion-safe:group-hover/logo:-translate-y-px"
            />
            <span className="text-[15px] font-semibold tracking-[0.02em] sm:text-[15.5px]">
              {SITE_WORDMARK}
            </span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-2">
            <nav className="hidden min-w-0 items-center gap-0.5 sm:flex" aria-label="主导航">
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/" />}
                className={cn(
                  "rounded-md text-muted-foreground transition-colors duration-200",
                  pathname === "/" && "bg-muted/80 text-foreground",
                  pathname !== "/" && "hover:bg-muted/60 hover:text-foreground",
                )}
              >
                首页
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "cursor-pointer gap-0.5 rounded-md transition-colors duration-200",
                        browseActive
                          ? "bg-muted/80 text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                      aria-label={`${BROWSE_GROUP_LABEL}：归档、分类、标签`}
                    />
                  }
                >
                  {BROWSE_GROUP_LABEL}
                  <ChevronDown className="size-3.5 shrink-0 opacity-70" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-36">
                  {browseItems.map((item) => {
                    const active = isNavItemActive(pathname, item.href);
                    return (
                      <DropdownMenuItem
                        key={item.href}
                        render={<Link href={item.href} className="cursor-pointer" />}
                        className={cn(
                          "cursor-pointer transition-colors duration-200",
                          active && "bg-muted/80 text-foreground",
                        )}
                      >
                        {item.label}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/about" />}
                className={cn(
                  "rounded-md text-muted-foreground transition-colors duration-200",
                  isNavItemActive(pathname, "/about") && "bg-muted/80 text-foreground",
                  !isNavItemActive(pathname, "/about") && "hover:bg-muted/60 hover:text-foreground",
                )}
              >
                关于
              </Button>

              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/today-news" />}
                className={cn(
                  "rounded-md text-muted-foreground transition-colors duration-200",
                  isNavItemActive(pathname, "/today-news") && "bg-muted/80 text-foreground",
                  !isNavItemActive(pathname, "/today-news") && "hover:bg-muted/60 hover:text-foreground",
                )}
              >
                今日时事
              </Button>
            </nav>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="搜索（Ctrl+K 或 ⌘K）"
              title="搜索（Ctrl+K / ⌘K）"
              className="cursor-pointer"
              onClick={openSearch}
            >
              <SearchIcon className="size-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon-sm"
              nativeButton={false}
              render={
                <Link
                  href="/rss.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="RSS 订阅"
                  className="cursor-pointer text-muted-foreground transition-colors duration-200 hover:text-foreground"
                />
              }
              aria-label="RSS 订阅"
            >
              <Rss className="size-4" strokeWidth={2} />
            </Button>

            <ThemeToggle />
            <div className="sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="outline" size="icon-sm" aria-label="打开导航" className="cursor-pointer" />
                  }
                >
                  <MenuIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    render={<Link href="/" className="cursor-pointer" />}
                    className={cn(
                      "cursor-pointer transition-colors duration-200",
                      pathname === "/" && "bg-muted/80 text-foreground",
                    )}
                  >
                    首页
                  </DropdownMenuItem>

                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger
                      aria-label={`${BROWSE_GROUP_LABEL}：归档、分类、标签`}
                      className={cn(
                        "cursor-pointer transition-colors duration-200",
                        browseActive && "bg-muted/80 text-foreground",
                      )}
                    >
                      {BROWSE_GROUP_LABEL}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent
                      side="left"
                      alignOffset={4}
                      className="min-w-36"
                    >
                      {browseItems.map((item) => {
                        const active = isNavItemActive(pathname, item.href);
                        return (
                          <DropdownMenuItem
                            key={item.href}
                            render={<Link href={item.href} className="cursor-pointer" />}
                            className={cn(
                              "cursor-pointer transition-colors duration-200",
                              active && "bg-muted/80 text-foreground",
                            )}
                          >
                            {item.label}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  <DropdownMenuItem
                    render={<Link href="/about" className="cursor-pointer" />}
                    className={cn(
                      "cursor-pointer transition-colors duration-200",
                      isNavItemActive(pathname, "/about") && "bg-muted/80 text-foreground",
                    )}
                  >
                    关于
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    render={<Link href="/today-news" className="cursor-pointer" />}
                    className={cn(
                      "cursor-pointer transition-colors duration-200",
                      isNavItemActive(pathname, "/today-news") && "bg-muted/80 text-foreground",
                    )}
                  >
                    今日时事
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    render={
                      <Link href="/rss.xml" target="_blank" rel="noopener noreferrer" className="cursor-pointer" />
                    }
                  >
                    RSS 订阅
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
