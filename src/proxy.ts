import { NextRequest, NextResponse } from "next/server";
import { getAuthSession, isAuthSessionCookieName } from "@/lib/server-session";

export async function proxy(request: NextRequest) {
  const protectedPaths = ["/account", "/dashboard"];
  const needsProtection = protectedPaths.some((path) => request.nextUrl.pathname.startsWith(path));
  if (!needsProtection) return NextResponse.next();

  const hasSessionCookie = request.cookies
    .getAll()
    .some((cookie) => isAuthSessionCookieName(cookie.name));

  const session = hasSessionCookie
    ? await getAuthSession(request.headers.get("cookie") ?? "")
    : null;
  if (!session?.user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/dashboard/:path*"],
};
