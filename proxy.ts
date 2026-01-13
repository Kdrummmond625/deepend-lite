import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const ADMIN_COOKIE = "deepend_admin";

export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only guard admin UI + admin APIs
  const isAdminPath =
    pathname.startsWith("/admin") || pathname.startsWith("/api/admin");

  if (!isAdminPath) return NextResponse.next();

  // Always allow the unlock page + unlock API
  if (pathname === "/admin/unlock" || pathname === "/api/admin/unlock") {
    return NextResponse.next();
  }

  // Cookie check
  const unlocked = req.cookies.get(ADMIN_COOKIE)?.value === "1";
  if (!unlocked) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/unlock";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
