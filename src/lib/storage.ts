import { Redis } from "@upstash/redis";
import { DEMO_SHOP, demoBookings, demoConfig } from "./demo-data";
import { defaultWeeklyHours } from "./hours";
import type { Booking, ShopConfig } from "./types";

type MemoryStore = {
  tokens: Map<string, string>;
  configs: Map<string, ShopConfig>;
  bookings: Map<string, Booking[]>;
  slotCounts: Map<string, number>;
  monthlyCounts: Map<string, number>;
  webhookIds: Set<string>;
};

const globalStore = globalThis as typeof globalThis & {
  __slotpickerMemory?: MemoryStore;
};

function memory(): MemoryStore {
  if (!globalStore.__slotpickerMemory) {
    const store: MemoryStore = {
      tokens: new Map(),
      configs: new Map(),
      bookings: new Map(),
      slotCounts: new Map(),
      monthlyCounts: new Map(),
      webhookIds: new Set(),
    };
    seedDemo(store);
    globalStore.__slotpickerMemory = store;
  }
  return globalStore.__slotpickerMemory;
}

function seedDemo(store: MemoryStore) {
  const config = demoConfig();
  const bookings = demoBookings();
  store.configs.set(DEMO_SHOP, config);
  store.bookings.set(DEMO_SHOP, bookings);
  for (const booking of bookings) {
    if (booking.cancelled) continue;
    const slotKey = slotCountKey(
      DEMO_SHOP,
      booking.method,
      booking.date,
      booking.time,
      booking.locationId,
    );
    store.slotCounts.set(slotKey, (store.slotCounts.get(slotKey) ?? 0) + 1);
  }
  store.monthlyCounts.set(`${DEMO_SHOP}:${new Date().toISOString().slice(0, 7)}`, bookings.length);
}

function redisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

// Namespace every Redis key so this app can safely share an Upstash database
// with other apps (e.g. mcv:, pp:, funnel:, hocc: keys).
const REDIS_PREFIX = "slotpicker:";

function rk(key: string): string {
  return `${REDIS_PREFIX}${key}`;
}

export function isDemoShop(shop: string): boolean {
  return shop === DEMO_SHOP || shop === "demo" || !process.env.SHOPIFY_API_KEY;
}

export function resolveShop(shop: string | null | undefined): string {
  if (!shop || shop === "demo" || !process.env.SHOPIFY_API_KEY) return DEMO_SHOP;
  return shop;
}

function slotCountKey(
  shop: string,
  method: string,
  date: string,
  time: string,
  locationId?: string,
) {
  return `${shop}:slot:${method}:${date}:${time}:${locationId ?? "any"}`;
}

export function defaultConfig(shop: string): ShopConfig {
  if (shop === DEMO_SHOP) return demoConfig();
  return {
    shop,
    shopName: shop.replace(".myshopify.com", ""),
    timezone: "America/New_York",
    pickupEnabled: true,
    deliveryEnabled: false,
    locations: [
      {
        id: "primary",
        name: "Main location",
        address: "",
        active: true,
      },
    ],
    pickupDays: defaultWeeklyHours(
      ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
      "09:00",
      "17:00",
    ),
    deliveryDays: defaultWeeklyHours(
      ["monday", "tuesday", "wednesday", "thursday", "friday"],
      "10:00",
      "16:00",
    ),
    slotLengthMinutes: 60,
    pickupLeadTimeHours: 2,
    deliveryLeadTimeHours: 3,
    pickupCutoff: "14:00",
    deliveryCutoff: "12:00",
    maxAdvanceDays: 14,
    pickupBlackouts: [],
    deliveryBlackouts: [],
    maxOrdersPerSlot: 6,
    maxDeliveriesPerSlot: 4,
    allowedZips: "",
    appearance: {
      heading: "Choose pickup or local delivery",
      pickupLabel: "Store Pickup",
      deliveryLabel: "Local Delivery",
      dateLabel: "Date",
      timeLabel: "Time",
      locationLabel: "Pickup location",
      zipLabel: "Delivery ZIP code",
      accentColor: "#008060",
      required: true,
    },
    autoTagOrders: true,
  };
}

export async function getAccessToken(shop: string): Promise<string | null> {
  const redis = redisClient();
  if (redis) return (await redis.get<string>(rk(`shop:${shop}:token`))) ?? null;
  return memory().tokens.get(shop) ?? null;
}

export async function setAccessToken(shop: string, token: string): Promise<void> {
  const redis = redisClient();
  if (redis) {
    await redis.set(rk(`shop:${shop}:token`), token);
    return;
  }
  memory().tokens.set(shop, token);
}

export async function deleteAccessToken(shop: string): Promise<void> {
  const redis = redisClient();
  if (redis) {
    await redis.del(rk(`shop:${shop}:token`));
    return;
  }
  memory().tokens.delete(shop);
}

export async function getConfig(shop: string): Promise<ShopConfig> {
  const redis = redisClient();
  if (redis) {
    const stored = await redis.get<ShopConfig>(rk(`shop:${shop}:config`));
    if (stored) return stored;
    const created = defaultConfig(shop);
    await redis.set(rk(`shop:${shop}:config`), created);
    return created;
  }
  const stored = memory().configs.get(shop);
  if (stored) return stored;
  const created = defaultConfig(shop);
  memory().configs.set(shop, created);
  return created;
}

export async function saveConfig(config: ShopConfig): Promise<void> {
  const redis = redisClient();
  if (redis) {
    await redis.set(rk(`shop:${config.shop}:config`), config);
    return;
  }
  memory().configs.set(config.shop, config);
}

