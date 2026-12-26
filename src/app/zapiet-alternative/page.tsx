import Link from "next/link";
import { ComparisonNav, SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { StorefrontPreview } from "@/components/StorefrontPreview";
import { WaitlistCta } from "@/components/WaitlistCta";
import { marketingMetadata } from "@/lib/site";

export const metadata = marketingMetadata({
  title: "Zapiet alternative for small Shopify shops | SlotPicker",
  description:
    "A simpler pickup and local delivery date picker for Shopify bakeries, florists, and meal-prep shops comparing SlotPicker with Zapiet. 14-day free trial, then $9.99/mo or $19.99/mo.",
  path: "/zapiet-alternative",
});

const rows = [
  [
    "Best fit",
    "Small local shops that need a cart time picker",
    "Broader pickup, delivery, and rates setups",
  ],
  [
    "Starting price",
    "14-day free trial, then Starter $9.99/mo or Growth $19.99/mo",
    "Often starts higher; confirm current Zapiet pricing",
  ],
  [
    "Shopper flow",
    "Store Pickup / Local Delivery icon toggle, 7-day date strip, More dates calendar, then a time",
    "Full calendar and rate tools, depending on plan",
  ],
  [
    "Saving the choice",
    "Instant auto-save. No separate Save button",
    "Depends on the widget and plan",
  ],
  [
    "Admin",
    "Live admin preview, hours, ZIPs, blackouts, and a day schedule",
    "Deeper delivery rules and shipping controls",
  ],
  [
    "Storefront weight",
    "Storefront script under 10KB",
    "Varies by app and theme setup",
  ],
  [
    "Theme setup",
    "Online Store 2.0 app embed and cart block",
    "Theme app tools on current Zapiet versions",
  ],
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
          Zapiet is well known for store pickup and local delivery. SlotPicker is the smaller option
          for shops that mainly need a clear date and time on the cart: the Pickup/Delivery icon
          toggle, a 7-day strip, More dates, instant auto-save, a live admin preview, and a
          storefront script under 10KB. Every plan starts with a 14-day free trial, then Starter is
          $9.99/mo or Growth is $19.99/mo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/demo" className="sp-btn">
            Try the live demo
          </Link>
          <Link href="/bird-alternative" className="sp-btn-secondary">
            Compare with Bird
          </Link>
        </div>
        <ComparisonNav current="/zapiet-alternative" />
        <WaitlistCta sourcePage="/zapiet-alternative" compact />

        <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start">
          <div className="min-w-0 overflow-x-auto">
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
              SlotPicker does not replace complex delivery-rate engines. If you are comparing Bird
              Pickup & Delivery, see the{" "}
              <Link href="/bird-alternative" className="text-[#1f6b4a] underline-offset-2 hover:underline">
                Bird alternative
              </Link>{" "}
              page.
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
