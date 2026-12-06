import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.nextUrl.searchParams.get("secret") !== secret) {
    return NextResponse.json({ success: false, message: "Invalid secret" }, { status: 401 });
  }
  const path = request.nextUrl.searchParams.get("path") ?? "/";
  const type = request.nextUrl.searchParams.get("type");
  if (type === "page" || type === "layout") revalidatePath(path, type);
  else revalidatePath(path);
  return NextResponse.json({ success: true, data: { path } });
}
