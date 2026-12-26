import type { PlanDefinition, PlanId } from "./types";

export const TRIAL_DAYS = 14;

export const PLANS: Record<PlanId, PlanDefinition> = {
  starter: {
    id: "starter",
    name: "Starter",
    price: "$9.99",
    trialDays: TRIAL_DAYS,
    monthlyOrderLimit: 300,
    locationLimit: 1,
    zipValidation: true,
    leadTimeAndCutoff: true,
    autoTagging: true,
    capacityLimits: false,
    multipleLocations: false,
  },
  growth: {
    id: "growth",
    name: "Growth",
    price: "$19.99",
    trialDays: TRIAL_DAYS,
    monthlyOrderLimit: null,
    locationLimit: null,
    zipValidation: true,
    leadTimeAndCutoff: true,
    autoTagging: true,
    capacityLimits: true,
    multipleLocations: true,
  },
};

export function normalizePlanName(name: string | undefined | null): PlanId {
  const value = (name ?? "").trim().toLowerCase();
  if (value.includes("growth")) return "growth";
  return "starter";
}

export function planFromSubscriptions(
  subscriptions: Array<{ name?: string; status?: string }> | undefined,
): PlanId {
  const active = (subscriptions ?? []).find(
    (subscription) => (subscription.status ?? "").toUpperCase() === "ACTIVE",
  );
  return normalizePlanName(active?.name);
}
