"use client";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TocItem } from "@/lib/content/posts";
import { cn } from "@/lib/utils";

type TocCardProps = {
  toc: TocItem[];
};

export function TocCard({ toc }: TocCardProps) {
  if (toc.length === 0) {
    return null;
  }

  return (
    <Card className="border-border/60 bg-muted/25 shadow-none">
      <CardHeader className="gap-0 pb-2">
        <CardTitle className="text-xs font-medium tracking-wide text-muted-foreground">目录</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1 text-sm">
          {toc.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "h-auto w-full justify-start px-2 py-1.5 text-left",
                  item.depth === 1 && "font-medium",
                  item.depth === 2 && "pl-4",
                  item.depth === 3 && "pl-6 text-muted-foreground",
                  item.depth === 4 && "pl-8 text-muted-foreground",
                  item.depth === 5 && "pl-10 text-muted-foreground",
                  item.depth === 6 && "pl-12 text-muted-foreground",
                )}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

