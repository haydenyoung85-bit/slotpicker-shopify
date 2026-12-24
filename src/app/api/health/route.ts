import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    demo: !process.env.SHOPIFY_API_KEY,
    storage: process.env.UPSTASH_REDIS_REST_URL ? "upstash" : "memory",
  });
}
