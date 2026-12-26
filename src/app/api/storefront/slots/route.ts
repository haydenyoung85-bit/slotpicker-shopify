import { NextResponse } from "next/server";
import { corsHeaders } from "@/lib/auth";
import { loadSlots } from "@/lib/slot-query";
import type { FulfillmentMethod } from "@/lib/types";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop") || "";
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

  const result = await loadSlots({ shop, method, date, locationId, zip });
  return NextResponse.json(result, { headers: corsHeaders() });
}
