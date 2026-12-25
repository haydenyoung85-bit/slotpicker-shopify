import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import { sessionTokenFromRequest, verifySessionToken } from "../src/lib/session";

const secret = "shpss_test_secret";
const apiKey = "test_api_key";
const shop = "slotpicker-test-store.myshopify.com";

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function sign(payload: Record<string, unknown>, overrides?: { secret?: string; alg?: string }): string {
  const header = encode({ alg: overrides?.alg ?? "HS256", typ: "JWT" });
  const body = encode(payload);
  const signature = createHmac("sha256", overrides?.secret ?? secret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${signature}`;
}

function validPayload(overrides?: Record<string, unknown>) {
  const now = Math.floor(Date.now() / 1000);
  return {
    iss: `https://${shop}/admin`,
    dest: `https://${shop}`,
    aud: apiKey,
    sub: "42",
    exp: now + 60,
    nbf: now - 5,
    iat: now - 5,
    ...overrides,
  };
}

describe("Shopify session token verification", () => {
  it("accepts a valid App Bridge ID token", () => {
    const payload = verifySessionToken(sign(validPayload()), secret, apiKey);
    expect(payload?.shop).toBe(shop);
    expect(payload?.dest).toBe(`https://${shop}`);
  });

  it("rejects a token signed with the wrong secret", () => {
    expect(verifySessionToken(sign(validPayload(), { secret: "other" }), secret, apiKey)).toBeNull();
  });

  it("rejects a mismatched audience", () => {
    expect(verifySessionToken(sign(validPayload({ aud: "other-key" })), secret, apiKey)).toBeNull();
  });

  it("rejects a dest that is not the shop origin", () => {
    expect(
      verifySessionToken(
        sign(validPayload({ dest: `https://${shop}/admin` })),
        secret,
        apiKey,
      ),
    ).toBeNull();
  });

  it("reads the ID token from Authorization or the id_token query parameter", () => {
    const token = sign(validPayload());
    const bearerRequest = new Request("https://slotpicker-shopify.vercel.app/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const queryRequest = new Request(
      `https://slotpicker-shopify.vercel.app/api/admin/dashboard?id_token=${token}`,
    );
    expect(sessionTokenFromRequest(bearerRequest)).toBe(token);
    expect(sessionTokenFromRequest(queryRequest)).toBe(token);
  });
});
