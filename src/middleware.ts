import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/*
// PREVIOUS IMPLEMENTATION (kept for fallback)
export async function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;

  const pathname = request.nextUrl.pathname;

  const publicPaths = ["/login", "/register", "/sign-up"];
  const isPublicPath = publicPaths.includes(pathname);

  if (isPublicPath && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
*/

// UPDATED IMPLEMENTATION
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass middleware for Next internals and public/static assets
  const isAssetRequest =
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/site.webmanifest" ||
    // Any file with an extension (images, fonts, css/js, maps, media, etc.)
    /\.(?:png|jpg|jpeg|webp|gif|svg|ico|txt|xml|json|css|js|map|woff|woff2|ttf|eot|mp4|mp3|wav|ogg)$/i.test(
      pathname
    );

  if (isAssetRequest) {
    return NextResponse.next();
  }

  const token = request.cookies.get("access_token")?.value;

  // Treat auth routes as public pages
  const publicPrefixes = [
    "/login",
    "/sign-up",
    "/appsumo/signup", // AppSumo signup
    "/password-reset",
  ];
  const isPublicPath = publicPrefixes.some((p) => pathname.startsWith(p));

  // If user is authenticated and visiting a public auth page, redirect to home
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // If route is protected and no token, redirect to login
  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on all non-API paths; asset routes are short-circuited above.
  matcher: ["/((?!api).*)"],
};
