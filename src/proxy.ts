import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy uses native cookie-only check (fast, edge-compatible).
 * This is an OPTIMISTIC redirect — the actual role/permission checks
 * happen in server layouts/pages via auth-helpers.ts where we can
 * make real DB queries safely.
 *
 * Route map:
 * /dashboard, /dashboard/* → requires auth (agent or admin)
 * /admin,     /admin/* → requires auth (admin only — enforced in layout)
 * /saved,     /enquiries   → requires auth (any role)
 * Everything else          → public
 */

// Routes that need ANY authenticated user
const AUTH_REQUIRED = ["/saved", "/enquiries", "/account"];

// Routes that need an agent or admin (role check done in layout)
const AGENT_REQUIRED = ["/dashboard"];

// Routes that need admin (role check done in layout)
const ADMIN_REQUIRED = ["/admin"];

// Auth pages — redirect TO /properties if already logged in
const AUTH_PAGES = ["/sign-in", "/sign-up", "/forgot-password"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Optimistic session check using Next.js native cookies
  // Checks both localhost and production (HTTPS) cookie names
  const sessionToken = 
    request.cookies.get("better-auth.session_token")?.value || 
    request.cookies.get("__Secure-better-auth.session_token")?.value;
    
  const hasSession = !!sessionToken;

  // ── Already logged in — don't show auth pages ──────────────────────────
  if (hasSession && AUTH_PAGES.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/properties", request.url));
  }

  // ── Protected routes — redirect to sign-in if no cookie ───────────────
  const needsAuth = [
    ...AUTH_REQUIRED,
    ...AGENT_REQUIRED,
    ...ADMIN_REQUIRED,
  ].some((p) => pathname.startsWith(p));

  if (needsAuth && !hasSession) {
    const url = new URL("/sign-in", request.url);
    // Preserves the page the user was trying to reach
    url.searchParams.set("callbackUrl", pathname); 
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (specifically api/auth internal routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - All image extensions
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

