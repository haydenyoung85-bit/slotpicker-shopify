import { beforeEach, describe, expect, it } from "vitest";
import { POST as postWaitlist } from "../src/app/api/waitlist/route";
import { GET as getStats } from "../src/app/api/waitlist/stats/route";
import { POST as postPageView } from "../src/app/api/pageview/route";
import { resetMarketingStoreForTests } from "../src/lib/marketing-store";
import {
  parseWaitlistInput,
  requestHasStatsAccess,
  sanitizeStoreUrl,
} from "../src/lib/waitlist";

function jsonRequest(url: string, body: unknown, headers?: HeadersInit) {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("waitlist validation", () => {
  it("requires a work email and business type", () => {
    expect(parseWaitlistInput({ email: "not-an-email", businessType: "Bakery" }).ok).toBe(false);
    expect(parseWaitlistInput({ email: "owner@bakery.com", businessType: "Cafe" }).ok).toBe(false);
  });

  it("normalizes email and optional store URL", () => {
    const parsed = parseWaitlistInput({
      email: " Owner@Bakery.COM ",
      businessType: "Bakery",
      storeUrl: "sweet-crust.myshopify.com",
      sourcePage: "/zapiet-alternative",
      utmSource: "cold-email",
      utmCampaign: "dec-launch",
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.signup.email).toBe("owner@bakery.com");
    expect(parsed.signup.storeUrl).toBe("https://sweet-crust.myshopify.com");
    expect(parsed.signup.sourcePage).toBe("/zapiet-alternative");
    expect(parsed.signup.utmSource).toBe("cold-email");
  });

  it("rejects an invalid store URL", () => {
    expect(sanitizeStoreUrl("not a url").ok).toBe(false);
  });
});

describe("waitlist API", () => {
  beforeEach(() => {
    resetMarketingStoreForTests();
    process.env.WAITLIST_STATS_TOKEN = "test-stats-token";
    delete process.env.RESEND_API_KEY;
  });

  it("creates a signup and deduplicates by normalized email", async () => {
    const first = await postWaitlist(
      jsonRequest("http://localhost/api/waitlist", {
        email: "Owner@Bakery.com",
        businessType: "Bakery",
        sourcePage: "/",
        utmSource: "seo",
      }),
    );
    expect(first.status).toBe(201);
    const created = await first.json();
    expect(created.alreadyOnList).toBe(false);

    const second = await postWaitlist(
      jsonRequest("http://localhost/api/waitlist", {
        email: "owner@bakery.com",
        businessType: "Florist",
        sourcePage: "/bird-alternative",
      }),
    );
    expect(second.status).toBe(200);
    const duplicate = await second.json();
    expect(duplicate.alreadyOnList).toBe(true);
    expect(duplicate.message).toBe("You're already on the early-access list!");
  });

  it("returns a validation error for a missing email", async () => {
    const response = await postWaitlist(
      jsonRequest("http://localhost/api/waitlist", { businessType: "Bakery" }),
    );
    expect(response.status).toBe(400);
  });

  it("protects stats and returns waitlist plus page-view totals", async () => {
    await postWaitlist(
      jsonRequest("http://localhost/api/waitlist", {
        email: "owner@bakery.com",
        businessType: "Bakery",
        sourcePage: "/shopify-bakery-pickup",
        utmSource: "newsletter",
      }),
    );
    await postPageView(
      jsonRequest(
        "http://localhost/api/pageview",
        { path: "/shopify-bakery-pickup", utmSource: "newsletter" },
        { "User-Agent": "Mozilla/5.0 SlotPickerTest" },
      ),
    );

    const denied = await getStats(new Request("http://localhost/api/waitlist/stats"));
    expect(denied.status).toBe(401);

    const allowed = await getStats(
      new Request("http://localhost/api/waitlist/stats", {
        headers: { Authorization: "Bearer test-stats-token" },
      }),
    );
    expect(allowed.status).toBe(200);
    const stats = await allowed.json();
    expect(stats.waitlist.total).toBe(1);
    expect(stats.waitlist.byBusinessType.Bakery).toBe(1);
    expect(stats.waitlist.bySourcePage["/shopify-bakery-pickup"]).toBe(1);
    expect(stats.waitlist.byUtmSource.newsletter).toBe(1);
    expect(stats.pageViews.today.byPath["/shopify-bakery-pickup"]).toBe(1);
    expect(JSON.stringify(stats)).not.toContain("owner@bakery.com");
  });

  it("ignores obvious bots for page views", async () => {
    const response = await postPageView(
      jsonRequest(
        "http://localhost/api/pageview",
        { path: "/" },
        { "User-Agent": "Googlebot/2.1" },
      ),
    );
    const data = await response.json();
    expect(data.ignored).toBe(true);
  });
});

describe("stats auth helper", () => {
  it("accepts the bearer token", () => {
    process.env.WAITLIST_STATS_TOKEN = "abc";
    const request = new Request("http://localhost/api/waitlist/stats", {
      headers: { Authorization: "Bearer abc" },
    });
    expect(requestHasStatsAccess(request)).toBe(true);
  });
});
