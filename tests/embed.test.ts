import { describe, expect, it } from "vitest";
import {
  embeddedFrameAncestors,
  isEmbeddedAdminLaunch,
  isInstallLaunch,
  shopFromValue,
  themeEmbedEditorUrl,
  widgetScriptUrl,
} from "../src/lib/embed";

describe("embedded admin launch detection", () => {
  it("accepts a valid myshopify domain", () => {
    expect(shopFromValue("slotpicker-test-store.myshopify.com")).toBe(
      "slotpicker-test-store.myshopify.com",
    );
    expect(shopFromValue("evil.example")).toBeNull();
  });

  it("treats Shopify Admin launches as embedded", () => {
    expect(
      isEmbeddedAdminLaunch({
        shop: "slotpicker-test-store.myshopify.com",
        host: "YWRtaW4uc2hvcGlmeS5jb20vc3RvcmUvc2xvdHBpY2tlci10ZXN0LXN0b3Jl",
        embedded: "1",
      }),
    ).toBe(true);
  });

  it("keeps the marketing homepage for a bare visit", () => {
    expect(isEmbeddedAdminLaunch({})).toBe(false);
    expect(isInstallLaunch({})).toBe(false);
  });

  it("detects the OAuth install bounce", () => {
    expect(
      isInstallLaunch({
        shop: "slotpicker-test-store.myshopify.com",
        hmac: "abc",
      }),
    ).toBe(true);
  });

  it("builds per-shop frame ancestors without wildcards", () => {
    expect(embeddedFrameAncestors("slotpicker-test-store.myshopify.com")).toBe(
      "frame-ancestors https://slotpicker-test-store.myshopify.com https://admin.shopify.com;",
    );
  });

  it("builds the storefront widget script URL", () => {
    expect(widgetScriptUrl("https://slotpicker-shopify.vercel.app/")).toBe(
      "https://slotpicker-shopify.vercel.app/widget/slotpicker.js",
    );
  });

  it("builds the Dawn app embed deep link", () => {
    expect(themeEmbedEditorUrl("slotpicker-test-store.myshopify.com", "abc123")).toContain(
      "activateAppId=abc123%2Fslotpicker-embed",
    );
  });
});
