export const BUSINESS_TYPES = [
  "Bakery",
  "Florist",
  "Meal Prep / Kitchen",
  "Shopify Agency",
  "Other",
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export type WaitlistSignup = {
  email: string;
  storeUrl: string;
  businessType: BusinessType;
  sourcePage: string;
  utmSource: string;
  utmCampaign: string;
  createdAt: string;
};

export type WaitlistInput = {
  email?: unknown;
  storeUrl?: unknown;
  businessType?: unknown;
  sourcePage?: unknown;
  utmSource?: unknown;
  utmCampaign?: unknown;
  company?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PATH_PATTERN = /^\/[A-Za-z0-9/_-]*$/;
const UTM_PATTERN = /^[A-Za-z0-9._~-]{1,80}$/;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isBusinessType(value: string): value is BusinessType {
  return (BUSINESS_TYPES as readonly string[]).includes(value);
}

function asTrimmedString(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function sanitizeSourcePage(value: unknown): string {
  const raw = asTrimmedString(value, 120);
  if (!raw) return "/";
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  const cleaned = path.split("?")[0]?.split("#")[0] ?? "/";
  if (!PATH_PATTERN.test(cleaned)) return "/";
  return cleaned === "" ? "/" : cleaned;
}

export function sanitizeUtm(value: unknown): string {
  const raw = asTrimmedString(value, 80);
  if (!raw) return "";
  return UTM_PATTERN.test(raw) ? raw : "";
}

export function sanitizeStoreUrl(value: unknown): { ok: true; value: string } | { ok: false; error: string } {
  const raw = asTrimmedString(value, 300);
  if (!raw) return { ok: true, value: "" };

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { ok: false, error: "Enter a valid Shopify store or agency URL." };
    }
    if (!url.hostname.includes(".")) {
      return { ok: false, error: "Enter a valid Shopify store or agency URL." };
    }
    return { ok: true, value: url.toString().replace(/\/$/, "") };
  } catch {
    return { ok: false, error: "Enter a valid Shopify store or agency URL." };
  }
}

export function isHoneypotTriggered(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function parseWaitlistInput(input: WaitlistInput):
  | { ok: true; signup: Omit<WaitlistSignup, "createdAt"> }
  | { ok: false; error: string } {
  const email = normalizeEmail(asTrimmedString(input.email, 254));
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Enter a valid work email." };
  }

  const businessType = asTrimmedString(input.businessType, 40);
  if (!isBusinessType(businessType)) {
    return { ok: false, error: "Choose a business type." };
  }

  const storeUrl = sanitizeStoreUrl(input.storeUrl);
  if (!storeUrl.ok) return storeUrl;

  return {
    ok: true,
    signup: {
      email,
      storeUrl: storeUrl.value,
      businessType,
      sourcePage: sanitizeSourcePage(input.sourcePage),
      utmSource: sanitizeUtm(input.utmSource),
      utmCampaign: sanitizeUtm(input.utmCampaign),
    },
  };
}

const BOT_PATTERN =
  /bot|spider|crawl|slurp|bingpreview|facebookexternalhit|pingdom|monitor|headless|phantom|selenium|curl|wget|python-requests|httpclient|scrapy|ahrefs|semrush|mj12bot|dotbot|petalbot/i;

export function isObviousBot(userAgent: string | null | undefined): boolean {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_PATTERN.test(userAgent);
}

export function sanitizePagePath(value: unknown): string | null {
  const path = sanitizeSourcePage(value);
  if (path.startsWith("/api") || path.startsWith("/app") || path.startsWith("/_next")) {
    return null;
  }
  return path;
}

export function sanitizeReferrerHost(value: unknown): string {
  const raw = asTrimmedString(value, 300);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.hostname.slice(0, 120);
  } catch {
    return "";
  }
}

export function utcDateStamp(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function lastNDates(days: number, from = new Date()): string[] {
  const dates: string[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const next = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() - offset));
    dates.push(utcDateStamp(next));
  }
  return dates;
}

export function statsTokenFromEnv(): string | null {
  return process.env.WAITLIST_STATS_TOKEN || process.env.SHOPIFY_API_SECRET || null;
}

export function requestHasStatsAccess(request: Request): boolean {
  const expected = statsTokenFromEnv();
  if (!expected) return false;
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const alt = request.headers.get("x-waitlist-stats-token")?.trim() ?? "";
  const provided = bearer || alt;
  return provided.length > 0 && provided === expected;
}
