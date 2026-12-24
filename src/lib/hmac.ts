import { createHmac, timingSafeEqual } from "crypto";

function safeEqual(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyWebhookHmac(
  rawBody: string | Buffer,
  hmacHeader: string | null | undefined,
  secret: string | undefined,
): boolean {
  if (!secret || !hmacHeader) return false;
  const digest = createHmac("sha256", secret).update(rawBody).digest("base64");
  const expected = Buffer.from(digest, "utf8");
  const actual = Buffer.from(hmacHeader, "utf8");
  return safeEqual(expected, actual);
}

export function verifyOAuthHmac(
  query: URLSearchParams,
  secret: string | undefined,
): boolean {
  if (!secret) return false;
  const hmac = query.get("hmac");
  if (!hmac) return false;

  const entries = [...query.entries()]
    .filter(([key]) => key !== "hmac" && key !== "signature")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  const digest = createHmac("sha256", secret).update(entries).digest("hex");
  const expected = Buffer.from(digest, "utf8");
  const actual = Buffer.from(hmac, "utf8");
  return safeEqual(expected, actual);
}

export function isValidShopDomain(shop: string | null | undefined): shop is string {
  return Boolean(shop && /^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/.test(shop));
}
