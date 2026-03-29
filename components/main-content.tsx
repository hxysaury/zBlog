"use client";

import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function MainContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isTodayNews = pathname.startsWith("/today-news");

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={cn(
        "flex-1 scroll-mt-20 outline-none",
        isTodayNews ? "w-full min-w-0 py-0" : "content-container py-8 sm:py-11",
      )}
    >
      {children}
    </main>
  );
}
