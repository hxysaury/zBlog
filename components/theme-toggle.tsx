"use client";

import { useSyncExternalStore } from "react";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const options = [
  { value: "light" as const, label: "浅色", Icon: SunIcon },
  { value: "dark" as const, label: "深色", Icon: MoonIcon },
  { value: "system" as const, label: "跟随系统", Icon: MonitorIcon },
];

function emptySubscribe() {
  return () => {};
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon-sm" disabled className="cursor-default opacity-40" aria-label="主题">
        <SunIcon className="size-4" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="选择主题"
            className="relative cursor-pointer text-muted-foreground hover:text-foreground"
          />
        }
      >
        <SunIcon className="size-4 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
        <MoonIcon className="absolute top-1/2 left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {options.map(({ value, label, Icon }) => (
          <DropdownMenuItem
            key={value}
            className="cursor-pointer justify-between gap-3"
            onClick={() => setTheme(value)}
          >
            <span className="flex items-center gap-2">
              <Icon className="size-4 text-muted-foreground" />
              {label}
            </span>
            <CheckIcon className={cn("size-4 shrink-0", theme !== value && "opacity-0")} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
