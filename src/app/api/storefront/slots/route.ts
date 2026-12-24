import { NextResponse } from "next/server";
import { corsHeaders } from "@/lib/auth";
import { getActivePlan } from "@/lib/shopify";
import { generateSlots } from "@/lib/slots";
import { getConfig, getSlotCount, resolveShop } from "@/lib/storage";
import type { FulfillmentMethod } from "@/lib/types";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const shop = resolveShop(url.searchParams.get("shop"));
  const method = (url.searchParams.get("method") || "pickup") as FulfillmentMethod;
  const date = url.searchParams.get("date") || "";
  const locationId = url.searchParams.get("locationId") || undefined;
  const zip = url.searchParams.get("zip") || undefined;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (method !== "pickup" && method !== "delivery")) {
    return NextResponse.json(
      { error: "Provide method=pickup|delivery and date=YYYY-MM-DD." },
      { status: 400, headers: corsHeaders() },
    );
  }

  const config = await getConfig(shop);
  const plan =
    shop.includes("sweet-crust") || !process.env.SHOPIFY_API_KEY
      ? "growth"
      : await getActivePlan(shop);

  const preview = generateSlots({
    config,
    method,
    date,
    plan,
    bookedByTime: {},
    zip,
    locationId,
  });

  const bookedByTime: Record<string, number> = {};
  await Promise.all(
    preview.slots.map(async (slot) => {
      bookedByTime[slot.time] = await getSlotCount(
        shop,
        method,
        date,
        slot.time,
        method === "pickup" ? locationId : undefined,
      );
    }),
  );

  const result = generateSlots({
    config,
    method,
    date,
    plan,
    bookedByTime,
    zip,
    locationId,
  });

  return NextResponse.json(result, { headers: corsHeaders() });
}
