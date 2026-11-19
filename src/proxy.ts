import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { SITE_GATE_COOKIE, siteGateToken, sitePassword } from "@/lib/site-gate";

function withNext(request: NextRequest, pathname: string) {
  const target = new URL(pathname, request.url);
  const next = request.nextUrl.pathname + request.nextUrl.search;
  if (next && next !== pathname) {
    target.searchParams.set("next", next);
  }
  return target;
}

export async function proxy(request: NextRequest) {
  const password = sitePassword();
  const { pathname } = request.nextUrl;

  if (password) {
    const expected = await siteGateToken(password);
    const provided = request.cookies.get(SITE_GATE_COOKIE)?.value;
    const isUnlock = pathname === "/unlock";
    if (provided !== expected && !isUnlock) {
      return NextResponse.redirect(withNext(request, "/unlock"));
    }
    if (provided === expected && isUnlock) {
      const next = request.nextUrl.searchParams.get("next") || "/";
      return NextResponse.redirect(new URL(next, request.url));
    }
  }

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media/).*)"],
};
