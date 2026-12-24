import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function shopFromRequest(request: NextRequest): string | null {
  const shop = request.nextUrl.searchParams.get("shop");
  if (shop && /^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/.test(shop)) {
    return shop;
  }
  return null;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const shop = shopFromRequest(request);
  const isEmbeddedRoute =
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/auth");

  const response = NextResponse.next();

  if (isEmbeddedRoute && shop) {
    response.headers.set(
      "Content-Security-Policy",
      `frame-ancestors https://${shop} https://admin.shopify.com;`,
    );
  } else if (!isEmbeddedRoute) {
    response.headers.set("X-Frame-Options", "SAMEORIGIN");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|widget/).*)"],
};
