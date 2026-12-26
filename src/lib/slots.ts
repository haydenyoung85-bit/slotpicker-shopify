import { PLANS } from "./plans";
import {
  addDays,
  compareDates,
  formatSlotLabel,
  minutesToTime,
  parseTimeToMinutes,
  weekdayFromDate,
  zonedParts,
} from "./hours";
import type {
  FulfillmentMethod,
  PlanId,
  ShopConfig,
  TimeSlot,
} from "./types";
import { isZipAllowed } from "./zip";

export type SlotQuery = {
  config: ShopConfig;
  method: FulfillmentMethod;
  date: string;
  plan: PlanId;
  bookedByTime: Record<string, number>;
  now?: Date;
  zip?: string;
  locationId?: string;
};

export type SlotResult = {
  date: string;
  method: FulfillmentMethod;
  slots: TimeSlot[];
  reason?: string;
};

function methodEnabled(config: ShopConfig, method: FulfillmentMethod): boolean {
  return method === "pickup" ? config.pickupEnabled : config.deliveryEnabled;
}

export function generateSlots(query: SlotQuery): SlotResult {
  const { config, method, date, plan, bookedByTime } = query;
  const planDef = PLANS[plan];
  const now = query.now ?? new Date();
  const zoned = zonedParts(now, config.timezone || "UTC");

  if (!methodEnabled(config, method)) {
    return { date, method, slots: [], reason: "This fulfillment method is disabled." };
  }

  if (method === "delivery" && planDef.zipValidation) {
    if (!query.zip || !isZipAllowed(query.zip, config.allowedZips)) {
      return {
        date,
        method,
        slots: [],
        reason: "This ZIP code is outside the local delivery area.",
      };
    }
  }

  if (method === "pickup") {
    const activeLocations = config.locations.filter((location) => location.active);
    const allowedLocations = planDef.multipleLocations
      ? activeLocations
      : activeLocations.slice(0, 1);
    if (allowedLocations.length === 0) {
      return { date, method, slots: [], reason: "No active pickup locations." };
    }
    if (
      query.locationId &&
      !allowedLocations.some((location) => location.id === query.locationId)
    ) {
      return { date, method, slots: [], reason: "Pickup location is unavailable." };
    }
  }

  if (compareDates(date, zoned.date) < 0) {
    return { date, method, slots: [], reason: "That date is in the past." };
  }

  const lastBookable = addDays(zoned.date, Math.max(config.maxAdvanceDays, 0));
  if (compareDates(date, lastBookable) > 0) {
    return { date, method, slots: [], reason: "That date is beyond the booking window." };
  }

  const blackouts = method === "pickup" ? config.pickupBlackouts : config.deliveryBlackouts;
  if (blackouts.includes(date)) {
    return { date, method, slots: [], reason: "This date is blacked out." };
  }

  const hours = (method === "pickup" ? config.pickupDays : config.deliveryDays)[
    weekdayFromDate(date)
  ];
  if (!hours?.enabled) {
    return { date, method, slots: [], reason: "Closed on this day." };
  }

  if (planDef.leadTimeAndCutoff && date === zoned.date) {
    const cutoff = method === "pickup" ? config.pickupCutoff : config.deliveryCutoff;
    if (zoned.minutes >= parseTimeToMinutes(cutoff)) {
      return { date, method, slots: [], reason: "Same-day cutoff has passed." };
    }
  }

  const start = parseTimeToMinutes(hours.start);
  const end = parseTimeToMinutes(hours.end);
  const length = config.slotLengthMinutes;
  const leadHours =
    method === "pickup" ? config.pickupLeadTimeHours : config.deliveryLeadTimeHours;
  const earliestMinutes =
    planDef.leadTimeAndCutoff && date === zoned.date
      ? zoned.minutes + Math.max(leadHours, 0) * 60
      : planDef.leadTimeAndCutoff
        ? null
        : date === zoned.date
          ? zoned.minutes
          : null;

  if (planDef.leadTimeAndCutoff && date !== zoned.date) {
    const leadDate = new Date(now.getTime() + Math.max(leadHours, 0) * 60 * 60 * 1000);
    const leadZoned = zonedParts(leadDate, config.timezone || "UTC");
    if (compareDates(date, leadZoned.date) < 0) {
      return { date, method, slots: [], reason: "Lead time has not elapsed for this date." };
    }
  }

  const capacity = planDef.capacityLimits
    ? method === "pickup"
      ? config.maxOrdersPerSlot
      : config.maxDeliveriesPerSlot
    : null;

  const slots: TimeSlot[] = [];
  for (let cursor = start; cursor + length <= end; cursor += length) {
    if (earliestMinutes !== null && cursor < earliestMinutes) continue;

    if (planDef.leadTimeAndCutoff && date !== zoned.date) {
      const leadDate = new Date(now.getTime() + Math.max(leadHours, 0) * 60 * 60 * 1000);
      const leadZoned = zonedParts(leadDate, config.timezone || "UTC");
      if (date === leadZoned.date && cursor < leadZoned.minutes) continue;
    }

    const time = minutesToTime(cursor);
    const booked = bookedByTime[time] ?? 0;
    const remaining = capacity === null ? null : Math.max(capacity - booked, 0);
    slots.push({
      time,
      label: formatSlotLabel(time),
      booked,
      capacity,
      remaining,
      full: capacity !== null ? booked >= capacity : false,
    });
  }

  return { date, method, slots };
}

export function publicConfig(config: ShopConfig, plan: PlanId) {
  const planDef = PLANS[plan];
  const locations = config.locations
    .filter((location) => location.active)
    .slice(0, planDef.locationLimit ?? undefined)
    .map((location) => ({
      id: location.id,
      name: location.name,
      address: location.address,
    }));

  return {
    shop: config.shop,
    shopName: config.shopName,
    pickupEnabled: config.pickupEnabled,
    deliveryEnabled: config.deliveryEnabled,
    locations,
    pickupDays: config.pickupDays,
    deliveryDays: config.deliveryDays,
    slotLengthMinutes: config.slotLengthMinutes,
    maxAdvanceDays: config.maxAdvanceDays,
    pickupBlackouts: config.pickupBlackouts,
    deliveryBlackouts: config.deliveryBlackouts,
    appearance: config.appearance,
    zipValidation: planDef.zipValidation,
    allowedZips: config.allowedZips,
    timezone: config.timezone,
  };
}
