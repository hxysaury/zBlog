import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="flex min-h-[40vh] flex-col items-center justify-center gap-5 text-center">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">页面未找到</h2>
      <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">
        文章不存在，或当前内容尚未发布。
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button nativeButton={false} render={<Link href="/" />} size="sm" className="cursor-pointer">
          返回首页
        </Button>
        <Button nativeButton={false} render={<Link href="/archive" />} variant="outline" size="sm" className="cursor-pointer">
          查看归档
        </Button>
      </div>
    </section>
  );
}
