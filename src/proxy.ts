import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./lib/supabase/env";

/**
 * Next.js 16 Proxy convention (replaces deprecated middleware.ts).
 * Enforces authentication for all /portal/* routes except /portal/login.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const publicPortalPaths = new Set([
    "/portal/login",
    "/portal/auth/callback",
    "/portal/reset-password",
  ]);

  if (!pathname.startsWith("/portal") || publicPortalPaths.has(pathname)) {
    return NextResponse.next();
  }

  const env = getSupabaseEnv();
  if (!env) {
    const loginUrl = new URL("/portal/login", request.url);
    loginUrl.searchParams.set("setup", "1");
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/portal/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/portal/:path*"],
};
