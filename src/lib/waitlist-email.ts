import type { WaitlistSignup } from "./waitlist";

async function sendResendEmail(payload: {
  from: string;
  to: string[];
  subject: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Resend responded with ${response.status}`);
  }
}

export async function sendWaitlistEmails(signup: WaitlistSignup): Promise<void> {
  if (!process.env.RESEND_API_KEY) return;

  const from = process.env.WAITLIST_FROM_EMAIL || "SlotPicker <beth.t@example.com>";
  const notify = process.env.WAITLIST_NOTIFY_EMAIL || "support@deployvet.com";

  await Promise.allSettled([
    sendResendEmail({
      from,
      to: [signup.email],
      subject: "You're on the SlotPicker early-access list",
      text: [
        "Thanks for joining the SlotPicker early-access list.",
        "",
        "Shopify App Store installs are paused while Partner identity verification finishes. We will email you when installs reopen.",
        "",
        "Until then you can try the live admin demo: https://slotpicker-shopify.vercel.app/demo",
        "",
        "Every plan includes a 14-day free trial. After that, Starter is $9.99/mo and Growth is $19.99/mo.",
        "",
        "SlotPicker",
      ].join("\n"),
    }),
    sendResendEmail({
      from,
      to: [notify],
      subject: `New SlotPicker waitlist signup: ${signup.businessType}`,
      text: [
        `Email: ${signup.email}`,
        `Business type: ${signup.businessType}`,
        `Store or agency: ${signup.storeUrl || "(not provided)"}`,
        `Source page: ${signup.sourcePage}`,
        `UTM source: ${signup.utmSource || "(none)"}`,
        `UTM campaign: ${signup.utmCampaign || "(none)"}`,
      ].join("\n"),
    }),
  ]);
}
