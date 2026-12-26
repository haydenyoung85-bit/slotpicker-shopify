import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function shopFromValue(value: string | null): string | null {
  if (value && /^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/.test(value)) {
    return value;
  }
  return null;
}

function isEmbeddedAdminLaunch(request: NextRequest): boolean {
  const shop = shopFromValue(request.nextUrl.searchParams.get("shop"));
  if (!shop) return false;
  return Boolean(
    request.nextUrl.searchParams.get("host") ||
      request.nextUrl.searchParams.get("embedded") === "1",
  );
}

function embeddedFrameAncestors(shop: string | null): string {
  if (shop) {
    return `frame-ancestors https://${shop} https://admin.shopify.com;`;
  }
  return "frame-ancestors https://admin.shopify.com;";
}

function applyCors(response: NextResponse) {
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const shop = shopFromValue(request.nextUrl.searchParams.get("shop"));
  const embeddedLaunch = isEmbeddedAdminLaunch(request);
  const isEmbeddedRoute =
    pathname === "/" ||
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/auth");
  const isStorefrontApi = pathname.startsWith("/api/storefront");

  const requestHeaders = new Headers(request.headers);
  if (embeddedLaunch || (pathname === "/app" && shop)) {
    requestHeaders.set("x-slotpicker-embedded", "1");
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.delete("X-Frame-Options");

  if (isStorefrontApi) {
    applyCors(response);
    return response;
  }

  if (isEmbeddedRoute && (shop || embeddedLaunch || pathname !== "/")) {
    response.headers.set(
      "Content-Security-Policy",
      embeddedFrameAncestors(shop),
    );
    return response;
  }

  if (pathname === "/" && !shop) {
    response.headers.set("Content-Security-Policy", "frame-ancestors 'none';");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|widget/).*)"],
};
