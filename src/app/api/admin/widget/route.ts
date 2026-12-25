import { NextResponse } from "next/server";
import { requireAdminShop } from "@/lib/auth";
import { ensureStorefrontWidget, getWidgetInstallStatus } from "@/lib/shopify";

export async function GET(request: Request) {
  const auth = await requireAdminShop(request);
  if (auth instanceof NextResponse) return auth;
  if (auth.demo) {
    return NextResponse.json({
      demo: true,
      scriptTagInstalled: true,
      scriptTagBlocked: false,
      scriptTagError: null,
      embedEditorUrl: "",
      cartBlockEditorUrl: "",
    });
  }
  return NextResponse.json(await getWidgetInstallStatus(auth.shop));
}

export async function POST(request: Request) {
  const auth = await requireAdminShop(request);
  if (auth instanceof NextResponse) return auth;
  if (auth.demo) {
    return NextResponse.json({
      demo: true,
      scriptTagInstalled: true,
      repaired: true,
    });
  }
  return NextResponse.json(await ensureStorefrontWidget(auth.shop));
}
