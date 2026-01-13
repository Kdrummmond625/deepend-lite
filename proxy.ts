import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // Only protect admin routes
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const adminToken = process.env.ADMIN_TOKEN;

  // If you forgot to set ADMIN_TOKEN, fail closed (no access)
  if (!adminToken) {
    const url = req.nextUrl.clone();
    url.pathname = "/end";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // ✅ Accept token from:
  // 1) URL (?token=...)
  // 2) Cookie (admin_token) so you don't need ?token in the address bar forever
  const urlToken = searchParams.get("token") || "";
  const cookieToken = req.cookies.get("admin_token")?.value || "";
  const token = urlToken || cookieToken;

  // If token is bad/missing, bounce
  if (token !== adminToken) {
    const url = req.nextUrl.clone();
    url.pathname = "/end";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // ✅ If token came from URL, set a cookie and clean the URL
  // so /admin/feedback works without ?token=... and you can refresh safely.
  if (urlToken && !cookieToken) {
    const res = NextResponse.redirect(new URL(pathname, req.url));
    res.cookies.set("admin_token", urlToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/admin",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
