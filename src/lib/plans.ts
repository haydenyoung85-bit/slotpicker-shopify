import type { PlanDefinition, PlanId } from "./types";

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    price: "$0",
    monthlyOrderLimit: 30,
    locationLimit: 1,
    zipValidation: false,
    leadTimeAndCutoff: false,
    autoTagging: false,
    capacityLimits: false,
    multipleLocations: false,
  },
  starter: {
    id: "starter",
    name: "Starter",
    price: "$9.99",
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
  if (value.includes("starter")) return "starter";
  return "free";
}

export function planFromSubscriptions(
  subscriptions: Array<{ name?: string; status?: string }> | undefined,
): PlanId {
  const active = (subscriptions ?? []).find(
    (subscription) => (subscription.status ?? "").toUpperCase() === "ACTIVE",
  );
  return normalizePlanName(active?.name);
}
