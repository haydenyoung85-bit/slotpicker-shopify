import { NextResponse } from "next/server";
import { DEMO_SHOP } from "./demo-data";
import { sessionTokenFromRequest, verifySessionToken } from "./session";
import { ensureOfflineAccessToken } from "./shopify";
import { isDemoShop, resolveShop } from "./storage";

export function isDemoMode(): boolean {
  return !process.env.SHOPIFY_API_KEY || !process.env.SHOPIFY_API_SECRET;
}

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json(
    { error: "Unauthorized" },
    {
      status: 401,
      headers: { "X-Shopify-Retry-Invalid-Session-Request": "1" },
    },
  );
}

export async function requireAdminShop(request: Request): Promise<
  | { shop: string; demo: boolean; sessionToken?: string }
  | NextResponse
> {
  const url = new URL(request.url);
  const requestedShop = url.searchParams.get("shop");

  if (isDemoMode() || requestedShop === "demo" || requestedShop === DEMO_SHOP) {
    return { shop: resolveShop(requestedShop), demo: true };
  }

  const sessionToken = sessionTokenFromRequest(request);
  const payload = verifySessionToken(
    sessionToken,
    process.env.SHOPIFY_API_SECRET,
    process.env.SHOPIFY_API_KEY,
  );
  if (!payload || !sessionToken) {
    return unauthorizedResponse();
  }

  if (requestedShop && requestedShop !== payload.shop && requestedShop !== "demo") {
    return unauthorizedResponse();
  }

  await ensureOfflineAccessToken(payload.shop, sessionToken);
  return { shop: payload.shop, demo: false, sessionToken };
}

export function corsHeaders(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
  };
}

export function isDemoShopRequest(shop: string): boolean {
  return isDemoShop(shop);
}
