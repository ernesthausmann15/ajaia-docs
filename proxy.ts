import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

/**
 * Sends logged-out visitors of app pages to /login. (Next.js 16 renamed
 * middleware.ts to proxy.ts.) Logged-in visitors of /login are redirected by the
 * login page itself, after it checks the user still exists in the database.
 * API routes are not handled here: they return 401 from requireUser().
 */
export function proxy(req: NextRequest) {
  const loggedIn = verifySession(req.cookies.get(SESSION_COOKIE)?.value) !== null;
  const { pathname, search } = req.nextUrl;
  const onLogin = pathname === "/login";

  if (!loggedIn && !onLogin) {
    const url = new URL("/login", req.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