export async function listBookings(shop: string): Promise<Booking[]> {
  const redis = redisClient();
  if (redis) {
    return (await redis.get<Booking[]>(rk(`shop:${shop}:bookings`))) ?? [];
  }
  return memory().bookings.get(shop) ?? [];
}

async function writeBookings(shop: string, bookings: Booking[]): Promise<void> {
  const redis = redisClient();
  if (redis) {
    await redis.set(rk(`shop:${shop}:bookings`), bookings);
    return;
  }
  memory().bookings.set(shop, bookings);
}

export async function getBooking(shop: string, orderId: string): Promise<Booking | null> {
  const bookings = await listBookings(shop);
  return bookings.find((booking) => booking.orderId === orderId) ?? null;
}

export async function getSlotCount(
  shop: string,
  method: string,
  date: string,
  time: string,
  locationId?: string,
): Promise<number> {
  const key = slotCountKey(shop, method, date, time, locationId);
  const redis = redisClient();
  if (redis) return Number((await redis.get<number>(rk(key))) ?? 0);
  return memory().slotCounts.get(key) ?? 0;
}

export async function getSlotCountsForDate(
  shop: string,
  method: string,
  date: string,
  times: string[],
  locationId?: string,
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  await Promise.all(
    times.map(async (time) => {
      counts[time] = await getSlotCount(shop, method, date, time, locationId);
    }),
  );
  return counts;
}

async function changeSlotCount(
  shop: string,
  method: string,
  date: string,
  time: string,
  delta: number,
  locationId?: string,
) {
  const key = slotCountKey(shop, method, date, time, locationId);
  const redis = redisClient();
  if (redis) {
    const next = await redis.incrby(rk(key), delta);
    if (next < 0) await redis.set(rk(key), 0);
    return;
  }
  const current = memory().slotCounts.get(key) ?? 0;
  memory().slotCounts.set(key, Math.max(current + delta, 0));
}

export async function getMonthlyCount(shop: string, month: string): Promise<number> {
  const redis = redisClient();
  if (redis) return Number((await redis.get<number>(rk(`shop:${shop}:month:${month}`))) ?? 0);
  return memory().monthlyCounts.get(`${shop}:${month}`) ?? 0;
}

async function changeMonthlyCount(shop: string, month: string, delta: number) {
  const redis = redisClient();
  if (redis) {
    const next = await redis.incrby(rk(`shop:${shop}:month:${month}`), delta);
    if (next < 0) await redis.set(rk(`shop:${shop}:month:${month}`), 0);
    return;
  }
  const key = `${shop}:${month}`;
  const current = memory().monthlyCounts.get(key) ?? 0;
  memory().monthlyCounts.set(key, Math.max(current + delta, 0));
}

export async function saveBooking(booking: Booking): Promise<void> {
  const existing = await getBooking(booking.shop, booking.orderId);
  const bookings = (await listBookings(booking.shop)).filter(
    (item) => item.orderId !== booking.orderId,
  );
  bookings.push(booking);
  await writeBookings(booking.shop, bookings);

  if (!existing && !booking.cancelled) {
    await changeSlotCount(
      booking.shop,
      booking.method,
      booking.date,
      booking.time,
      1,
      booking.locationId,
    );
    await changeMonthlyCount(booking.shop, booking.date.slice(0, 7), 1);
  }
}

export async function cancelBooking(shop: string, orderId: string): Promise<Booking | null> {
  const bookings = await listBookings(shop);
  const booking = bookings.find((item) => item.orderId === orderId);
  if (!booking || booking.cancelled) return booking ?? null;
  booking.cancelled = true;
  await writeBookings(shop, bookings);
  await changeSlotCount(
    shop,
    booking.method,
    booking.date,
    booking.time,
    -1,
    booking.locationId,
  );
  await changeMonthlyCount(shop, booking.date.slice(0, 7), -1);
  return booking;
}

export async function rememberWebhook(id: string): Promise<boolean> {
  const redis = redisClient();
  if (redis) {
    const result = await redis.set(rk(`webhook:${id}`), "1", { nx: true, ex: 60 * 60 * 24 * 7 });
    return result === "OK";
  }
  if (memory().webhookIds.has(id)) return false;
  memory().webhookIds.add(id);
  return true;
}

export async function redactShop(shop: string): Promise<void> {
  const redis = redisClient();
  if (redis) {
    const bookings = await listBookings(shop);
    const keys = [
      `shop:${shop}:token`,
      `shop:${shop}:config`,
      `shop:${shop}:bookings`,
      ...bookings.flatMap((booking) => [
        slotCountKey(shop, booking.method, booking.date, booking.time, booking.locationId),
        `shop:${shop}:month:${booking.date.slice(0, 7)}`,
      ]),
    ];
    if (keys.length) await redis.del(...keys.map(rk));
    return;
  }
  memory().tokens.delete(shop);
  memory().configs.delete(shop);
  memory().bookings.delete(shop);
  for (const key of [...memory().slotCounts.keys()]) {
    if (key.startsWith(`${shop}:`)) memory().slotCounts.delete(key);
  }
  for (const key of [...memory().monthlyCounts.keys()]) {
    if (key.startsWith(`${shop}:`)) memory().monthlyCounts.delete(key);
  }
}

export async function redactCustomerOrders(shop: string, orderIds: string[]): Promise<void> {
  const bookings = await listBookings(shop);
  const next = bookings.map((booking) =>
    orderIds.includes(booking.orderId)
      ? { ...booking, customerName: undefined }
      : booking,
  );
  await writeBookings(shop, next);
}
