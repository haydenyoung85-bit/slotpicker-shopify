import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";

export const metadata: Metadata = {
  title: "Zapiet alternative for small Shopify shops | SlotPicker",
  description:
    "A simpler pickup and local delivery date picker for Shopify bakeries, florists, and meal-prep shops comparing SlotPicker with Zapiet or Bird.",
};

const rows = [
  ["Best fit", "Small local shops that need a cart time picker", "Broader pickup, delivery, and rates setups"],
  [
    "Starting price",
    "14-day free trial, then $9.99/mo or $19.99/mo",
    "Often starts higher; confirm current Zapiet and Bird pricing",
  ],
  ["Shopper flow", "Pickup or delivery, day strip, time, auto-save", "Full calendar and rate tools, depending on plan"],
  ["Admin", "Hours, ZIPs, blackouts, and a day schedule", "Deeper delivery rules and shipping controls"],
  ["Theme setup", "Online Store 2.0 app embed and cart block", "Theme app tools on current Zapiet versions"],
];

export default function ZapietAlternativePage() {
  return (
    <div className="sp-site">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-sm font-semibold text-[#1f6b4a]">Zapiet alternative</p>
        <h1 className="sp-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
          Need a cart time picker, not a full delivery suite?
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-[#6b645c]">
          Zapiet and Bird are well known for store pickup and local delivery. SlotPicker is the
          smaller option for shops that mainly need a clear date and time on the cart, a short
          setup, and a day schedule in admin.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the live demo
          </Link>
          <Link href="/support" className="sp-btn-secondary">
            Read the setup guide
          </Link>
        </div>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd3]">
                  <th className="py-3 pr-4"> </th>
                  <th className="py-3 pr-4">SlotPicker</th>
                  <th className="py-3">Zapiet / similar apps</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, slotpicker, other]) => (
                  <tr key={label} className="border-b border-[#e4ddd3] align-top">
                    <td className="py-3 pr-4 font-medium">{label}</td>
                    <td className="py-3 pr-4 text-[#1c1915]">{slotpicker}</td>
                    <td className="py-3 text-[#6b645c]">{other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-sm text-[#6b645c]">
              Pricing and features change. Check each app’s current Shopify listing before you switch.
              SlotPicker does not replace complex delivery-rate engines.
            </p>
          </div>
          <div className="sp-hero-cart">
            <header>
              <strong>Try the cart picker</strong>
              <span>Live demo</span>
            </header>
            <StorefrontPreview />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
