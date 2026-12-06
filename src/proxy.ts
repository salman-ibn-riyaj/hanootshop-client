import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const protectedPaths = ["/account", "/dashboard"];
  const needsProtection = protectedPaths.some((path) => request.nextUrl.pathname.startsWith(path));
  if (!needsProtection) return NextResponse.next();

  const hasSession = request.cookies
    .getAll()
    .some((cookie) => cookie.name.includes("session_token") || cookie.name.includes("session"));

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/dashboard/:path*"],
};
