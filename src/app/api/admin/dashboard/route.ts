import { NextResponse } from "next/server";
import { requireAdminShop } from "@/lib/auth";
import { PLANS } from "@/lib/plans";
import { getActivePlan, managedPricingUrl } from "@/lib/shopify";
import { getConfig, getMonthlyCount, listBookings } from "@/lib/storage";

export async function GET(request: Request) {
  const auth = await requireAdminShop(request);
  if (auth instanceof NextResponse) return auth;

  const config = await getConfig(auth.shop);
  const bookings = (await listBookings(auth.shop)).filter((booking) => !booking.cancelled);
  const month = new Date().toISOString().slice(0, 7);
  const monthlyCount = auth.demo ? 142 : await getMonthlyCount(auth.shop, month);
  const plan = auth.demo ? "growth" : await getActivePlan(auth.shop);

  return NextResponse.json({
    shop: auth.shop,
    demo: auth.demo,
    config,
    bookings,
    monthlyCount,
    month,
    plan,
    planDetails: PLANS[plan],
    pricingUrl: managedPricingUrl(auth.shop),
  });
}
