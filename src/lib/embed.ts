import { isValidShopDomain } from "./hmac";

export function firstParam(
  value: string | string[] | undefined | null,
): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function shopFromValue(value: string | null | undefined): string | null {
  if (isValidShopDomain(value)) return value;
  return null;
}

export function isEmbeddedAdminLaunch(params: {
  shop?: string | string[] | null;
  host?: string | string[] | null;
  embedded?: string | string[] | null;
}): boolean {
  const shop = shopFromValue(firstParam(params.shop ?? null));
  if (!shop) return false;
  const host = firstParam(params.host ?? null);
  const embedded = firstParam(params.embedded ?? null);
  return Boolean(host) || embedded === "1";
}

export function isInstallLaunch(params: {
  shop?: string | string[] | null;
  hmac?: string | string[] | null;
  host?: string | string[] | null;
  embedded?: string | string[] | null;
}): boolean {
  const shop = shopFromValue(firstParam(params.shop ?? null));
  const hmac = firstParam(params.hmac ?? null);
  return Boolean(shop && hmac && !isEmbeddedAdminLaunch(params));
}

export function embeddedFrameAncestors(shop: string | null): string {
  if (shop) {
    return `frame-ancestors https://${shop} https://admin.shopify.com;`;
  }
  return "frame-ancestors https://admin.shopify.com;";
}

export function widgetScriptUrl(appUrl: string): string {
  return `${appUrl.replace(/\/$/, "")}/widget/slotpicker.js`;
}

export function themeEmbedEditorUrl(shop: string, apiKey: string): string {
  const params = new URLSearchParams({
    context: "apps",
    template: "cart",
    activateAppId: `${apiKey}/slotpicker-embed`,
  });
  return `https://${shop}/admin/themes/current/editor?${params.toString()}`;
}

export function themeCartBlockEditorUrl(shop: string, apiKey: string): string {
  const params = new URLSearchParams({
    template: "cart",
    addAppBlockId: `${apiKey}/slotpicker`,
    target: "mainSection",
  });
  return `https://${shop}/admin/themes/current/editor?${params.toString()}`;
}
