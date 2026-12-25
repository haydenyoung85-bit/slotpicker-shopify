import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { isValidShopDomain } from "@/lib/hmac";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");
  if (!isValidShopDomain(shop)) {
    return NextResponse.json({ error: "Invalid shop domain" }, { status: 400 });
  }

  const apiKey = process.env.SHOPIFY_API_KEY;
  const appUrl = process.env.SHOPIFY_APP_URL || url.origin;
  if (!apiKey) {
    return NextResponse.redirect(new URL("/demo", url.origin));
  }

  const state = randomBytes(16).toString("hex");
  const redirectUri = `${appUrl}/api/auth/callback`;
  const scopes =
    process.env.SHOPIFY_SCOPES ||
    "read_orders,write_orders,read_locations,read_script_tags,write_script_tags";
  const installUrl = new URL(`https://${shop}/admin/oauth/authorize`);
  installUrl.searchParams.set("client_id", apiKey);
  installUrl.searchParams.set("scope", scopes);
  installUrl.searchParams.set("redirect_uri", redirectUri);
  installUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(installUrl);
  response.cookies.set("slotpicker_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return response;
}
