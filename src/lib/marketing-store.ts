import { Redis } from "@upstash/redis";
import {
  lastNDates,
  utcDateStamp,
  type BusinessType,
  type WaitlistSignup,
} from "./waitlist";

type MemoryMarketingStore = {
  signups: Map<string, WaitlistSignup>;
  pageViews: Map<string, number>;
};

const globalStore = globalThis as typeof globalThis & {
  __slotpickerMarketing?: MemoryMarketingStore;
};

function memory(): MemoryMarketingStore {
  if (!globalStore.__slotpickerMarketing) {
    globalStore.__slotpickerMarketing = {
      signups: new Map(),
      pageViews: new Map(),
    };
  }
  return globalStore.__slotpickerMarketing;
}

function redisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

const REDIS_PREFIX = "slotpicker:";

function rk(key: string): string {
  return `${REDIS_PREFIX}${key}`;
}

function pageViewKey(date: string, path: string): string {
  return `pv:${date}:${path}`;
}

export function resetMarketingStoreForTests(): void {
  globalStore.__slotpickerMarketing = {
    signups: new Map(),
    pageViews: new Map(),
  };
}

export async function getWaitlistSignup(email: string): Promise<WaitlistSignup | null> {
  const redis = redisClient();
  if (redis) {
    return (await redis.get<WaitlistSignup>(rk(`waitlist:email:${email}`))) ?? null;
  }
  return memory().signups.get(email) ?? null;
}

export async function saveWaitlistSignup(
  signup: WaitlistSignup,
): Promise<{ created: boolean; signup: WaitlistSignup }> {
  const redis = redisClient();
  if (redis) {
    const created = await redis.set(rk(`waitlist:email:${signup.email}`), signup, { nx: true });
    if (created !== "OK") {
      const existing = await getWaitlistSignup(signup.email);
      return { created: false, signup: existing ?? signup };
    }
    await Promise.all([
      redis.sadd(rk("waitlist:emails"), signup.email),
      redis.hincrby(rk("waitlist:byType"), signup.businessType, 1),
      redis.hincrby(rk("waitlist:bySource"), signup.sourcePage, 1),
      redis.hincrby(rk("waitlist:byUtm"), signup.utmSource || "(none)", 1),
    ]);
    return { created: true, signup };
  }

  const existing = memory().signups.get(signup.email);
  if (existing) return { created: false, signup: existing };
  memory().signups.set(signup.email, signup);
  return { created: true, signup };
}

function countBy<T extends string>(values: T[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) {
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

async function hashCounts(redis: Redis, key: string): Promise<Record<string, number>> {
  const raw = (await redis.hgetall<Record<string, string | number>>(rk(key))) ?? {};
  const counts: Record<string, number> = {};
  for (const [field, value] of Object.entries(raw)) {
    counts[field] = Number(value) || 0;
  }
  return counts;
}

export async function getWaitlistStats(): Promise<{
  total: number;
  byBusinessType: Record<string, number>;
  bySourcePage: Record<string, number>;
  byUtmSource: Record<string, number>;
}> {
  const redis = redisClient();
  if (redis) {
    const emails = (await redis.smembers(rk("waitlist:emails"))) ?? [];
    const [byBusinessType, bySourcePage, byUtmSource] = await Promise.all([
      hashCounts(redis, "waitlist:byType"),
      hashCounts(redis, "waitlist:bySource"),
      hashCounts(redis, "waitlist:byUtm"),
    ]);
    return {
      total: emails.length,
      byBusinessType,
      bySourcePage,
      byUtmSource,
    };
  }

  const signups = [...memory().signups.values()];
  return {
    total: signups.length,
    byBusinessType: countBy(signups.map((signup) => signup.businessType)),
    bySourcePage: countBy(signups.map((signup) => signup.sourcePage)),
    byUtmSource: countBy(signups.map((signup) => signup.utmSource || "(none)")),
  };
}

export async function recordPageView(
  path: string,
  extras: { referrerHost?: string; utmSource?: string } = {},
  date = utcDateStamp(),
): Promise<void> {
  const redis = redisClient();
  const referrerHost = extras.referrerHost || "";
  const utmSource = extras.utmSource || "";
  if (redis) {
    const writes: Promise<unknown>[] = [
      redis.incr(rk(pageViewKey(date, path))),
      redis.sadd(rk("pv:paths"), path),
      redis.sadd(rk("pv:dates"), date),
    ];
    if (referrerHost) writes.push(redis.hincrby(rk(`pv:ref:${date}`), referrerHost, 1));
    if (utmSource) writes.push(redis.hincrby(rk(`pv:utm:${date}`), utmSource, 1));
    await Promise.all(writes);
    return;
  }
  const key = pageViewKey(date, path);
  memory().pageViews.set(key, (memory().pageViews.get(key) ?? 0) + 1);
  if (referrerHost) {
    const refKey = `pv:ref:${date}:${referrerHost}`;
    memory().pageViews.set(refKey, (memory().pageViews.get(refKey) ?? 0) + 1);
  }
  if (utmSource) {
    const utmKey = `pv:utm:${date}:${utmSource}`;
    memory().pageViews.set(utmKey, (memory().pageViews.get(utmKey) ?? 0) + 1);
  }
}

async function pageViewCount(date: string, path: string): Promise<number> {
  const redis = redisClient();
  if (redis) return Number((await redis.get<number>(rk(pageViewKey(date, path)))) ?? 0);
  return memory().pageViews.get(pageViewKey(date, path)) ?? 0;
}

async function knownPaths(): Promise<string[]> {
  const redis = redisClient();
  if (redis) return ((await redis.smembers(rk("pv:paths"))) ?? []).map(String);
  const paths = new Set<string>();
  for (const key of memory().pageViews.keys()) {
    const match = /^pv:\d{4}-\d{2}-\d{2}:(\/.*)$/.exec(key);
    if (match?.[1]) paths.add(match[1]);
  }
  return [...paths];
}

async function totalsForDates(dates: string[]): Promise<{
  total: number;
  byPath: Record<string, number>;
}> {
  const paths = await knownPaths();
  const byPath: Record<string, number> = {};
  let total = 0;
  await Promise.all(
    dates.flatMap((date) =>
      paths.map(async (path) => {
        const count = await pageViewCount(date, path);
        if (!count) return;
        byPath[path] = (byPath[path] ?? 0) + count;
        total += count;
      }),
    ),
  );
  return { total, byPath };
}

export async function getPageViewStats(now = new Date()): Promise<{
  today: { date: string; total: number; byPath: Record<string, number> };
  last7Days: { total: number; byPath: Record<string, number> };
}> {
  const today = utcDateStamp(now);
  const [todayTotals, weekTotals] = await Promise.all([
    totalsForDates([today]),
    totalsForDates(lastNDates(7, now)),
  ]);
  return {
    today: { date: today, ...todayTotals },
    last7Days: weekTotals,
  };
}

export type { BusinessType, WaitlistSignup };
