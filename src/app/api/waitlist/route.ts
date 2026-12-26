import { NextResponse } from "next/server";
import { getWaitlistSignup, saveWaitlistSignup } from "@/lib/marketing-store";
import { isHoneypotTriggered, parseWaitlistInput } from "@/lib/waitlist";
import { sendWaitlistEmails } from "@/lib/waitlist-email";

export async function POST(request: Request) {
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
  if (isHoneypotTriggered(input.company)) {
    return NextResponse.json({
      ok: true,
      alreadyOnList: false,
      message: "You're on the early-access list.",
    });
  }

  const parsed = parseWaitlistInput(input);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  const existing = await getWaitlistSignup(parsed.signup.email);
  if (existing) {
    return NextResponse.json({
      ok: true,
      alreadyOnList: true,
      message: "You're already on the early-access list!",
    });
  }

  const saved = await saveWaitlistSignup({
    ...parsed.signup,
    createdAt: new Date().toISOString(),
  });

  if (!saved.created) {
    return NextResponse.json({
      ok: true,
      alreadyOnList: true,
      message: "You're already on the early-access list!",
    });
  }

  try {
    await sendWaitlistEmails(saved.signup);
  } catch {
    // Confirmation mail must never block a successful signup.
  }

  return NextResponse.json(
    {
      ok: true,
      alreadyOnList: false,
      message: "You're on the early-access list. We'll email you when installs reopen.",
    },
    { status: 201 },
  );
}
