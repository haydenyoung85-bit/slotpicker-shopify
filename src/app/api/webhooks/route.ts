import { NextResponse } from "next/server";
import { verifyWebhookHmac } from "@/lib/hmac";
import { getActivePlan, tagOrder } from "@/lib/shopify";
import { PLANS } from "@/lib/plans";
import {
  cancelBooking,
  deleteAccessToken,
  getConfig,
  redactCustomerOrders,
  redactShop,
  rememberWebhook,
  saveBooking,
} from "@/lib/storage";
import type { Booking, FulfillmentMethod } from "@/lib/types";

export const runtime = "nodejs";

type NoteAttribute = { name?: string; value?: string };
type OrderPayload = {
  id?: number | string;
  admin_graphql_api_id?: string;
  name?: string;
  note_attributes?: NoteAttribute[];
  customer?: { first_name?: string; last_name?: string };
};

function attribute(order: OrderPayload, name: string): string | undefined {
  return order.note_attributes?.find((item) => item.name === name)?.value;
}

function parseMethod(value: string | undefined): FulfillmentMethod | null {
  const normalized = (value ?? "").toLowerCase();
  if (normalized.includes("deliver")) return "delivery";
  if (normalized.includes("pick")) return "pickup";
  return null;
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const hmac = request.headers.get("x-shopify-hmac-sha256");
  const secret = process.env.SHOPIFY_API_SECRET;

  if (!verifyWebhookHmac(rawBody, hmac, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const topic = request.headers.get("x-shopify-topic") || "";
  const shop = request.headers.get("x-shopify-shop-domain") || "";
  const webhookId = request.headers.get("x-shopify-webhook-id");

  if (webhookId) {
    const fresh = await rememberWebhook(webhookId);
    if (!fresh) return NextResponse.json({ ok: true, duplicate: true });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (topic === "orders/create") {
    const order = payload as OrderPayload;
    const method = parseMethod(attribute(order, "Delivery Method"));
    const date = attribute(order, "Delivery Date");
    const time = attribute(order, "Delivery Time");
    if (method && date && time && order.id) {
      const config = await getConfig(shop);
      const locationName = attribute(order, "Pickup Location");
      const location = config.locations.find((item) => item.name === locationName);
      const booking: Booking = {
        orderId: String(order.id),
        orderName: order.name || `#${order.id}`,
        shop,
        method,
        date,
        time,
        locationId: location?.id,
        locationName,
        zip: attribute(order, "Delivery ZIP"),
        customerName: [order.customer?.first_name, order.customer?.last_name]
          .filter(Boolean)
          .join(" "),
        cancelled: false,
        createdAt: new Date().toISOString(),
      };
      await saveBooking(booking);

      const plan = await getActivePlan(shop);
      if (PLANS[plan].autoTagging && config.autoTagOrders && order.admin_graphql_api_id) {
        await tagOrder(shop, order.admin_graphql_api_id, [
          method === "pickup" ? "slotpicker-pickup" : "slotpicker-delivery",
          `date-${date}`,
          `time-${time.replace(":", "")}`,
        ]);
      }
    }
  }

  if (topic === "orders/cancelled") {
    const order = payload as OrderPayload;
    if (order.id) await cancelBooking(shop, String(order.id));
  }

  if (topic === "app/uninstalled") {
    await deleteAccessToken(shop);
  }

  if (topic === "customers/redact") {
    const orders = ((payload.orders_to_redact as Array<number | string>) ?? []).map(String);
    await redactCustomerOrders(shop, orders);
  }

  if (topic === "shop/redact") {
    await redactShop(shop);
  }

  return NextResponse.json({ ok: true });
}
