import { NextResponse } from "next/server";
import { corsHeaders } from "@/lib/auth";
import { loadSlots } from "@/lib/slot-query";
import type { FulfillmentMethod, ShopConfig } from "@/lib/types";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    shop?: string;
    method?: FulfillmentMethod;
    date?: string;
    locationId?: string;
    zip?: string;
    config?: ShopConfig;
  };

  const method = body.method || "pickup";
  const date = body.date || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (method !== "pickup" && method !== "delivery")) {
    return NextResponse.json(
      { error: "Provide method=pickup|delivery and date=YYYY-MM-DD." },
      { status: 400, headers: corsHeaders() },
    );
  }

  const result = await loadSlots({
    shop: body.shop || "",
    method,
    date,
    locationId: body.locationId,
    zip: body.zip,
    config: body.config,
  });
  return NextResponse.json(result, { headers: corsHeaders() });
}
