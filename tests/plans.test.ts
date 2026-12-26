import { describe, expect, it } from "vitest";
import { PLANS, TRIAL_DAYS, normalizePlanName, planFromSubscriptions } from "../src/lib/plans";

describe("pricing plans", () => {
  it("offers only Starter and Growth with a 14-day trial", () => {
    expect(Object.keys(PLANS)).toEqual(["starter", "growth"]);
    expect(TRIAL_DAYS).toBe(14);
    expect(PLANS.starter.price).toBe("$9.99");
    expect(PLANS.growth.price).toBe("$19.99");
    expect(PLANS.starter.trialDays).toBe(14);
    expect(PLANS.growth.trialDays).toBe(14);
    expect(PLANS.starter.monthlyOrderLimit).toBe(300);
    expect(PLANS.growth.monthlyOrderLimit).toBeNull();
  });

  it("maps Shopify subscription names onto the paid plans", () => {
    expect(normalizePlanName("Growth")).toBe("growth");
    expect(normalizePlanName("Starter")).toBe("starter");
    expect(normalizePlanName("Free")).toBe("starter");
    expect(normalizePlanName(undefined)).toBe("starter");
    expect(
      planFromSubscriptions([
        { name: "Starter", status: "CANCELLED" },
        { name: "Growth", status: "ACTIVE" },
      ]),
    ).toBe("growth");
  });
});
