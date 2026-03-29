import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const REVALIDATE_TOKEN = process.env.REVALIDATE_TOKEN;

export async function POST(request: NextRequest) {
  if (!REVALIDATE_TOKEN) {
    return NextResponse.json(
      { ok: false, message: "REVALIDATE_TOKEN 未配置" },
      { status: 500 },
    );
  }

  const providedToken = request.headers.get("x-revalidate-token");
  if (providedToken !== REVALIDATE_TOKEN) {
    return NextResponse.json({ ok: false, message: "鉴权失败" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { slug?: string };

  revalidatePath("/");
  revalidatePath("/archive");
  revalidatePath("/about");
  revalidatePath("/tags/[slug]", "page");
  revalidatePath("/categories/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");

  if (body.slug) {
    revalidatePath(`/posts/${body.slug}`);
  } else {
    revalidatePath("/posts/[slug]", "page");
  }

  return NextResponse.json({
    ok: true,
    message: body.slug
      ? `已触发重验证: /posts/${body.slug} + 列表页`
      : "已触发全站内容相关页面重验证",
  });
}
