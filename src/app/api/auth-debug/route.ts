import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/server-session";

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return new NextResponse(null, { status: 404 });
  }

  const session = await getAuthSession(request.headers.get("cookie") ?? "");
  return NextResponse.json({
    sessionPresent: Boolean(session?.user),
    role: session?.user?.role ?? null,
    cookieNames: request.cookies.getAll().map((cookie) => cookie.name),
  });
}
