import { themeCartBlockEditorUrl, themeEmbedEditorUrl, widgetScriptUrl } from "./embed";
import { planFromSubscriptions } from "./plans";
import { getAccessToken, setAccessToken } from "./storage";
import type { PlanId, PickupLocation } from "./types";

const API_VERSION = "2026-01";

type GraphqlError = { message?: string };

export async function shopifyGraphqlResult<T>(
  shop: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<{ data: T | null; errors: string[]; status: number }> {
  const token = await getAccessToken(shop);
  if (!token) return { data: null, errors: ["Missing access token"], status: 401 };

  const response = await fetch(`https://${shop}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    return { data: null, errors: [`Shopify API ${response.status}`], status: response.status };
  }

  const json = (await response.json()) as { data?: T; errors?: GraphqlError[] };
  const errors = (json.errors ?? []).map((error) => error.message || "GraphQL error");
  return { data: json.data ?? null, errors, status: response.status };
}

export async function shopifyGraphql<T>(
  shop: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T | null> {
  const result = await shopifyGraphqlResult<T>(shop, query, variables);
  return result.data;
}

export async function exchangeSessionTokenForOfflineToken(
  shop: string,
  sessionToken: string,
): Promise<string | null> {
  const clientId = process.env.SHOPIFY_API_KEY;
  const clientSecret = process.env.SHOPIFY_API_SECRET;
  if (!clientId || !clientSecret) return null;

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
    subject_token: sessionToken,
    subject_token_type: "urn:ietf:params:oauth:token-type:id_token",
    requested_token_type: "urn:shopify:params:oauth:token-type:offline-access-token",
  });

  const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  if (!response.ok) return null;
  const json = (await response.json()) as { access_token?: string };
  return json.access_token ?? null;
}

export async function ensureOfflineAccessToken(
  shop: string,
  sessionToken: string,
): Promise<string | null> {
  const existing = await getAccessToken(shop);
  if (existing) return existing;

  const exchanged = await exchangeSessionTokenForOfflineToken(shop, sessionToken);
  if (!exchanged) return null;

  await setAccessToken(shop, exchanged);
  try {
    await ensureStorefrontWidget(shop);
  } catch {
    // Dashboard repair can retry widget registration after the token is stored.
  }
  return exchanged;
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
  if (!data) return "starter";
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

export function appBaseUrl(): string {
  return (process.env.SHOPIFY_APP_URL || "https://slotpicker-shopify.vercel.app").replace(/\/$/, "");
}

export type WidgetInstallStatus = {
  scriptTagInstalled: boolean;
  scriptTagId: string | null;
  scriptTagSrc: string;
  scriptTagBlocked: boolean;
  scriptTagError: string | null;
  embedEditorUrl: string;
  cartBlockEditorUrl: string;
};

function scriptSrcMatches(src: string | undefined, expected: string): boolean {
  if (!src) return false;
  try {
    const actual = new URL(src);
    const target = new URL(expected);
    return actual.origin === target.origin && actual.pathname === target.pathname;
  } catch {
    return src.split("?")[0] === expected.split("?")[0];
  }
}

export async function getWidgetInstallStatus(shop: string): Promise<WidgetInstallStatus> {
  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const scriptTagSrc = widgetScriptUrl(appBaseUrl());
  const base: WidgetInstallStatus = {
    scriptTagInstalled: false,
    scriptTagId: null,
    scriptTagSrc,
    scriptTagBlocked: false,
    scriptTagError: null,
    embedEditorUrl: themeEmbedEditorUrl(shop, apiKey),
    cartBlockEditorUrl: themeCartBlockEditorUrl(shop, apiKey),
  };

  const listed = await shopifyGraphqlResult<{
    scriptTags?: { nodes?: Array<{ id: string; src?: string }> };
  }>(
    shop,
    `query SlotPickerScriptTags {
      scriptTags(first: 25) {
        nodes { id src }
      }
    }`,
  );

  if (listed.errors.length) {
    base.scriptTagError = listed.errors.join(" ");
    return base;
  }

  const match = (listed.data?.scriptTags?.nodes ?? []).find((node) =>
    scriptSrcMatches(node.src, scriptTagSrc),
  );
  if (match) {
    base.scriptTagInstalled = true;
    base.scriptTagId = match.id;
  }
  return base;
}

export async function ensureStorefrontWidget(shop: string): Promise<WidgetInstallStatus> {
  const status = await getWidgetInstallStatus(shop);
  if (status.scriptTagInstalled) return status;

  const created = await shopifyGraphqlResult<{
    scriptTagCreate?: {
      scriptTag?: { id?: string; src?: string } | null;
      userErrors?: Array<{ field?: string[] | null; message?: string }>;
    };
  }>(
    shop,
    `mutation ScriptTagCreate($input: ScriptTagInput!) {
      scriptTagCreate(input: $input) {
        scriptTag { id src displayScope cache }
        userErrors { field message }
      }
    }`,
    {
      input: {
        src: status.scriptTagSrc,
        displayScope: "ONLINE_STORE",
        cache: false,
      },
    },
  );

  const userErrors = created.data?.scriptTagCreate?.userErrors ?? [];
  const messages = [
    ...created.errors,
    ...userErrors.map((error) => error.message || "Script tag error"),
  ].filter(Boolean);

  if (created.data?.scriptTagCreate?.scriptTag?.id) {
    return {
      ...status,
      scriptTagInstalled: true,
      scriptTagId: created.data.scriptTagCreate.scriptTag.id,
      scriptTagError: null,
    };
  }

  const combined = messages.join(" ") || "Could not register the storefront widget script.";
  return {
    ...status,
    scriptTagBlocked: /theme app extension|script tags/i.test(combined),
    scriptTagError: combined,
  };
}
