import { planFromSubscriptions } from "./plans";
import { getAccessToken } from "./storage";
import type { PlanId, PickupLocation } from "./types";

const API_VERSION = "2026-01";

export async function shopifyGraphql<T>(
  shop: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T | null> {
  const token = await getAccessToken(shop);
  if (!token) return null;

  const response = await fetch(`https://${shop}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) return null;
  const json = (await response.json()) as { data?: T };
  return json.data ?? null;
}

export async function getActivePlan(shop: string): Promise<PlanId> {
  if (!process.env.SHOPIFY_API_KEY) return "growth";
  const data = await shopifyGraphql<{
    currentAppInstallation?: {
      activeSubscriptions?: Array<{ name?: string; status?: string }>;
    };
  }>(
    shop,
    `query CurrentPlan {
      currentAppInstallation {
        activeSubscriptions { name status }
      }
    }`,
  );
  if (!data) return "free";
  return planFromSubscriptions(data.currentAppInstallation?.activeSubscriptions);
}

export async function fetchShopifyLocations(shop: string): Promise<PickupLocation[]> {
  const data = await shopifyGraphql<{
    locations?: {
      nodes?: Array<{
        id: string;
        name: string;
        isActive: boolean;
        address?: { formatted?: string[] };
      }>;
    };
  }>(
    shop,
    `query ShopLocations {
      locations(first: 25) {
        nodes {
          id
          name
          isActive
          address { formatted }
        }
      }
    }`,
  );

  return (data?.locations?.nodes ?? []).map((location) => ({
    id: location.id,
    name: location.name,
    address: (location.address?.formatted ?? []).join(", "),
    active: location.isActive,
  }));
}

export async function tagOrder(shop: string, orderGid: string, tags: string[]): Promise<void> {
  await shopifyGraphql(
    shop,
    `mutation TagOrder($id: ID!, $tags: [String!]!) {
      tagsAdd(id: $id, tags: $tags) {
        userErrors { field message }
      }
    }`,
    { id: orderGid, tags },
  );
}

export function appHandle(): string {
  return process.env.SHOPIFY_APP_HANDLE || "slotpicker-pickup-delivery";
}

export function managedPricingUrl(shop: string): string {
  const store = shop.replace(".myshopify.com", "");
  return `https://admin.shopify.com/store/${store}/charges/${appHandle()}/pricing_plans`;
}
