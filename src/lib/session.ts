import { createHmac, timingSafeEqual } from "crypto";
import type { SessionPayload } from "./types";

const COMPACT_JWT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const CLOCK_SKEW_SECONDS = 60;

function decodeSegment(segment: string): string {
  return Buffer.from(segment, "base64url").toString("utf8");
}

export function verifySessionToken(
  token: string | null | undefined,
  secret: string | undefined,
  apiKey: string | undefined,
): SessionPayload | null {
  if (!token || !secret || !apiKey) return null;
  if (!COMPACT_JWT.test(token)) return null;

  const [headerSegment, payloadSegment, signatureSegment] = token.split(".");
  let header: { alg?: string };
  let payload: {
    exp?: number;
    nbf?: number;
    aud?: string;
    iss?: string;
    dest?: string;
    sub?: string;
  };

  try {
    header = JSON.parse(decodeSegment(headerSegment)) as { alg?: string };
    payload = JSON.parse(decodeSegment(payloadSegment)) as typeof payload;
  } catch {
    return null;
  }

  if (header.alg !== "HS256") return null;

  const expected = createHmac("sha256", secret)
    .update(`${headerSegment}.${payloadSegment}`)
    .digest();
  const actual = Buffer.from(signatureSegment, "base64url");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp < now - CLOCK_SKEW_SECONDS) return null;
  if (!payload.nbf || payload.nbf > now + CLOCK_SKEW_SECONDS) return null;
  if (payload.aud !== apiKey) return null;
  if (!payload.dest || !payload.iss) return null;

  let destUrl: URL;
  try {
    destUrl = new URL(payload.dest);
  } catch {
    return null;
  }

  const destHost = destUrl.host;
  if (destUrl.protocol !== "https:") return null;
  if (payload.dest !== `https://${destHost}`) return null;
  if (payload.iss !== `https://${destHost}/admin`) return null;
  if (!destHost.endsWith(".myshopify.com")) return null;

  return { shop: destHost, dest: payload.dest, sub: payload.sub };
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

export function sessionTokenFromRequest(request: Request): string | null {
  const bearer = bearerToken(request);
  if (bearer) return bearer;
  const url = new URL(request.url);
  return url.searchParams.get("id_token");
}
