import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/config";

/** Sends visitors without the demo session to the login page. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = request.cookies.has(COOKIE.session);
  if (pathname === "/login") return signedIn ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  if (signedIn) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "signedOut" }, { status: 401 });
  const to = new URL("/login", request.url);
  if (pathname !== "/") to.searchParams.set("next", pathname);
  return NextResponse.redirect(to);
}

export const config = {
  matcher: ["/((?!_next/|api/login|api/logout|brand/|photos/|icon.svg|robots.txt).*)"],
};
