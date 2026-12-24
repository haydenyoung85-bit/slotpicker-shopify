import { NextResponse } from "next/server";
import { requireAdminShop } from "@/lib/auth";
import { getConfig, saveConfig } from "@/lib/storage";
import type { ShopConfig } from "@/lib/types";

export async function GET(request: Request) {
  const auth = await requireAdminShop(request);
  if (auth instanceof NextResponse) return auth;
  return NextResponse.json(await getConfig(auth.shop));
}

export async function PUT(request: Request) {
  const auth = await requireAdminShop(request);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json()) as ShopConfig;
  const current = await getConfig(auth.shop);
  const next: ShopConfig = {
    ...current,
    ...body,
    shop: auth.shop,
    appearance: { ...current.appearance, ...body.appearance },
  };
  await saveConfig(next);
  return NextResponse.json(next);
}
