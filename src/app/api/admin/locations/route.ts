import { NextResponse } from "next/server";
import { requireAdminShop } from "@/lib/auth";
import { fetchShopifyLocations } from "@/lib/shopify";
import { getConfig, saveConfig } from "@/lib/storage";

export async function POST(request: Request) {
  const auth = await requireAdminShop(request);
  if (auth instanceof NextResponse) return auth;

  const config = await getConfig(auth.shop);
  if (auth.demo) {
    return NextResponse.json({ locations: config.locations, synced: false, demo: true });
  }

  const locations = await fetchShopifyLocations(auth.shop);
  if (locations.length === 0) {
    return NextResponse.json(
      { error: "No Shopify locations were returned. Check the read_locations scope." },
      { status: 400 },
    );
  }

  config.locations = locations;
  await saveConfig(config);
  return NextResponse.json({ locations, synced: true });
}
