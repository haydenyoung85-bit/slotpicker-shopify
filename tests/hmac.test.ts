import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import { verifyWebhookHmac } from "../src/lib/hmac";

describe("webhook HMAC verification", () => {
  const secret = "test-secret";
  const body = JSON.stringify({ id: 1001, name: "#1001" });

  it("accepts a valid signature", () => {
    const hmac = createHmac("sha256", secret).update(body).digest("base64");
    expect(verifyWebhookHmac(body, hmac, secret)).toBe(true);
  });

  it("rejects an invalid signature", () => {
    expect(verifyWebhookHmac(body, "not-valid", secret)).toBe(false);
  });

  it("rejects a missing signature", () => {
    expect(verifyWebhookHmac(body, null, secret)).toBe(false);
  });
});
