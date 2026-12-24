import { NextResponse } from "next/server";
import { corsHeaders } from "@/lib/auth";
import { getActivePlan } from "@/lib/shopify";
import { publicConfig } from "@/lib/slots";
import { getConfig, resolveShop } from "@/lib/storage";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const shop = resolveShop(url.searchParams.get("shop"));
  const config = await getConfig(shop);
  const plan = shop.includes("sweet-crust") || !process.env.SHOPIFY_API_KEY
    ? "growth"
    : await getActivePlan(shop);

  return NextResponse.json(publicConfig(config, plan), { headers: corsHeaders() });
}
