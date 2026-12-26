import { getActivePlan } from "./shopify";
import { generateSlots } from "./slots";
import { getConfig, getSlotCount, resolveShop } from "./storage";
import type { FulfillmentMethod, ShopConfig } from "./types";

export async function loadSlots(options: {
  shop: string;
  method: FulfillmentMethod;
  date: string;
  locationId?: string;
  zip?: string;
  config?: ShopConfig;
}) {
  const shop = resolveShop(options.shop);
  const stored = await getConfig(shop);
  const incoming = options.config;
  const config = incoming
    ? {
        ...stored,
        ...incoming,
        shop,
        locations: (incoming.locations || stored.locations).map((location) => ({
          ...location,
          active: location.active !== false,
        })),
        appearance: { ...stored.appearance, ...incoming.appearance },
      }
    : stored;
  const plan =
    shop.includes("sweet-crust") || !process.env.SHOPIFY_API_KEY
      ? "growth"
      : await getActivePlan(shop);

  const preview = generateSlots({
    config,
    method: options.method,
    date: options.date,
    plan,
    bookedByTime: {},
    zip: options.zip,
    locationId: options.locationId,
  });

  const bookedByTime: Record<string, number> = {};
  await Promise.all(
    preview.slots.map(async (slot) => {
      bookedByTime[slot.time] = await getSlotCount(
        shop,
        options.method,
        options.date,
        slot.time,
        options.method === "pickup" ? options.locationId : undefined,
      );
    }),
  );

  return generateSlots({
    config,
    method: options.method,
    date: options.date,
    plan,
    bookedByTime,
    zip: options.zip,
    locationId: options.locationId,
  });
}
