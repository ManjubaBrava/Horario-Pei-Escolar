import { NextResponse } from "next/server";
import { auth } from "@/infrastructure/auth/auth.edge";

const PUBLIC_ROUTES = ["/login"];

export default auth((req) => {
  const isPublicRoute =
    PUBLIC_ROUTES.includes(req.nextUrl.pathname) ||
    req.nextUrl.pathname.startsWith("/form/");
  const isLoggedIn = !!req.auth;

  if (!isLoggedIn && !isPublicRoute) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && PUBLIC_ROUTES.includes(req.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
