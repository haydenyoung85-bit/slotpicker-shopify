import { addDays } from "./hours";
import { defaultWeeklyHours } from "./hours";
import type { Booking, ShopConfig } from "./types";

export const DEMO_SHOP = "sweet-crust-bakery.myshopify.com";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function demoConfig(): ShopConfig {
  const today = todayIso();
  return {
    shop: DEMO_SHOP,
    shopName: "Sweet Crust Bakery",
    timezone: "America/Chicago",
    pickupEnabled: true,
    deliveryEnabled: true,
    locations: [
      {
        id: "downtown",
        name: "Downtown Bakery",
        address: "118 Main Street, McAlester, OK 74501",
        active: true,
      },
      {
        id: "riverside",
        name: "Riverside Pickup Window",
        address: "42 River Road, McAlester, OK 74501",
        active: true,
      },
    ],
    pickupDays: defaultWeeklyHours(
      ["tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
      "08:00",
      "16:00",
    ),
    deliveryDays: defaultWeeklyHours(
      ["wednesday", "thursday", "friday", "saturday"],
      "10:00",
      "16:00",
    ),
    slotLengthMinutes: 60,
    pickupLeadTimeHours: 2,
    deliveryLeadTimeHours: 4,
    pickupCutoff: "14:00",
    deliveryCutoff: "12:00",
    maxAdvanceDays: 14,
    pickupBlackouts: [addDays(today, 6)],
    deliveryBlackouts: [addDays(today, 6), addDays(today, 12)],
    maxOrdersPerSlot: 6,
    maxDeliveriesPerSlot: 4,
    allowedZips: "74501, 74502, 745",
    appearance: {
      heading: "Choose pickup or local delivery",
      pickupLabel: "Store Pickup",
      deliveryLabel: "Local Delivery",
      dateLabel: "Date",
      timeLabel: "Time",
      locationLabel: "Pickup location",
      zipLabel: "Delivery ZIP code",
      accentColor: "#1f6b4a",
      required: true,
    },
    autoTagOrders: true,
  };
}

export function demoBookings(): Booking[] {
  const today = todayIso();
  const tomorrow = addDays(today, 1);
  const dayAfter = addDays(today, 2);
  return [
    {
      orderId: "1001",
      orderName: "#1001",
      shop: DEMO_SHOP,
      method: "pickup",
      date: today,
      time: "09:00",
      locationId: "downtown",
      locationName: "Downtown Bakery",
      customerName: "Maya Chen",
      cancelled: false,
      createdAt: `${today}T15:04:00.000Z`,
    },
    {
      orderId: "1002",
      orderName: "#1002",
      shop: DEMO_SHOP,
      method: "pickup",
      date: today,
      time: "09:00",
      locationId: "downtown",
      locationName: "Downtown Bakery",
      customerName: "Luis Ortega",
      cancelled: false,
      createdAt: `${today}T16:11:00.000Z`,
    },
    {
      orderId: "1003",
      orderName: "#1003",
      shop: DEMO_SHOP,
      method: "pickup",
      date: today,
      time: "10:00",
      locationId: "riverside",
      locationName: "Riverside Pickup Window",
      customerName: "Priya Shah",
      cancelled: false,
      createdAt: `${today}T11:20:00.000Z`,
    },
    {
      orderId: "1004",
      orderName: "#1004",
      shop: DEMO_SHOP,
      method: "delivery",
      date: tomorrow,
      time: "11:00",
      zip: "74501",
      customerName: "Jordan Hale",
      cancelled: false,
      createdAt: `${today}T13:45:00.000Z`,
    },
    {
      orderId: "1005",
      orderName: "#1005",
      shop: DEMO_SHOP,
      method: "delivery",
      date: dayAfter,
      time: "13:00",
      zip: "74502",
      customerName: "Elena Brooks",
      cancelled: false,
      createdAt: `${today}T18:02:00.000Z`,
    },
    {
      orderId: "1006",
      orderName: "#1006",
      shop: DEMO_SHOP,
      method: "pickup",
      date: tomorrow,
      time: "08:00",
      locationId: "downtown",
      locationName: "Downtown Bakery",
      customerName: "Chris Nguyen",
      cancelled: false,
      createdAt: `${today}T19:30:00.000Z`,
    },
  ];
}
