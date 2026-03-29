import { NextResponse } from "next/server";

import platforms from "@/lib/news-happen/config/platforms.json";

export function GET() {
  return NextResponse.json({ code: 200, msg: "success", data: platforms });
}
