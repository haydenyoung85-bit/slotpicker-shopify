import { NextResponse } from "next/server";
import { isValidShopDomain, verifyOAuthHmac } from "@/lib/hmac";
import { ensureStorefrontWidget } from "@/lib/shopify";
import { setAccessToken } from "@/lib/storage";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("slotpicker_oauth_state="))
    ?.split("=")[1];

  if (!isValidShopDomain(shop) || !code || !state || !cookieState || state !== cookieState) {
    return NextResponse.json({ error: "Invalid OAuth callback" }, { status: 400 });
  }

  if (!verifyOAuthHmac(url.searchParams, process.env.SHOPIFY_API_SECRET)) {
    return NextResponse.json({ error: "HMAC validation failed" }, { status: 401 });
  }

  const apiKey = process.env.SHOPIFY_API_KEY;
  const apiSecret = process.env.SHOPIFY_API_SECRET;
  if (!apiKey || !apiSecret) {
    return NextResponse.json({ error: "Shopify credentials are not configured" }, { status: 500 });
  }

  const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: apiKey,
      client_secret: apiSecret,
      code,
    }),
  });

  if (!tokenResponse.ok) {
    return NextResponse.json({ error: "Token exchange failed" }, { status: 502 });
  }

  const tokenJson = (await tokenResponse.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    return NextResponse.json({ error: "Missing access token" }, { status: 502 });
  }

  await setAccessToken(shop, tokenJson.access_token);
  try {
    await ensureStorefrontWidget(shop);
  } catch {
    // Theme embed / dashboard repair can finish storefront setup if ScriptTag APIs are unavailable.
  }

  const host = url.searchParams.get("host") ?? "";
  const redirect = new URL("/app", process.env.SHOPIFY_APP_URL || url.origin);
  redirect.searchParams.set("shop", shop);
  if (host) redirect.searchParams.set("host", host);

  const response = NextResponse.redirect(redirect);
  response.cookies.set("slotpicker_oauth_state", "", { path: "/", maxAge: 0 });
  return response;
}
