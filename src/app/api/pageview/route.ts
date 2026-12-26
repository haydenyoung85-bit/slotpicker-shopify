import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/marketing-store";
import {
  isObviousBot,
  sanitizePagePath,
  sanitizeReferrerHost,
  sanitizeUtm,
} from "@/lib/waitlist";

export async function POST(request: Request) {
  if (isObviousBot(request.headers.get("user-agent"))) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const path = sanitizePagePath(input.path);
  if (!path) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  await recordPageView(path, {
    referrerHost: sanitizeReferrerHost(input.referrer),
    utmSource: sanitizeUtm(input.utmSource),
  });
  return NextResponse.json({ ok: true });
}
