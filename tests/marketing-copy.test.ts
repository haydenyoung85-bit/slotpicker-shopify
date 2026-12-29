import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");

const marketingFiles = [
  "src/app/page.tsx",
  "src/app/layout.tsx",
  "src/app/zapiet-alternative/page.tsx",
  "src/app/bird-alternative/page.tsx",
  "src/app/shopify-bakery-pickup/page.tsx",
  "src/app/shopify-florist-delivery/page.tsx",
  "src/app/shopify-meal-prep-delivery/page.tsx",
  "src/app/shopify-local-pickup-date-picker/page.tsx",
  "src/app/shopify-delivery-time-slot/page.tsx",
  "src/app/shopify-pickup-scheduling/page.tsx",
  "src/app/support/page.tsx",
  "src/app/demo/page.tsx",
  "src/app/privacy/page.tsx",
  "src/app/terms/page.tsx",
  "src/components/SiteHeader.tsx",
  "src/components/MerchantDashboard.tsx",
  "src/components/WaitlistCta.tsx",
  "src/components/WaitlistForm.tsx",
  "src/app/internal/stats/page.tsx",
  "docs/app-store-listing.md",
  "README.md",
];

function read(relativePath: string) {
  return readFileSync(resolve(root, relativePath), "utf8");
}

describe("marketing copy", () => {
  it("never mentions a $0 or free-forever SlotPicker plan", () => {
    for (const file of marketingFiles) {
      const text = read(file);
      expect(text, file).not.toMatch(/\$0(?:\.00)?\b/);
      expect(text, file).not.toMatch(/free forever/i);
      expect(text, file).not.toMatch(/forever-free/i);
    }
  });

  it("keeps the 14-day trial and paid plan prices on the public pages", () => {
    const home = read("src/app/page.tsx");
    const bird = read("src/app/bird-alternative/page.tsx");
    const bakery = read("src/app/shopify-bakery-pickup/page.tsx");
    const florist = read("src/app/shopify-florist-delivery/page.tsx");
    const mealPrep = read("src/app/shopify-meal-prep-delivery/page.tsx");
    const pickupDate = read("src/app/shopify-local-pickup-date-picker/page.tsx");
    const deliverySlot = read("src/app/shopify-delivery-time-slot/page.tsx");
    const pickupScheduling = read("src/app/shopify-pickup-scheduling/page.tsx");
    const zapiet = read("src/app/zapiet-alternative/page.tsx");

    for (const text of [
      home,
      bird,
      bakery,
      florist,
      mealPrep,
      pickupDate,
      deliverySlot,
      pickupScheduling,
      zapiet,
    ]) {
      expect(text).toContain("14-day free trial");
      expect(text).toContain("$9.99/mo");
      expect(text).toContain("$19.99/mo");
    }
  });

  it("ships the approved SEO titles and v5 feature names", () => {
    expect(read("src/app/bird-alternative/page.tsx")).toContain(
      "Bird Pickup & Delivery Alternative for Shopify | SlotPicker",
    );
    expect(read("src/app/shopify-bakery-pickup/page.tsx")).toContain(
      "Shopify Bakery Pickup & Delivery Date Picker | SlotPicker",
    );
    expect(read("src/app/shopify-florist-delivery/page.tsx")).toContain(
      "Shopify Florist Pickup & Delivery Date Picker | SlotPicker",
    );
    expect(read("src/app/shopify-meal-prep-delivery/page.tsx")).toContain(
      "Shopify Meal Prep Pickup & Delivery Date Picker | SlotPicker",
    );
    expect(read("src/app/shopify-local-pickup-date-picker/page.tsx")).toContain(
      "Shopify Local Pickup Date Picker for Your Cart | SlotPicker",
    );
    expect(read("src/app/shopify-delivery-time-slot/page.tsx")).toContain(
      "Shopify Delivery Time Slot Picker for Local Delivery",
    );
    expect(read("src/app/shopify-pickup-scheduling/page.tsx")).toContain(
      "Shopify Pickup Scheduling for Your Store | SlotPicker",
    );

    const home = read("src/app/page.tsx");
    expect(home).toContain("7-day");
    expect(home).toContain("More dates");
    expect(home).toContain("icon toggle");
    expect(home).toContain("auto-save");
    expect(home).toContain("Live admin preview");
    expect(home).toContain("under 10KB");
  });

  it("lists the new landing pages in the sitemap", () => {
    const sitemap = read("src/app/sitemap.ts");
    expect(sitemap).toContain("/bird-alternative");
    expect(sitemap).toContain("/shopify-bakery-pickup");
    expect(sitemap).toContain("/shopify-florist-delivery");
    expect(sitemap).toContain("/shopify-meal-prep-delivery");
    expect(sitemap).toContain("/shopify-local-pickup-date-picker");
    expect(sitemap).toContain("/shopify-delivery-time-slot");
    expect(sitemap).toContain("/shopify-pickup-scheduling");
    expect(sitemap).toContain("/zapiet-alternative");
    expect(sitemap).toContain("/demo");
    expect(sitemap).toContain("/support");
  });

  it("puts the early-access waitlist on the homepage and SEO pages", () => {
    expect(read("src/app/page.tsx")).toContain("WaitlistCta");
    expect(read("src/app/page.tsx")).toContain('sourcePage="/"');
    for (const file of [
      "src/app/zapiet-alternative/page.tsx",
      "src/app/bird-alternative/page.tsx",
      "src/app/shopify-bakery-pickup/page.tsx",
      "src/app/shopify-florist-delivery/page.tsx",
      "src/app/shopify-meal-prep-delivery/page.tsx",
    ]) {
      expect(read(file), file).toContain("WaitlistCta");
    }
    expect(read("src/app/layout.tsx")).toContain("@vercel/analytics/next");
    expect(read("src/app/layout.tsx")).toContain(
      'google: "g0f8C9L4Q5FgH6vweN7a04W4dB33eNSi1xeQ7WuUAig"',
    );
  });
});
