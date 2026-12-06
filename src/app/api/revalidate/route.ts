import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.nextUrl.searchParams.get("secret") !== secret) {
    return NextResponse.json({ success: false, message: "Invalid secret" }, { status: 401 });
  }
  const path = request.nextUrl.searchParams.get("path") ?? "/";
  revalidatePath(path);
  return NextResponse.json({ success: true, data: { path } });
}
