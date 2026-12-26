import { NextResponse } from "next/server";
import { getPageViewStats, getWaitlistStats } from "@/lib/marketing-store";
import { requestHasStatsAccess, statsTokenFromEnv } from "@/lib/waitlist";

export async function GET(request: Request) {
  if (!statsTokenFromEnv()) {
    return NextResponse.json(
      { ok: false, error: "Stats token is not configured." },
      { status: 503 },
    );
  }

  if (!requestHasStatsAccess(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const [waitlist, pageViews] = await Promise.all([getWaitlistStats(), getPageViewStats()]);

  return NextResponse.json({
    ok: true,
    waitlist,
    pageViews,
  });
}
