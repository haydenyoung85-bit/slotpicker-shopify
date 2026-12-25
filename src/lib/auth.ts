import { NextResponse } from "next/server";
import { DEMO_SHOP } from "./demo-data";
import { bearerToken, verifySessionToken } from "./session";
import { isDemoShop, resolveShop } from "./storage";

export function isDemoMode(): boolean {
  return !process.env.SHOPIFY_API_KEY || !process.env.SHOPIFY_API_SECRET;
}

export async function requireAdminShop(request: Request): Promise<
  | { shop: string; demo: boolean }
  | NextResponse
> {
  const url = new URL(request.url);
  const requestedShop = url.searchParams.get("shop");

  if (isDemoMode() || requestedShop === "demo" || requestedShop === DEMO_SHOP) {
    return { shop: resolveShop(requestedShop), demo: true };
  }

  const payload = verifySessionToken(
    bearerToken(request),
    process.env.SHOPIFY_API_SECRET,
    process.env.SHOPIFY_API_KEY,
  );
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return { shop: payload.shop, demo: false };
}

export function corsHeaders(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
  };
}

export function isDemoShopRequest(shop: string): boolean {
  return isDemoShop(shop);
}
