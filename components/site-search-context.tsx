"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

import type { PostListItem } from "@/lib/content/posts";

type SiteSearchContextValue = {
  posts: PostListItem[];
  query: string;
  setQuery: (q: string) => void;
  dialogOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
};

const SiteSearchContext = createContext<SiteSearchContextValue | null>(null);

export function SiteSearchProvider({
  posts,
  children,
}: {
  posts: PostListItem[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setQuery("");
        setDialogOpen(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setDialogOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSearch = useCallback(() => setDialogOpen(true), []);
  const closeSearch = useCallback(() => {
    setDialogOpen(false);
    setQuery("");
  }, []);

  const value = useMemo(
    () => ({
      posts,
      query,
      setQuery,
      dialogOpen,
      openSearch,
      closeSearch,
    }),
    [posts, query, dialogOpen, openSearch, closeSearch],
  );

  return <SiteSearchContext.Provider value={value}>{children}</SiteSearchContext.Provider>;
}

export function useSiteSearch() {
  const ctx = useContext(SiteSearchContext);
  if (!ctx) {
    throw new Error("useSiteSearch 必须在 SiteSearchProvider 内使用");
  }
  return ctx;
}
