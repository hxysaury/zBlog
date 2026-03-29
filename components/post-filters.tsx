"use client";

import { useRouter } from "next/navigation";

import { FolderOpen, Tags } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CategoryCloud, TagCloud } from "@/components/tag-cloud";
import type { CategoryCloudItem, TagCloudItem } from "@/lib/content/posts";

type PostFiltersProps = {
  tags: string[];
  categoryCloud: CategoryCloudItem[];
  tagCloud: TagCloudItem[];
};

function SoftDivider() {
  return (
    <div
      className="h-px w-full bg-gradient-to-r from-transparent via-border/50 to-transparent"
      aria-hidden
    />
  );
}

export function PostFilters({ tags, categoryCloud, tagCloud }: PostFiltersProps) {
  const router = useRouter();

  return (
    <section
      aria-labelledby="home-filters-title"
      className={cn(
        "overflow-hidden rounded-2xl bg-card px-5 py-5 text-card-foreground sm:px-6 sm:py-6",
        "ring-1 ring-foreground/[0.05] dark:ring-foreground/[0.08]",
      )}
    >
      <div className="space-y-5">
        <h2
          id="home-filters-title"
          className="text-xs font-semibold tracking-wide text-muted-foreground"
        >
          筛选
        </h2>

        <div className="flex flex-col gap-2 sm:hidden">
          <Select
            onValueChange={(value) => {
              if (!value) {
                router.push("/");
                return;
              }
              router.push(`/categories/${value}`);
            }}
          >
            <SelectTrigger className="w-full border-border bg-background" size="default">
              <SelectValue placeholder="选择分类（可选）" />
            </SelectTrigger>
            <SelectContent align="start" className="w-[--anchor-width]">
              <SelectGroup>
                <SelectItem value="">全部</SelectItem>
                {categoryCloud.map(({ category }) => (
                  <SelectItem
                    key={category}
                    value={encodeURIComponent(category.toLowerCase())}
                  >
                    {category}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select
            onValueChange={(value) => {
              if (!value) {
                router.push("/");
                return;
              }
              router.push(`/tags/${value}`);
            }}
          >
            <SelectTrigger className="w-full border-border bg-background" size="default">
              <SelectValue placeholder="选择标签（可选）" />
            </SelectTrigger>
            <SelectContent align="start" className="w-[--anchor-width]">
              <SelectGroup>
                <SelectItem value="">全部</SelectItem>
                {tags.map((tag) => (
                  <SelectItem key={tag} value={encodeURIComponent(tag.toLowerCase())}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2.5">
          <h3 className="flex items-center gap-2 text-xs font-medium tracking-tight text-muted-foreground">
            <FolderOpen className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            分类
          </h3>
          <CategoryCloud items={categoryCloud} />
        </div>

        <SoftDivider />

        <div className="space-y-2.5">
          <h3 className="flex items-center gap-2 text-xs font-medium tracking-tight text-muted-foreground">
            <Tags className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            标签云
          </h3>
          <TagCloud items={tagCloud} />
        </div>
      </div>
    </section>
  );
}
